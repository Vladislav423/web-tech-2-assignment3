function validate(validator, isPatch = false) {
    return (req, res, next) => {
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            return res.status(400).json({
                error: {
                    status: 400,
                    message: 'Validation failed',
                    details: ['Request body must be a JSON object']
                }
            });
        }

        const { errors, data } = validator(req.body, isPatch);

        if (errors.length > 0) {
            return res.status(400).json({
                error: {
                    status: 400,
                    message: 'Validation failed',
                    details: errors
                }
            });
        }

        req.body = data;
        next();
    };
}

module.exports = validate;
