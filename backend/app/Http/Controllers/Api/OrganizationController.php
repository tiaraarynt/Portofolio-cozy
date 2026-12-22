<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\OrganizationContent;
use Illuminate\Http\Request;

class OrganizationController extends Controller
{
    public function index(Request $request)
    {
        $lang = $request->query('lang', 'en');

        if (!in_array($lang, ['en', 'id'])) {
            $lang = 'en';
        }

        $organization = OrganizationContent::where('locale', $lang)->first();

        if (!$organization) {
            return response()->json([
                'message' => 'Organization content not found.'
            ], 404);
        }

        return response()->json([
            'data' => [
                'period' => $organization->period,
                'organization' => $organization->organization,
                'eventName' => $organization->event_name,
                'teamName' => $organization->team_name,
                'jobTitle' => $organization->job_title,
                'uiContent' => $organization->ui_content ?? [],
                'contributions' => $organization->contributions ?? [],
                'deliverables' => $organization->deliverables ?? [],
            ]
        ]);
    }
}
