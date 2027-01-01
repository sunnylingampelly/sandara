<?php

namespace App\Services;

use App\Enums\EnquiryStatus;
use App\Models\Enquiry;
use App\Models\Product;
use App\Models\User;
use App\Notifications\EnquiryReceivedConfirmation;
use App\Notifications\NewEnquiryReceived;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

class EnquiryService
{
    /**
     * Persist a public enquiry and queue staff alerts plus a customer acknowledgement.
     *
     * @param  array<string, mixed>  $data  Validated input
     */
    public function submit(array $data, Request $request): Enquiry
    {
        $enquiry = DB::transaction(function () use ($data, $request) {
            $product = isset($data['product_id']) ? Product::query()->find($data['product_id']) : null;

            $enquiry = Enquiry::query()->create([
                ...$data,
                'reference' => 'TMP-'.Str::random(24), // replaced with the final reference below
                'status' => EnquiryStatus::New,
                'product_name' => $product?->name ?? ($data['product_name'] ?? null),
                'source_url' => Str::limit((string) ($data['source_url'] ?? $request->headers->get('referer')), 490, ''),
                'ip_address' => $request->ip(),
                'user_agent' => Str::limit((string) $request->userAgent(), 490, ''),
            ]);

            $enquiry->forceFill(['reference' => sprintf('SD-%s-%05d', now()->format('ym'), $enquiry->id)])->save();

            return $enquiry;
        });

        $recipients = User::query()->enquiryRecipients()->get();
        if ($recipients->isNotEmpty()) {
            Notification::send($recipients, new NewEnquiryReceived($enquiry));
        }
        foreach (config('sandara.enquiry_notify_emails', []) as $email) {
            Notification::route('mail', $email)->notify(new NewEnquiryReceived($enquiry));
        }
        $enquiry->notify(new EnquiryReceivedConfirmation($enquiry));

        return $enquiry;
    }
}
