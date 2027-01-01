<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class PagePolicy extends ContentPolicy
{
    /** Pages the public site routes to cannot be deleted, only edited. */
    public function delete(User $user, Model $model): bool
    {
        return parent::delete($user, $model) && ! $model->isSystem();
    }
}
