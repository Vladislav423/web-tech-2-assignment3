const eventsModel = require('../models/events.model');
const registrationsModel = require('../models/registrations.model');
const weatherService = require('../services/weather.service');

function getInfo(req, res) {
    res.status(200).json({
        name: 'Vladislav Astashov',
        group: 'SE-2537',
        variant: 5,
        resource: 'Events',
        endpoints: [
            'GET /',
            'GET /api/events',
            'GET /api/events?city=<value>',
            'GET /api/events/:id',
            'POST /api/events',
            'PUT /api/events/:id',
            'PATCH /api/events/:id',
            'DELETE /api/events/:id',
            'GET /api/events/:id/registrations',
            'POST /api/events/:id/registrations',
            'DELETE /api/events/:id/registrations/:registrationId',
            'GET /api/events/:id/weather'
        ]
    });
}

async function getAllEvents(req, res) {
    const events = await eventsModel.findAll(req.query.city);

    res.status(200).json({
        count: events.length,
        data: events
    });
}

async function getEventById(req, res) {
    const event = await eventsModel.findById(req.params.id);

    if (!event) {
        return res.status(404).json({
            error: {
                status: 404,
                message: 'Event not found'
            }
        });
    }

    const registrations = await registrationsModel.findByEventId(event.id);

    return res.status(200).json({
        data: {
            ...event,
            registrations
        }
    });
}

async function createEvent(req, res) {
    const created = await eventsModel.create(req.body);

    res
        .status(201)
        .set('Location', `/api/events/${created.id}`)
        .json({ data: created });
}

async function replaceEvent(req, res) {
    const replaced = await eventsModel.replace(req.params.id, req.body);

    if (!replaced) {
        return res.status(404).json({
            error: {
                status: 404,
                message: 'Event not found'
            }
        });
    }

    return res.status(200).json({ data: replaced });
}

async function updateEvent(req, res) {
    const updated = await eventsModel.update(req.params.id, req.body);

    if (!updated) {
        return res.status(404).json({
            error: {
                status: 404,
                message: 'Event not found'
            }
        });
    }

    return res.status(200).json({ data: updated });
}

async function deleteEvent(req, res) {
    const deleted = await eventsModel.remove(req.params.id);

    if (!deleted) {
        return res.status(404).json({
            error: {
                status: 404,
                message: 'Event not found'
            }
        });
    }

    return res.status(204).end();
}

async function getEventWeather(req, res) {
    const event = await eventsModel.findById(req.params.id);

    if (!event) {
        return res.status(404).json({
            error: {
                status: 404,
                message: 'Event not found'
            }
        });
    }

    const weather = await weatherService.getWeatherForEvent(event);

    return res.status(200).json({ data: weather });
}

module.exports = {
    getInfo,
    getAllEvents,
    getEventById,
    createEvent,
    replaceEvent,
    updateEvent,
    deleteEvent,
    getEventWeather
};
