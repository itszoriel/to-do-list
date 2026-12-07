<?php

namespace App\Models;

use Database\Factories\TaskFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    /** @use HasFactory<TaskFactory> */
    use HasFactory;

    public const PRIORITIES = ['low', 'medium', 'high'];

    /**
     * Columns the API is allowed to fill. completed_at is left out on purpose:
     * the model sets it itself whenever is_done changes.
     *
     * @var list<string>
     */
    protected $fillable = ['title', 'is_done', 'priority', 'due_date'];

    /**
     * Defaults for a new task that has not been saved yet.
     *
     * @var array<string, mixed>
     */
    protected $attributes = [
        'is_done' => false,
        'priority' => 'medium',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_done' => 'boolean',
            'due_date' => 'date:Y-m-d',
            'completed_at' => 'datetime',
        ];
    }

    /**
     * Keep completed_at in sync with is_done, no matter where the task is saved from
     * (API, seeder, factory or tests).
     */
    protected static function booted(): void
    {
        static::saving(function (Task $task) {
            if ($task->isDirty('is_done')) {
                $task->completed_at = $task->is_done ? now() : null;
            }
        });
    }
}
