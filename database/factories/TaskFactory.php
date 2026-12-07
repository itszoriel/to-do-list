<?php

namespace Database\Factories;

use App\Models\Task;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Task>
 */
class TaskFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => rtrim(fake()->sentence(4), '.'),
            'is_done' => false,
            'priority' => fake()->randomElement(Task::PRIORITIES),
            'due_date' => null,
        ];
    }

    /**
     * A task that is already marked as done.
     */
    public function done(): static
    {
        return $this->state(fn () => ['is_done' => true]);
    }
}
