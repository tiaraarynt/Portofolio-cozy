
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\EducationController;

Route::get('/education', [EducationController::class, 'index']);
