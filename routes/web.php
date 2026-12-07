<?php

use Illuminate\Support\Facades\Route;

// One page. React takes over from here and talks to /api/tasks for every change.
Route::view('/', 'app');
