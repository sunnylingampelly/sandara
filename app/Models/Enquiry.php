<?php

namespace App\Models;

use App\Enums\EnquiryStatus;
use App\Enums\EnquiryType;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Notifications\Notifiable;

class Enquiry extends Model
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'reference', 'type', 'status', 'name', 'company', 'email', 'phone', 'country', 'product_id', 'product_name',
        'quantity', 'unit', 'destination', 'timeframe', 'preferred_date', 'preferred_time', 'message', 'consent',
        'assigned_to', 'source_url', 'ip_address', 'user_agent', 'responded_at',
    ];

    protected $hidden = ['ip_address', 'user_agent'];

    protected function casts(): array
    {
        return [
            'type' => EnquiryType::class,
            'status' => EnquiryStatus::class,
            'consent' => 'boolean',
            'preferred_date' => 'date:Y-m-d',
            'responded_at' => 'datetime',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function notes(): HasMany
    {
        return $this->hasMany(EnquiryNote::class)->latest();
    }

    public function scopeFilter(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['status'] ?? null, fn ($q, $v) => $q->where('status', $v))
            ->when($filters['type'] ?? null, fn ($q, $v) => $q->where('type', $v))
            ->when($filters['assigned'] ?? null, fn ($q, $v) => $v === 'none' ? $q->whereNull('assigned_to') : $q->where('assigned_to', $v))
            ->when($filters['search'] ?? null, function ($q, $v) {
                $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], trim($v)).'%';
                $q->where(fn ($w) => $w->where('reference', 'like', $like)->orWhere('name', 'like', $like)
                    ->orWhere('email', 'like', $like)->orWhere('company', 'like', $like)
                    ->orWhere('product_name', 'like', $like)->orWhere('phone', 'like', $like));
            });
    }

    /** Email address used for on-demand acknowledgement notifications. */
    public function routeNotificationForMail(): string
    {
        return $this->email;
    }
}
