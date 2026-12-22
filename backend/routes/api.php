<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\EducationController;
use App\Http\Controllers\Api\WorkExperienceController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\CertificationController;
use App\Http\Controllers\Api\SkillController;
use App\Http\Controllers\Api\HeroController;
use App\Http\Controllers\Api\OrganizationController;

Route::get('/education', [EducationController::class, 'index']);
Route::get('/work-experiences', [WorkExperienceController::class, 'index']);
Route::get('/projects', [ProjectController::class, 'index']);
Route::get('/certifications', [CertificationController::class, 'index']);
Route::get('/skills', [SkillController::class, 'index']);
Route::get('/hero', [HeroController::class, 'index']);
Route::get('/organization', [OrganizationController::class, 'index']);