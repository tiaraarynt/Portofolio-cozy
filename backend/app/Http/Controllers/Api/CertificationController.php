<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class CertificationController extends Controller
{
    public function index()
    {
        $certifications = DB::table('certifications')
            ->where('is_active', true)
            ->orderBy('display_order')
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'title' => $item->title,
                    'issuer' => $item->issuer,
                    'badgeType' => $item->badge_type,
                    'category' => $item->category,
                    'periodLabel' => $item->period_label,
                    'headerColor' => $item->header_color,
                    'thumbnailUrl' => $item->thumbnail_url,
                    'pdfUrl' => $item->pdf_url,
                    'displayOrder' => $item->display_order,
                ];
            });

        return response()->json([
            'data' => $certifications
        ]);
    }
}
