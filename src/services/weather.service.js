const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const TIMEOUT_MS = 5000;

function createHttpError(status, message) {
    const error = new Error(message);
    error.status = status;
    error.isOperational = true;
    return error;
}

async function fetchExternalJson(url, { allowForecastRange404 = false } = {}) {
    let response;

    try {
        response = await fetch(url, {
            signal: AbortSignal.timeout(TIMEOUT_MS)
        });
    } catch (err) {
        if (err.name === 'TimeoutError' || err.name === 'AbortError') {
            throw createHttpError(504, 'Weather service timed out');
        }
        throw createHttpError(502, 'Weather service is unavailable');
    }

    let body = null;
    try {
        body = await response.json();
    } catch {
        throw createHttpError(502, 'Weather service returned invalid data');
    }

    if (!response.ok) {
        if (
            allowForecastRange404 &&
            response.status === 400 &&
            body &&
            typeof body.reason === 'string' &&
            /out of allowed range|start_date|end_date/i.test(body.reason)
        ) {
            throw createHttpError(404, 'No weather forecast available for this event date');
        }

        throw createHttpError(502, 'Weather service is unavailable');
    }

    return body;
}

async function getWeatherForEvent(event) {
    const geoUrl = `${GEOCODING_URL}?name=${encodeURIComponent(event.city)}&count=1&language=en&format=json`;
    const geoData = await fetchExternalJson(geoUrl);

    if (!geoData || !Array.isArray(geoData.results) || geoData.results.length === 0) {
        throw createHttpError(404, 'No weather location found for this event city');
    }

    const location = geoData.results[0];
    const forecastUrl =
        `${FORECAST_URL}?latitude=${encodeURIComponent(location.latitude)}` +
        `&longitude=${encodeURIComponent(location.longitude)}` +
        `&daily=temperature_2m_min,temperature_2m_max,precipitation_sum` +
        `&start_date=${encodeURIComponent(event.date)}` +
        `&end_date=${encodeURIComponent(event.date)}` +
        `&timezone=auto`;

    const forecastData = await fetchExternalJson(forecastUrl, { allowForecastRange404: true });
    const daily = forecastData && forecastData.daily;

    if (
        !daily ||
        !Array.isArray(daily.time) ||
        daily.time.length === 0 ||
        !Array.isArray(daily.temperature_2m_min) ||
        !Array.isArray(daily.temperature_2m_max) ||
        !Array.isArray(daily.precipitation_sum) ||
        daily.temperature_2m_min[0] === null ||
        daily.temperature_2m_min[0] === undefined ||
        daily.temperature_2m_max[0] === null ||
        daily.temperature_2m_max[0] === undefined ||
        daily.precipitation_sum[0] === null ||
        daily.precipitation_sum[0] === undefined
    ) {
        throw createHttpError(404, 'No weather forecast available for this event date');
    }

    return {
        eventId: event.id,
        city: location.name || event.city,
        date: event.date,
        minTempC: daily.temperature_2m_min[0],
        maxTempC: daily.temperature_2m_max[0],
        precipitationMm: daily.precipitation_sum[0]
    };
}

module.exports = {
    getWeatherForEvent
};
