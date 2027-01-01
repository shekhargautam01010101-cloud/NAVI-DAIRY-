import app from "./app.js";
import { config } from "./config/env.js";
import { connectDatabase } from "./config/database.js";

try {
  await connectDatabase();
  app.listen(config.port, () => {
    console.log(`NIVA API listening on http://localhost:${config.port}`);
    console.log(`Payment mode: ${config.razorpayKeyId && config.razorpayKeySecret ? "Razorpay" : config.demoMode ? "DEMO (no real payments)" : "unconfigured"}`);
  });
} catch (error) {
  console.error("Could not start the API:", error.message);
  process.exitCode = 1;
}
