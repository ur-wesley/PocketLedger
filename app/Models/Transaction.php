<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'amount_cents',
        'description',
        'date',
        'recurring_interval',
        'category_id',
        'budget_id',
        'account_id',
        'user_id',
    ];

    protected $casts = [
        'date' => 'date',
        'amount_cents' => 'integer',
    ];

    protected $appends = [
        'amount',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
    public function category()
    {
        return $this->belongsTo(Category::class);
    }
    public function budget()
    {
        return $this->belongsTo(Budget::class);
    }
    public function account()
    {
        return $this->belongsTo(Account::class);
    }

    public function getAmountAttribute(): string
    {
        return number_format(($this->amount_cents ?? 0) / 100, 2, '.', '');
    }
}
