<?php

namespace Tests\Feature;

use App\Models\Task;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_lists_active_tasks_first_then_completed_with_counts(): void
    {
        $done = Task::factory()->done()->create(['title' => 'Done task']);
        $older = Task::factory()->create(['title' => 'Older task', 'created_at' => now()->subHour()]);
        $newer = Task::factory()->create(['title' => 'Newer task']);

        $response = $this->getJson('/api/tasks');

        $response->assertOk()
            ->assertJsonPath('meta.active', 2)
            ->assertJsonPath('meta.completed', 1);

        $this->assertSame(
            [$newer->id, $older->id, $done->id],
            array_column($response->json('data'), 'id'),
        );
    }

    public function test_active_tasks_are_sorted_high_priority_first(): void
    {
        $low = Task::factory()->create(['priority' => 'low']);
        $high = Task::factory()->create(['priority' => 'high', 'created_at' => now()->subDay()]);
        $medium = Task::factory()->create(['priority' => 'medium']);

        $response = $this->getJson('/api/tasks?status=active');

        $this->assertSame(
            [$high->id, $medium->id, $low->id],
            array_column($response->json('data'), 'id'),
        );
    }

    public function test_it_creates_a_task_with_a_priority(): void
    {
        $this->postJson('/api/tasks', ['title' => 'Pay rent', 'priority' => 'high'])
            ->assertCreated()
            ->assertJsonPath('data.priority', 'high');
    }

    public function test_it_changes_the_priority(): void
    {
        $task = Task::factory()->create(['priority' => 'low']);

        $this->patchJson("/api/tasks/{$task->id}", ['priority' => 'high'])
            ->assertOk()
            ->assertJsonPath('data.priority', 'high');
    }

    public function test_it_sets_and_clears_a_due_date(): void
    {
        $response = $this->postJson('/api/tasks', ['title' => 'Submit exam', 'due_date' => '2026-12-08']);

        $response->assertCreated()->assertJsonPath('data.due_date', '2026-12-08');

        $id = $response->json('data.id');

        $this->patchJson("/api/tasks/{$id}", ['due_date' => null])
            ->assertOk()
            ->assertJsonPath('data.due_date', null);
    }

    public function test_an_invalid_due_date_is_rejected(): void
    {
        $this->postJson('/api/tasks', ['title' => 'Task', 'due_date' => 'next tuesday-ish'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('due_date');
    }

    public function test_a_task_can_be_recreated_as_done_for_undo(): void
    {
        $this->postJson('/api/tasks', ['title' => 'Deleted by mistake', 'is_done' => true])
            ->assertCreated()
            ->assertJsonPath('data.is_done', true);

        $this->assertNotNull(Task::first()->completed_at);
    }

    public function test_it_creates_a_task(): void
    {
        $response = $this->postJson('/api/tasks', ['title' => 'Write tests']);

        $response->assertCreated()
            ->assertJsonPath('data.title', 'Write tests')
            ->assertJsonPath('data.is_done', false)
            ->assertJsonPath('data.priority', 'medium');

        $this->assertDatabaseHas('tasks', ['title' => 'Write tests', 'is_done' => false]);
    }

    public function test_creating_a_task_without_a_title_fails(): void
    {
        $this->postJson('/api/tasks', ['title' => ''])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('title');

        $this->assertDatabaseCount('tasks', 0);
    }

    public function test_a_title_longer_than_255_characters_is_rejected(): void
    {
        $this->postJson('/api/tasks', ['title' => str_repeat('a', 256)])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('title');
    }

    public function test_an_invalid_priority_is_rejected(): void
    {
        $this->postJson('/api/tasks', ['title' => 'Task', 'priority' => 'urgent'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('priority');
    }

    public function test_it_shows_one_task(): void
    {
        $task = Task::factory()->create(['title' => 'Show me']);

        $this->getJson("/api/tasks/{$task->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $task->id)
            ->assertJsonPath('data.title', 'Show me');
    }

    public function test_a_missing_task_returns_404(): void
    {
        $this->getJson('/api/tasks/999')
            ->assertNotFound()
            ->assertJsonPath('message', 'Task not found.');
    }

    public function test_it_updates_the_title(): void
    {
        $task = Task::factory()->create(['title' => 'Old title']);

        $this->patchJson("/api/tasks/{$task->id}", ['title' => 'New title'])
            ->assertOk()
            ->assertJsonPath('data.title', 'New title');

        $this->assertSame('New title', $task->fresh()->title);
    }

    public function test_marking_a_task_done_sets_completed_at_and_undoing_clears_it(): void
    {
        $task = Task::factory()->create();

        $this->patchJson("/api/tasks/{$task->id}", ['is_done' => true])
            ->assertOk()
            ->assertJsonPath('data.is_done', true);

        $this->assertNotNull($task->fresh()->completed_at);

        $this->patchJson("/api/tasks/{$task->id}", ['is_done' => false])
            ->assertOk()
            ->assertJsonPath('data.is_done', false)
            ->assertJsonPath('data.completed_at', null);

        $this->assertNull($task->fresh()->completed_at);
    }

    public function test_a_done_task_is_still_listed(): void
    {
        $task = Task::factory()->done()->create();

        $this->getJson('/api/tasks')
            ->assertOk()
            ->assertJsonPath('data.0.id', $task->id)
            ->assertJsonPath('data.0.is_done', true);
    }

    public function test_it_deletes_a_task(): void
    {
        $task = Task::factory()->create();

        $this->deleteJson("/api/tasks/{$task->id}")->assertNoContent();

        $this->assertModelMissing($task);
    }

    public function test_it_filters_by_status(): void
    {
        $active = Task::factory()->create();
        $done = Task::factory()->done()->create();

        $this->getJson('/api/tasks?status=active')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $active->id);

        $this->getJson('/api/tasks?status=completed')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $done->id);

        $this->getJson('/api/tasks?status=everything')
            ->assertUnprocessable()
            ->assertJsonValidationErrors('status');
    }

    public function test_it_searches_by_title(): void
    {
        Task::factory()->create(['title' => 'Buy milk']);
        Task::factory()->create(['title' => 'Call the bank']);

        $this->getJson('/api/tasks?search=milk')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Buy milk');
    }

    public function test_it_clears_only_completed_tasks(): void
    {
        $active = Task::factory()->create();
        Task::factory()->done()->count(2)->create();

        $this->deleteJson('/api/tasks/completed')->assertNoContent();

        $this->assertDatabaseCount('tasks', 1);
        $this->assertModelExists($active);
    }
}
