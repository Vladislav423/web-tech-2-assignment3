const express = require('express');
const eventsController = require('../controllers/events.controller');
const { validateEvent } = require('../models/events.model');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router
    .route('/')
    .get(eventsController.getAllEvents)
    .post(validate(validateEvent, false), eventsController.createEvent)
    .all(methodNotAllowed(['GET', 'POST']));

router
    .route('/:id')
    .get(eventsController.getEventById)
    .put(validate(validateEvent, false), eventsController.replaceEvent)
    .patch(validate(validateEvent, true), eventsController.updateEvent)
    .delete(eventsController.deleteEvent)
    .all(methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE']));

router
    .route('/:id/weather')
    .get(eventsController.getEventWeather)
    .all(methodNotAllowed(['GET']));

module.exports = router;
