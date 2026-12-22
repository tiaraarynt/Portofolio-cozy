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
        'ui_content',
        'coursework',
    ];

    protected $casts = [
        'scopes' => 'array',
        'technologies' => 'array',
        'ui_content' => 'array',
        'coursework' => 'array',
        'gpa' => 'float',
    ];
}
