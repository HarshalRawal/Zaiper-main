import app from "./app.js";
import { env } from "./config/env.config.js";
import figlet from "figlet";
import { connectDB, disconnectDB } from "./config/db.config.js";

const PORT = env.PORT;

let server: any;

// Start server only after DB is connected
(async () => {
  try {
    await connectDB();

    server = app.listen(PORT, () => {
      figlet("API-SERVER", (err, data) => {
        if (err) {
          console.error("Figlet error:", err);
          return;
        }
        console.log(data);
        console.log(`🚀 Server is listening on port ${PORT}`);
      });
    });
  } catch (error) {
    console.error("❌ Failed to connect to database. Server not started.", error);
    process.exit(1);
  }
})();

// Graceful shutdown
const gracefulExit = async () => {
  console.log("\n🛑 Shutting down gracefully...");
  try {
    await disconnectDB();
  } catch (error) {
    console.error("Error during DB disconnect:", error);
  }
  if (server) {
    server.close(() => {
      console.log("💤 Server closed");
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

// Handle signals
process.on("SIGINT", gracefulExit);
process.on("SIGTERM", gracefulExit);
