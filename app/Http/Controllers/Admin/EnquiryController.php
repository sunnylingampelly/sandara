<?php

namespace App\Http\Controllers\Admin;

use App\Enums\EnquiryStatus;
use App\Enums\EnquiryType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreEnquiryNoteRequest;
use App\Http\Requests\Admin\UpdateEnquiryRequest;
use App\Models\Enquiry;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EnquiryController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Enquiry::class);
        $filters = $request->only(['search', 'status', 'type', 'assigned']);

        $enquiries = Enquiry::query()->filter($filters)->with('assignee:id,name')->latest()
            ->paginate(25)->withQueryString()
            ->through(fn (Enquiry $e) => $this->summary($e));

        return Inertia::render('Admin/Enquiries/Index', [
            'enquiries' => $enquiries,
            'filters' => $filters,
            'statuses' => EnquiryStatus::options(),
            'types' => EnquiryType::options(),
            'staff' => $this->staff(),
            'counts' => Enquiry::query()->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status'),
        ]);
    }

    public function show(Enquiry $enquiry): Response
    {
        $this->authorize('view', $enquiry);
        $enquiry->load(['product:id,name,slug,is_active,deleted_at', 'assignee:id,name', 'notes.user:id,name']);

        return Inertia::render('Admin/Enquiries/Show', [
            'enquiry' => [
                ...$this->summary($enquiry),
                'phone' => $enquiry->phone,
                'country' => $enquiry->country,
                'quantity' => trim($enquiry->quantity.' '.$enquiry->unit) ?: null,
                'destination' => $enquiry->destination,
                'timeframe' => $enquiry->timeframe,
                'preferredDate' => $enquiry->preferred_date?->format('D j M Y'),
                'preferredTime' => $enquiry->preferred_time,
                'message' => $enquiry->message,
                'sourceUrl' => $enquiry->source_url,
                'productUrl' => $enquiry->product && $enquiry->product->is_active && ! $enquiry->product->trashed() ? url('/products/'.$enquiry->product->slug) : null,
                'assignedTo' => $enquiry->assigned_to,
                'respondedAt' => $enquiry->responded_at?->toDayDateTimeString(),
                'notes' => $enquiry->notes->map(fn ($n) => [
                    'id' => $n->id, 'body' => $n->body, 'author' => $n->user?->name ?? 'Former user',
                    'createdAt' => $n->created_at->toDayDateTimeString(),
                ]),
            ],
            'statuses' => EnquiryStatus::options(),
            'staff' => $this->staff(),
            'canDelete' => request()->user()->can('delete', $enquiry),
        ]);
    }

    public function update(UpdateEnquiryRequest $request, Enquiry $enquiry): RedirectResponse
    {
        DB::transaction(function () use ($request, $enquiry) {
            $data = $request->validated();
            $changes = [];

            if (array_key_exists('status', $data) && $data['status'] !== $enquiry->status->value) {
                $changes[] = 'Status changed from '.$enquiry->status->label().' to '.EnquiryStatus::from($data['status'])->label().'.';
                if (! $enquiry->responded_at && $data['status'] !== EnquiryStatus::New->value) {
                    $data['responded_at'] = now();
                }
            }
            if (array_key_exists('assigned_to', $data) && (int) $data['assigned_to'] !== (int) $enquiry->assigned_to) {
                $name = $data['assigned_to'] ? User::query()->find($data['assigned_to'])?->name : null;
                $changes[] = $name ? "Assigned to {$name}." : 'Unassigned.';
            }

            $enquiry->update($data);
            foreach ($changes as $change) {
                $enquiry->notes()->create(['user_id' => $request->user()->id, 'body' => $change]);
            }
        });

        return back()->with('success', 'Enquiry updated.');
    }

    public function storeNote(StoreEnquiryNoteRequest $request, Enquiry $enquiry): RedirectResponse
    {
        $enquiry->notes()->create(['user_id' => $request->user()->id, 'body' => $request->validated('body')]);

        return back()->with('success', 'Note added.');
    }

    public function destroy(Enquiry $enquiry): RedirectResponse
    {
        $this->authorize('delete', $enquiry);
        $enquiry->delete();

        return redirect('/admin/enquiries')->with('success', "Enquiry {$enquiry->reference} deleted.");
    }

    public function export(Request $request): StreamedResponse
    {
        $this->authorize('export', Enquiry::class);
        $filters = $request->only(['search', 'status', 'type', 'assigned']);
        $filename = 'sandara-enquiries-'.now()->format('Y-m-d').'.csv';

        return response()->streamDownload(function () use ($filters) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // UTF-8 BOM so Excel shows non-Latin scripts correctly.
            fputcsv($out, ['Reference', 'Received', 'Type', 'Status', 'Name', 'Company', 'Email', 'Phone', 'Country', 'Product', 'Quantity', 'Destination', 'Timeframe', 'Preferred date', 'Preferred time', 'Message', 'Assigned to']);
            Enquiry::query()->filter($filters)->with('assignee:id,name')->latest()->chunk(500, function ($rows) use ($out) {
                foreach ($rows as $e) {
                    fputcsv($out, array_map([$this, 'csvSafe'], [
                        $e->reference, $e->created_at->toDateTimeString(), $e->type->label(), $e->status->label(), $e->name, $e->company,
                        $e->email, $e->phone, $e->country, $e->product_name, trim($e->quantity.' '.$e->unit), $e->destination,
                        $e->timeframe, $e->preferred_date?->toDateString(), $e->preferred_time, $e->message, $e->assignee?->name,
                    ]));
                }
            });
            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /** Neutralise spreadsheet formula injection in user-submitted values. */
    public function csvSafe(mixed $value): string
    {
        $value = (string) $value;

        return $value !== '' && in_array($value[0], ['=', '+', '-', '@', "\t", "\r"], true) ? "'".$value : $value;
    }

    /** @return array<string, mixed> */
    private function summary(Enquiry $e): array
    {
        return [
            'id' => $e->id,
            'reference' => $e->reference,
            'type' => $e->type->value,
            'typeLabel' => $e->type->label(),
            'status' => $e->status->value,
            'statusLabel' => $e->status->label(),
            'name' => $e->name,
            'company' => $e->company,
            'email' => $e->email,
            'phone' => $e->phone,
            'product' => $e->product_name,
            'assignee' => $e->assignee?->name,
            'createdAt' => $e->created_at->toDayDateTimeString(),
            'createdAgo' => $e->created_at->diffForHumans(),
        ];
    }

    /** @return list<array{value: int, label: string}> */
    private function staff(): array
    {
        return User::query()->enquiryRecipients()->orderBy('name')->get(['id', 'name'])
            ->map(fn ($u) => ['value' => $u->id, 'label' => $u->name])->all();
    }
}
