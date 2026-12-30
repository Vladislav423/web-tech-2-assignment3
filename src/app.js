const express = require('express');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const methodNotAllowed = require('./middleware/methodNotAllowed');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const eventsRoutes = require('./routes/events.routes');
const registrationsRoutes = require('./routes/registrations.routes');
const { getInfo } = require('./controllers/events.controller');

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());

app
    .route('/')
    .get(getInfo)
    .all(methodNotAllowed(['GET']));

app.use('/api/events/:id/registrations', registrationsRoutes);
app.use('/api/events', eventsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
