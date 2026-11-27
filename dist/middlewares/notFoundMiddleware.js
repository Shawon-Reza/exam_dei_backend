export const notFoundMiddleware = (req, res, next) => {
    res.status(404).json({
        success: false,
        status: 404,
        message: `The requested URL ${req.originalUrl} was not found on this server.`,
    });
};
//# sourceMappingURL=notFoundMiddleware.js.map