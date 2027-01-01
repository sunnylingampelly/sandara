<?php

namespace App\Http\Controllers\Api;

use App\Enums\EnquiryStatus;
use App\Http\Controllers\Controller;
use App\Models\Enquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Inline status change from the admin enquiry list, without a full page visit.
 */
class EnquiryStatusController extends Controller
{
    public function __invoke(Request $request, Enquiry $enquiry): JsonResponse
    {
        $this->authorize('update', $enquiry);
        $data = $request->validate(['status' => ['required', Rule::enum(EnquiryStatus::class)]]);

        $old = $enquiry->status;
        $new = EnquiryStatus::from($data['status']);
        if ($old !== $new) {
            $enquiry->forceFill([
                'status' => $new,
                'responded_at' => $enquiry->responded_at ?? ($new !== EnquiryStatus::New ? now() : null),
            ])->save();
            $enquiry->notes()->create(['user_id' => $request->user()->id, 'body' => "Status changed from {$old->label()} to {$new->label()}."]);
        }

        return response()->json(['status' => $new->value, 'statusLabel' => $new->label()]);
    }
}
