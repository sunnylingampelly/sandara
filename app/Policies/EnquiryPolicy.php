<?php

namespace App\Policies;

use App\Models\Enquiry;
use App\Models\User;

class EnquiryPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAbility('manage-enquiries');
    }

    public function view(User $user, Enquiry $enquiry): bool
    {
        return $user->hasAbility('manage-enquiries');
    }

    public function update(User $user, Enquiry $enquiry): bool
    {
        return $user->hasAbility('manage-enquiries');
    }

    public function delete(User $user, Enquiry $enquiry): bool
    {
        return $user->hasAbility('manage-enquiries') && $user->hasAbility('manage-settings');
    }

    public function export(User $user): bool
    {
        return $user->hasAbility('manage-enquiries');
    }
}
