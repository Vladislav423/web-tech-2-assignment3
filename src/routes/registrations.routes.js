const express = require('express');
const registrationsController = require('../controllers/registrations.controller');
const { validateRegistration } = require('../models/registrations.model');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router({ mergeParams: true });

router
    .route('/')
    .get(registrationsController.getEventRegistrations)
    .post(validate(validateRegistration, false), registrationsController.createRegistration)
    .all(methodNotAllowed(['GET', 'POST']));

router
    .route('/:registrationId')
    .delete(registrationsController.deleteRegistration)
    .all(methodNotAllowed(['DELETE']));

module.exports = router;
