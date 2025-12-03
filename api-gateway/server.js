require("dotenv").config();
const express = require("express");
const cors = require("cors");

const userService = require("./services/userService");
const busService = require("./services/busService");
const routeService = require("./services/routeService");
const scheduleService = require("./services/scheduleService");
const trackingService = require("./services/trackingService");

const { verifyToken, verifyAdmin } = require("./middlewares/authMiddleware");

const app = express();
app.use(express.json());
app.use(cors());

// Hanya admin bisa akses bus, route, schedule
app.use("/api/buses", verifyToken, verifyAdmin, busService.forward);
app.use("/api/routes", verifyToken, verifyAdmin, routeService.forward);
app.use("/api/schedules", verifyToken, verifyAdmin, scheduleService.forward);

// Semua user bisa akses user service & tracking
app.use("/api/users", userService.forward);
app.use("/api/trackings", trackingService.forward);

app.listen(process.env.PORT, () => {
     console.log(`API Gateway running at http://localhost:${process.env.PORT}`);
});
