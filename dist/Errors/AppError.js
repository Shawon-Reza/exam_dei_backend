export class AppError extends Error {
    statusCode;
    type;
    constructor(statusCode, message, type, stack = "") {
        super(message);
        this.statusCode = statusCode;
        this.type = type;
        this.name = "AppError";
        if (stack) {
            this.stack = stack;
        }
        else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}
//# sourceMappingURL=AppError.js.map