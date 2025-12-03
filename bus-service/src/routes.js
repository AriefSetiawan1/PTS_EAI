const express = require("express");
const router = express.Router();
const busController = require("./controllers/busController");
const { authenticate, isAdmin } = require("./middleware/auth");

// Test
router.get("/test-db", (req, res) => {
     res.json({ message: "Bus Service Running" });
});

// CRUD (Admin only)
router.get("/", authenticate, isAdmin, busController.getAllBuses);
router.get("/:id", busController.getBus);
router.post("/", authenticate, isAdmin, busController.createBus);
router.put("/:id", authenticate, isAdmin, busController.updateBus);
router.delete("/:id", authenticate, isAdmin, busController.deleteBus);

module.exports = router;
