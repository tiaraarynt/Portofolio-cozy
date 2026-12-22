<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrganizationContent extends Model
{
    protected $table = 'organization_contents';

    protected $fillable = [
        'locale',
        'period',
        'organization',
        'event_name',
        'team_name',
        'job_title',
        'ui_content',
        'contributions',
        'deliverables',
    ];

    protected $casts = [
        'ui_content' => 'array',
        'contributions' => 'array',
        'deliverables' => 'array',
    ];
}
