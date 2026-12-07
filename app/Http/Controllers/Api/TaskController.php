<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class TaskController extends Controller
{
    /**
     * GET /api/tasks?status=all|active|completed&search=text
     *
     * Active tasks first, then completed ones; newest first inside each group.
     * meta holds the counts for all tasks, so the UI can show them on every tab.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $filters = $request->validate([
            'status' => ['nullable', 'in:all,active,completed'],
            'search' => ['nullable', 'string', 'max:255'],
        ]);

        $tasks = Task::query()
            ->when(($filters['status'] ?? 'all') === 'active', fn ($query) => $query->where('is_done', false))
            ->when(($filters['status'] ?? 'all') === 'completed', fn ($query) => $query->where('is_done', true))
            ->when($filters['search'] ?? null, fn ($query, $search) => $query->where('title', 'like', "%{$search}%"))
            ->orderBy('is_done')
            ->latest()
            ->orderByDesc('id')
            ->get();

        return TaskResource::collection($tasks)->additional([
            'meta' => [
                'active' => Task::where('is_done', false)->count(),
                'completed' => Task::where('is_done', true)->count(),
            ],
        ]);
    }

    /**
     * POST /api/tasks
     */
    public function store(StoreTaskRequest $request): TaskResource
    {
        $task = Task::create($request->validated());

        return new TaskResource($task);
    }

    /**
     * GET /api/tasks/{task}
     */
    public function show(Task $task): TaskResource
    {
        return new TaskResource($task);
    }

    /**
     * PATCH /api/tasks/{task}
     */
    public function update(UpdateTaskRequest $request, Task $task): TaskResource
    {
        $task->update($request->validated());

        return new TaskResource($task);
    }

    /**
     * DELETE /api/tasks/{task}
     */
    public function destroy(Task $task): Response
    {
        $task->delete();

        return response()->noContent();
    }

    /**
     * DELETE /api/tasks/completed
     */
    public function clearCompleted(): Response
    {
        Task::where('is_done', true)->delete();

        return response()->noContent();
    }
}
