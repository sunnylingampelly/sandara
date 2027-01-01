<?php

namespace App\Http\Controllers\Admin;

use App\Enums\EnquiryStatus;
use App\Enums\EnquiryType;
use App\Http\Controllers\Controller;
use App\Models\Enquiry;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $canEnquiries = $user->hasAbility('manage-enquiries');
        $canContent = $user->hasAbility('manage-content');

        $enquiries = null;
        if ($canEnquiries) {
            $since = now()->subDays(29)->startOfDay();
            $daily = Enquiry::query()->where('created_at', '>=', $since)
                ->selectRaw('DATE(created_at) as day, COUNT(*) as total')->groupBy('day')->pluck('total', 'day');

            $enquiries = [
                'new' => Enquiry::query()->where('status', EnquiryStatus::New)->count(),
                'open' => Enquiry::query()->whereIn('status', [EnquiryStatus::New, EnquiryStatus::InProgress, EnquiryStatus::Quoted])->count(),
                'thisMonth' => Enquiry::query()->where('created_at', '>=', now()->startOfMonth())->count(),
                'unassigned' => Enquiry::query()->whereIn('status', [EnquiryStatus::New, EnquiryStatus::InProgress])->whereNull('assigned_to')->count(),
                'daily' => collect(range(0, 29))->map(function ($i) use ($since, $daily) {
                    $day = Carbon::parse($since)->addDays($i)->toDateString();

                    return ['day' => $day, 'total' => (int) ($daily[$day] ?? 0)];
                }),
                'byType' => collect(EnquiryType::cases())->map(fn ($t) => [
                    'label' => $t->label(),
                    'total' => Enquiry::query()->where('type', $t)->where('created_at', '>=', $since)->count(),
                ]),
                'recent' => Enquiry::query()->latest()->limit(8)->get(['id', 'reference', 'type', 'status', 'name', 'company', 'product_name', 'created_at'])
                    ->map(fn ($e) => [
                        'id' => $e->id, 'reference' => $e->reference, 'name' => $e->name, 'company' => $e->company,
                        'product' => $e->product_name, 'type' => $e->type->label(), 'status' => $e->status->value,
                        'statusLabel' => $e->status->label(), 'createdAt' => $e->created_at->diffForHumans(),
                    ]),
            ];
        }

        $content = null;
        if ($canContent) {
            $content = [
                'products' => Product::query()->active()->count(),
                'hidden' => Product::query()->where('is_active', false)->count(),
                'withoutPhotos' => Product::query()->active()->doesntHave('images')->count(),
                'withoutDescription' => Product::query()->active()->where(fn ($q) => $q->whereNull('summary')->orWhere('summary', ''))->count(),
                'topViewed' => Product::query()->active()->orderByDesc('view_count')->limit(5)->get(['id', 'name', 'view_count']),
            ];
        }

        return Inertia::render('Admin/Dashboard', compact('enquiries', 'content'));
    }
}
