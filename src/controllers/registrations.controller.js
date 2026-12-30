const eventsModel = require('../models/events.model');
const registrationsModel = require('../models/registrations.model');

async function getEventRegistrations(req, res) {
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
        count: registrations.length,
        data: registrations
    });
}

async function createRegistration(req, res) {
    const event = await eventsModel.findById(req.params.id);

    if (!event) {
        return res.status(404).json({
            error: {
                status: 404,
                message: 'Event not found'
            }
        });
    }

    const created = await registrationsModel.create(event.id, req.body);

    return res
        .status(201)
        .set('Location', `/api/events/${event.id}/registrations/${created.id}`)
        .json({ data: created });
}

async function deleteRegistration(req, res) {
    const deleted = await registrationsModel.remove(req.params.id, req.params.registrationId);

    if (!deleted) {
        return res.status(404).json({
            error: {
                status: 404,
                message: 'Registration not found'
            }
        });
    }

    return res.status(204).end();
}

module.exports = {
    getEventRegistrations,
    createRegistration,
    deleteRegistration
};
