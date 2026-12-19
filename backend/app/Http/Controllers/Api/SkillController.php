<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class SkillController extends Controller
{
    public function index()
    {
        $categories = DB::table('skill_categories')
            ->orderBy('display_order')
            ->get()
            ->map(function ($category) {
                $skills = DB::table('skills')
                    ->where('category_id', $category->id)
                    ->orderBy('display_order')
                    ->get()
                    ->map(function ($skill) {
                        return [
                            'id' => $skill->id,
                            'name' => $skill->name,
                            'iconSvg' => $skill->icon_svg,
                            'displayOrder' => $skill->display_order,
                        ];
                    });

                return [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'colorTheme' => $category->color_theme,
                    'fastenerType' => $category->fastener_type,
                    'displayOrder' => $category->display_order,
                    'skills' => $skills,
                ];
            });

        return response()->json([
            'data' => $categories
        ]);
    }
}
