<?php

namespace App\Models\Mongo;

use MongoDB\Laravel\Eloquent\Model;

class OrderActivityLog extends Model
{
    protected $connection = 'mongodb';
    protected $collection = 'order_activity_logs';

    protected $fillable = [
        'order_id',
        'status',
        'changed_at',
        'note',
        'changed_by',
    ];
}
