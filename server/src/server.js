
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import bookingRoutes from "./routes/bookingRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import supportRoutes from "./routes/supportRoutes.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use("/api/bookings", bookingRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/support", supportRoutes);

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "AutoCare AI API is running"
    });
});

app.use("/api/health", healthRoutes);
app.use("/api/contacts", contactRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`AutoCare AI running on port ${PORT}`);
});
