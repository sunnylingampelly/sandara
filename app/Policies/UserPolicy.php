<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAbility('manage-users');
    }

    public function view(User $user, Model $model): bool
    {
        return $user->hasAbility('manage-users');
    }

    public function create(User $user): bool
    {
        return $user->hasAbility('manage-users');
    }

    public function update(User $user, Model $model): bool
    {
        return $user->hasAbility('manage-users');
    }

    /** Nobody can delete their own account from the user list. */
    public function delete(User $user, Model $model): bool
    {
        return $user->hasAbility('manage-users') && $user->isNot($model);
    }
}
