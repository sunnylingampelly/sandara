<?php

namespace App\Models;

use App\Enums\Role;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $fillable = ['name', 'email', 'password', 'role', 'is_active'];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'last_login_at' => 'datetime',
            'password' => 'hashed',
            'role' => Role::class,
            'is_active' => 'boolean',
        ];
    }

    public function hasAbility(string $ability): bool
    {
        return $this->is_active && in_array($ability, $this->role->abilities(), true);
    }

    /** @return list<string> */
    public function abilities(): array
    {
        return $this->is_active ? $this->role->abilities() : [];
    }

    public function scopeEnquiryRecipients($query)
    {
        return $query->where('is_active', true)
            ->whereIn('role', [Role::SuperAdmin->value, Role::Admin->value, Role::Sales->value]);
    }
}
