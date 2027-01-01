<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Shared policy for website content (products, brands, team, certificates, pages, etc.).
 */
class ContentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAbility('manage-content');
    }

    public function view(User $user, Model $model): bool
    {
        return $user->hasAbility('manage-content');
    }

    public function create(User $user): bool
    {
        return $user->hasAbility('manage-content');
    }

    public function update(User $user, Model $model): bool
    {
        return $user->hasAbility('manage-content');
    }

    public function delete(User $user, Model $model): bool
    {
        return $user->hasAbility('manage-content');
    }
}
