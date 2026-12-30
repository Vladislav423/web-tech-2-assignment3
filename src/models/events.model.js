const pool = require('../db');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EVENT_COLUMNS = `
    id,
    title,
    city,
    TO_CHAR(date, 'YYYY-MM-DD') AS date,
    capacity,
    created_at,
    updated_at
`;

function isValidUuid(value) {
    return typeof value === 'string' && UUID_REGEX.test(value);
}

function isValidDate(value) {
    if (typeof value !== 'string') return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

function validateEvent(body, isPatch = false) {
    const errors = [];
    const data = {};

    if (!isPatch || body.title !== undefined) {
        if (body.title === undefined) {
            errors.push('title is required');
        } else if (typeof body.title !== 'string' || body.title.trim() === '') {
            errors.push('title must be a non-empty string');
        } else {
            data.title = body.title.trim();
        }
    }

    if (!isPatch || body.city !== undefined) {
        if (body.city === undefined) {
            errors.push('city is required');
        } else if (typeof body.city !== 'string' || body.city.trim() === '') {
            errors.push('city must be a non-empty string');
        } else {
            data.city = body.city.trim();
        }
    }

    if (!isPatch || body.date !== undefined) {
        if (body.date === undefined) {
            errors.push('date is required');
        } else if (!isValidDate(body.date)) {
            errors.push('date must be a valid date in YYYY-MM-DD format');
        } else {
            data.date = body.date;
        }
    }

    if (body.capacity !== undefined) {
        if (
            typeof body.capacity !== 'number' ||
            !Number.isInteger(body.capacity) ||
            body.capacity <= 0
        ) {
            errors.push('capacity must be an integer greater than 0');
        } else {
            data.capacity = body.capacity;
        }
    }

    return { errors, data };
}

function mapEventRow(row) {
    const event = {
        id: row.id,
        title: row.title,
        city: row.city,
        date: row.date
    };

    if (row.capacity !== null && row.capacity !== undefined) {
        event.capacity = row.capacity;
    }

    event.createdAt = row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at;
    event.updatedAt = row.updated_at instanceof Date ? row.updated_at.toISOString() : row.updated_at;

    return event;
}

async function findAll(cityFilter) {
    const rawFilter = Array.isArray(cityFilter) ? cityFilter[0] : cityFilter;

    if (typeof rawFilter === 'string' && rawFilter.trim() !== '') {
        const result = await pool.query(
            `SELECT ${EVENT_COLUMNS}
             FROM events
             WHERE LOWER(city) = LOWER($1)
             ORDER BY created_at ASC`,
            [rawFilter.trim()]
        );
        return result.rows.map(mapEventRow);
    }

    const result = await pool.query(
        `SELECT ${EVENT_COLUMNS}
         FROM events
         ORDER BY created_at ASC`
    );
    return result.rows.map(mapEventRow);
}

async function findById(id) {
    if (!isValidUuid(id)) {
        return null;
    }

    const result = await pool.query(
        `SELECT ${EVENT_COLUMNS}
         FROM events
         WHERE id = $1`,
        [id]
    );

    return result.rows[0] ? mapEventRow(result.rows[0]) : null;
}

async function create(data) {
    const capacity = data.capacity !== undefined ? data.capacity : null;
    const result = await pool.query(
        `INSERT INTO events (title, city, date, capacity)
         VALUES ($1, $2, $3, $4)
         RETURNING ${EVENT_COLUMNS}`,
        [data.title, data.city, data.date, capacity]
    );

    return mapEventRow(result.rows[0]);
}

async function replace(id, data) {
    if (!isValidUuid(id)) {
        return null;
    }

    const capacity = data.capacity !== undefined ? data.capacity : null;
    const result = await pool.query(
        `UPDATE events
         SET title = $1,
             city = $2,
             date = $3,
             capacity = $4,
             updated_at = now()
         WHERE id = $5
         RETURNING ${EVENT_COLUMNS}`,
        [data.title, data.city, data.date, capacity, id]
    );

    return result.rows[0] ? mapEventRow(result.rows[0]) : null;
}

async function update(id, data) {
    if (!isValidUuid(id)) {
        return null;
    }

    const sets = [];
    const values = [];
    const allowedFields = ['title', 'city', 'date', 'capacity'];

    for (const field of allowedFields) {
        if (data[field] !== undefined) {
            values.push(data[field]);
            sets.push(`${field} = $${values.length}`);
        }
    }

    sets.push('updated_at = now()');
    values.push(id);

    const result = await pool.query(
        `UPDATE events
         SET ${sets.join(', ')}
         WHERE id = $${values.length}
         RETURNING ${EVENT_COLUMNS}`,
        values
    );

    return result.rows[0] ? mapEventRow(result.rows[0]) : null;
}

async function remove(id) {
    if (!isValidUuid(id)) {
        return false;
    }

    const result = await pool.query(
        'DELETE FROM events WHERE id = $1 RETURNING id',
        [id]
    );

    return result.rowCount > 0;
}

module.exports = {
    isValidUuid,
    validateEvent,
    findAll,
    findById,
    create,
    replace,
    update,
    remove
};
