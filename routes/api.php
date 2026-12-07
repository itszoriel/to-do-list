<?php

use App\Http\Controllers\Api\TaskController;
use Illuminate\Support\Facades\Route;

// Must come before apiResource, or "completed" would be read as a task id.
Route::delete('tasks/completed', [TaskController::class, 'clearCompleted']);

Route::apiResource('tasks', TaskController::class);
