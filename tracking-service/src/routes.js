const express = require("express");
const controller = require("./controllers/trackingController");

const router = express.Router();

router.get("/", controller.getAllTracking);
router.get("/:bus_id", controller.getTrackingByBus);
router.post("/", controller.createOrUpdateTracking);
router.delete("/:bus_id", controller.deleteTracking);

module.exports = router;
