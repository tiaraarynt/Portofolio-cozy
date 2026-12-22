<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('work_experience_translations', function (Blueprint $table) {
            $table->id();

            $table->integer('work_experience_id');

            $table->string('locale', 2);
            $table->string('position');
            $table->string('period');
            $table->jsonb('contributions');

            $table->timestamps();

            $table->foreign('work_experience_id')
                ->references('id')
                ->on('work_experiences')
                ->cascadeOnDelete();

            $table->unique(
                ['work_experience_id', 'locale'],
                'work_experience_locale_unique'
            );
        });

        Schema::create('work_experience_ui_contents', function (Blueprint $table) {
            $table->id();

            $table->string('locale', 2)->unique();
            $table->jsonb('ui_content');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('work_experience_ui_contents');
        Schema::dropIfExists('work_experience_translations');
    }
};
