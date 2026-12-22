<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WorkExperienceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $lang = $request->query('lang', 'en');

        if (!in_array($lang, ['en', 'id'])) {
            $lang = 'en';
        }

        // GET MAIN EXPERIENCE DATA
        $experiences = DB::table('work_experiences')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        // GET TRANSLATIONS
        $translations = DB::table('work_experience_translations')
            ->where('locale', $lang)
            ->get()
            ->keyBy('work_experience_id');

        // GET UI CONTENT
        $uiContent = DB::table('work_experience_ui_contents')
            ->where('locale', $lang)
            ->value('ui_content');

        if (is_string($uiContent)) {
            $uiContent = json_decode($uiContent, true);
        }

        // COMBINE EXPERIENCE DATA AND TRANSLATIONS
        $data = $experiences->map(function ($item) use ($translations) {

            $translation = $translations->get($item->id);

            $contributions = [];

            if ($translation) {
                $contributions = is_array($translation->contributions)
                    ? $translation->contributions
                    : json_decode($translation->contributions, true) ?? [];
            } else {
                $contributions = $this->parsePgArray($item->contributions);
            }

            return [
                'id' => (int) $item->id,

                'position' => $translation->position ?? $item->position,

                'company' => $item->company,

                'period' => $translation->period ?? $item->period,

                'badgeColor' => $item->badge_color,

                'logoPath' => $item->logo_path,

                'contributions' => $contributions,

                'tags' => $this->parsePgArray($item->tags),

                'sortOrder' => (int) $item->sort_order,
            ];
        });

        return response()->json([
            'data' => $data,
            'uiContent' => $uiContent ?? [],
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
