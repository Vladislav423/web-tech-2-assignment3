const pool = require('../db');
const { isValidUuid } = require('./events.model');

const REGISTRATION_COLUMNS = `
    id,
    event_id,
    attendee_name,
    email,
    created_at
`;

function validateRegistration(body) {
    const errors = [];
    const data = {};

    if (body.attendeeName === undefined) {
        errors.push('attendeeName is required');
    } else if (typeof body.attendeeName !== 'string' || body.attendeeName.trim() === '') {
        errors.push('attendeeName must be a non-empty string');
    } else {
        data.attendeeName = body.attendeeName.trim();
    }

    if (body.email === undefined) {
        errors.push('email is required');
    } else if (
        typeof body.email !== 'string' ||
        body.email.trim() === '' ||
        !body.email.includes('@')
    ) {
        errors.push('email must be a string containing "@"');
    } else {
        data.email = body.email.trim();
    }

    return { errors, data };
}

function mapRegistrationRow(row) {
    return {
        id: row.id,
        eventId: row.event_id,
        attendeeName: row.attendee_name,
        email: row.email,
        createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at
    };
}

async function findByEventId(eventId) {
    if (!isValidUuid(eventId)) {
        return [];
    }

    const result = await pool.query(
        `SELECT ${REGISTRATION_COLUMNS}
         FROM registrations
         WHERE event_id = $1
         ORDER BY created_at ASC`,
        [eventId]
    );

    return result.rows.map(mapRegistrationRow);
}

async function create(eventId, data) {
    const result = await pool.query(
        `INSERT INTO registrations (event_id, attendee_name, email)
         VALUES ($1, $2, $3)
         RETURNING ${REGISTRATION_COLUMNS}`,
        [eventId, data.attendeeName, data.email]
    );

    return mapRegistrationRow(result.rows[0]);
}

async function remove(eventId, registrationId) {
    if (!isValidUuid(eventId) || !isValidUuid(registrationId)) {
        return false;
    }

    const result = await pool.query(
        `DELETE FROM registrations
         WHERE id = $1 AND event_id = $2
         RETURNING id`,
        [registrationId, eventId]
    );

    return result.rowCount > 0;
}

module.exports = {
    validateRegistration,
    findByEventId,
    create,
    remove
};
