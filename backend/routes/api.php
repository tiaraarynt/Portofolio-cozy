<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\EducationController;
use App\Http\Controllers\Api\WorkExperienceController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\CertificationController;

Route::get('/education', [EducationController::class, 'index']);
Route::get('/work-experiences', [WorkExperienceController::class, 'index']);
Route::get('/projects', [ProjectController::class, 'index']);
Route::get('/certifications', [CertificationController::class, 'index']);