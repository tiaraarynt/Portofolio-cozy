<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ProjectController extends Controller
{
    public function index(): JsonResponse
    {
        $projects = DB::table('projects')
            ->orderBy('display_order')
            ->orderBy('id')
            ->get()
            ->map(function ($project) {
                return [
                    'id' => (int) $project->id,
                    'title' => $project->title,
                    'category' => $project->category,
                    'periodLabel' => $project->period_label,
                    'badgeColor' => $project->badge_color,
                    'thumbnailUrl' => $project->thumbnail_url,
                    'shortDescription' => $project->short_description,
                    'fullDescription' => $project->full_description,
                    'highlights' => $this->parsePgArray($project->highlights),
                    'techStack' => $this->parsePgArray($project->tech_stack),
                    'primaryLinkLabel' => $project->primary_link_label,
                    'primaryLinkUrl' => $project->primary_link_url,
                    'secondaryLinkLabel' => $project->secondary_link_label,
                    'secondaryLinkUrl' => $project->secondary_link_url,
                    'displayOrder' => (int) $project->display_order,
                ];
            });

        return response()->json([
            'data' => $projects,
        ]);
    }

    private function parsePgArray(?string $value): array
    {
        if (!$value || $value === '{}') {
            return [];
        }

        return str_getcsv(
            substr($value, 1, -1),
            ',',
            '"',
            '\\'
        );
    }
}
