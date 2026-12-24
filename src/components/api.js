const QUERY_URL = '/api/query';

async function runQuery({ table, action = 'select', select = '*', filters = [], payload, options = {} }) {
    const response = await fetch(QUERY_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            table,
            action,
            select,
            filters,
            payload,
            options,
        }),
    });

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
        throw new Error(`Ожидался JSON от ${QUERY_URL}, но пришёл ${contentType || response.statusText}`);
    }

    const result = await response.json();
    if (!response.ok || result.error) {
        throw new Error(result?.error?.message || `API ${response.status}`);
    }

    return result.data;
}

export async function fetchLessons() {
    const data = await runQuery({
        table: 'lessons',
        action: 'select',
    });
    return data || [];
}

export async function fetchUsersByRoles(roles = ['teacher', 'student']) {
    const data = await runQuery({
        table: 'users',
        action: 'select',
        filters: [{ type: 'in', field: 'role', value: roles }],
    });
    return data || [];
}

export async function fetchUserById(id) {
    const data = await runQuery({
        table: 'users',
        action: 'select',
        filters: [{ type: 'eq', field: 'id', value: id }],
    });
    if (!data || data.length === 0) {
        throw new Error(`Пользователь ${id} не найден`);
    }
    return data[0];
}

export async function updateUser(id, patch) {
    const data = await runQuery({
        table: 'users',
        action: 'update',
        filters: [{ type: 'eq', field: 'id', value: id }],
        payload: patch,
    });
    return data?.[0] || null;
}

export function createLesson(lessonData) {
    return runQuery({
        table: 'lessons',
        action: 'insert',
        payload: lessonData,
    });
}

export async function updateLesson(id, patch) {
    const data = await runQuery({
        table: 'lessons',
        action: 'update',
        filters: [{ type: 'eq', field: 'id', value: id }],
        payload: patch,
    });
    return data?.[0] || null;
}

export async function deleteLesson(id) {
    const data = await runQuery({
        table: 'lessons',
        action: 'delete',
        filters: [{ type: 'eq', field: 'id', value: id }],
    });
    return data?.[0] || null;
}
