export const validate = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            res.status(400).json({
                success: false,
                message: result.error.issues[0]?.message ?? "Validation failed",
            });
            return;
        }
        req.body = result.data;
        next();
    };
};
