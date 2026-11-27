export const zodValidationFN = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            next(result.error); // ZodError instance
        }
        req.body = result.data; // Assign the validated data back to req.body
        next();
    };
};
//# sourceMappingURL=validateRequest.js.map