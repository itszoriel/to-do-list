<?php

namespace Database\Seeders;

use App\Models\Task;
use Illuminate\Database\Seeder;

class TaskSeeder extends Seeder
{
    /**
     * A few sample tasks so the list is not empty on first run.
     */
    public function run(): void
    {
        Task::create([
            'title' => 'Read the Laravel docs on Eloquent',
            'priority' => 'high',
            'due_date' => now()->addDay()->toDateString(),
        ]);

        Task::create([
            'title' => 'Buy groceries',
            'priority' => 'medium',
        ]);

        Task::create([
            'title' => 'Install PHP and MySQL',
            'priority' => 'low',
            'is_done' => true,
        ]);
    }
}
