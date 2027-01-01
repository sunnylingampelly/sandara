<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\StoreEnquiryRequest;
use App\Services\EnquiryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Arr;

class EnquiryController extends Controller
{
    public function store(StoreEnquiryRequest $request, EnquiryService $service): RedirectResponse
    {
        if ($request->isSpam()) {
            // Look successful to bots without storing anything.
            return back()->with('enquiry', ['reference' => null, 'type' => $request->input('type')]);
        }

        $enquiry = $service->submit(Arr::except($request->validated(), ['website']), $request);

        return back()->with('enquiry', [
            'reference' => $enquiry->reference,
            'type' => $enquiry->type->value,
            'label' => $enquiry->type->label(),
        ]);
    }
}
