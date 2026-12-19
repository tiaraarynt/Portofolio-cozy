<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class WorkExperienceController extends Controller
{
    public function index(): JsonResponse
    {
        $experiences = DB::table('work_experiences')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(function ($item) {
                return [
                    'id' => (int) $item->id,
                    'position' => $item->position,
                    'company' => $item->company,
                    'period' => $item->period,
                    'badgeColor' => $item->badge_color,
                    'logoPath' => $item->logo_path,
                    'contributions' => $this->parsePgArray($item->contributions),
                    'tags' => $this->parsePgArray($item->tags),
                    'sortOrder' => (int) $item->sort_order,
                ];
            });

        return response()->json([
            'data' => $experiences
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
