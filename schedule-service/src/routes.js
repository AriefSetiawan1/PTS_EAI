const express = require("express");
const controller = require("./controllers/scheduleController");

const router = express.Router();

router.get("/", controller.getAllSchedules);
router.get("/:id", controller.getScheduleById);
router.post("/", controller.createSchedule);
router.put("/:id", controller.updateSchedule);
router.delete("/:id", controller.deleteSchedule);

module.exports = router;
