// Every call the React app makes to the Laravel API lives in this file.
// Components never call fetch() themselves, so the URLs and error handling stay in one place.

const BASE_URL = '/api/tasks';

async function request(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
        },
    });

    // 204 No Content (delete) has no body to read.
    if (response.status === 204) {
        return null;
    }

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
        // Laravel validation errors (422) look like { message, errors: { title: ['...'] } }.
        const error = new Error(body.message || `Request failed (${response.status})`);
        error.status = response.status;
        error.errors = body.errors ?? {};
        throw error;
    }

    return body;
}

/** @returns {Promise<{ data: object[], meta: { active: number, completed: number } }>} */
export function listTasks({ status = 'all', search = '' } = {}) {
    const params = new URLSearchParams({ status });
    if (search) {
        params.set('search', search);
    }

    return request(`${BASE_URL}?${params}`);
}

export async function createTask(fields) {
    const body = await request(BASE_URL, {
        method: 'POST',
        body: JSON.stringify(fields),
    });

    return body.data;
}

export async function updateTask(id, fields) {
    const body = await request(`${BASE_URL}/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(fields),
    });

    return body.data;
}

export function deleteTask(id) {
    return request(`${BASE_URL}/${id}`, { method: 'DELETE' });
}

export function clearCompleted() {
    return request(`${BASE_URL}/completed`, { method: 'DELETE' });
}
