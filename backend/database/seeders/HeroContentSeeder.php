<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class HeroContentSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('hero_contents')->upsert([
            [
                'locale' => 'en',
                'badge' => 'Fresh Graduate · Full-Stack Developer · UI/UX Designer · Manual Testing',
                'greeting' => "Hello, I'm",
                'description' => 'Software Engineering graduate from IPB University specializing in Full-Stack Web Development, UI/UX Design, and Manual Software Testing. Experienced in developing responsive web applications, analyzing system requirements, designing user-friendly interfaces, and conducting functional and usability testing to ensure software quality.',
                'cta' => 'Get in Touch',
                'speech' => "Hi, let's build something cool!",
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'locale' => 'id',
                'badge' => 'Lulusan Baru · Full-Stack Developer · UI/UX Designer · Pengujian Manual',
                'greeting' => 'Halo, saya',
                'description' => 'Lulusan Teknologi Rekayasa Perangkat Lunak dari IPB University dengan spesialisasi dalam Pengembangan Web Full-Stack, Desain UI/UX, dan Pengujian Perangkat Lunak Manual. Berpengalaman dalam mengembangkan aplikasi web responsif, menganalisis kebutuhan sistem, merancang antarmuka yang ramah pengguna, serta melakukan pengujian fungsional dan usability untuk memastikan kualitas perangkat lunak.',
                'cta' => 'Hubungi Saya',
                'speech' => 'Hai, mari buat sesuatu yang keren!',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ], ['locale'], [
            'badge',
            'greeting',
            'description',
            'cta',
            'speech',
            'updated_at',
        ]);
    }
}
