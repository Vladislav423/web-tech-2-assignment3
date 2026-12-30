function methodNotAllowed(allowedMethods) {
    const allowHeader = Array.isArray(allowedMethods)
        ? allowedMethods.join(', ')
        : allowedMethods;

    return (req, res) => {
        res.set('Allow', allowHeader);
        res.status(405).json({
            error: {
                status: 405,
                message: 'Method not allowed'
            }
        });
    };
}

module.exports = methodNotAllowed;
