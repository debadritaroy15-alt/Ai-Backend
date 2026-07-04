import { sendError } from "../utils/ApiResponse.js";
export const validate = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            const message = result.error.issues[0]?.message ?? "Validation failed";
            sendError(res, message, 400);
            return;
        }
        req.body = result.data;
        next();
    };
};
