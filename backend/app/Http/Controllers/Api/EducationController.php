<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Education;
use Illuminate\Http\Request;

class EducationController extends Controller
{
    public function index(Request $request)
    {
        $lang = $request->query('lang', 'en');

        if (!in_array($lang, ['en', 'id'])) {
            $lang = 'en';
        }

        $education = Education::where('locale', $lang)->first();

        if (!$education) {
            return response()->json([
                'message' => 'Education content not found.'
            ], 404);
        }

        return response()->json([
            'data' => [
                'period' => $education->period,
                'institution' => $education->institution,
                'degree' => $education->degree,
                'location' => $education->location,
                'academicAchievement' => $education->academic_achievement,
                'gpa' => $education->gpa,
                'scopes' => $education->scopes ?? [],
                'technologies' => $education->technologies ?? [],
                'uiContent' => $education->ui_content ?? [],
                'coursework' => $education->coursework ?? [],
            ]
        ]);
    }
}
