<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class HeroController extends Controller
{
    public function index(Request $request)
    {
        $lang = $request->query('lang', 'en');

        if (!in_array($lang, ['en', 'id'])) {
            $lang = 'en';
        }

        $hero = DB::table('hero_contents')
            ->where('locale', $lang)
            ->first();

        if (!$hero) {
            return response()->json([
                'message' => 'Hero content not found.'
            ], 404);
        }

        return response()->json([
            'data' => [
                'badge' => $hero->badge,
                'greeting' => $hero->greeting,
                'description' => $hero->description,
                'cta' => $hero->cta,
                'speech' => $hero->speech,
            ]
        ]);
    }
}
