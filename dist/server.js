import app from "./app.js";
import { connectDatabase } from "./config/db.js";
import { envConfig } from "./config/env.js";
const startServer = async (port = envConfig.PORT, attempt = 1) => {
    try {
        await connectDatabase();
        const server = app.listen(port, () => {
            console.log(`Server running on port ${port}`);
        });
        server.on("error", (error) => {
            if (error.code === "EADDRINUSE" && attempt < 5) {
                console.warn(`Port ${port} is busy, trying ${port + 1}...`);
                server.close(() => {
                    void startServer(port + 1, attempt + 1);
                });
                return;
            }
            console.error("Failed to start server:", error);
            process.exit(1);
        });
    }
    catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};
startServer();
