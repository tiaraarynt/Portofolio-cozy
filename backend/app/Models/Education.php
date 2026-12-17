<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Education extends Model
{
    protected $table = 'education';

    protected $fillable = [
        'period',
        'institution',
        'degree',
        'location',
        'academic_achievement',
        'gpa',
        'scopes',
        'technologies',
    ];

    protected $casts = [
        'gpa' => 'float',
        'scopes' => 'array',
        'technologies' => 'array',
    ];
}
