<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('organization_contents', function (Blueprint $table) {
            $table->id();
            $table->string('locale', 2)->unique();

            $table->string('period');
            $table->string('organization');
            $table->string('event_name');
            $table->string('team_name');
            $table->string('job_title');

            $table->jsonb('ui_content');
            $table->jsonb('contributions');
            $table->jsonb('deliverables');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('organization_contents');
    }
};
