const express = require("express");
const router = express.Router();
const routeController = require("./controllers/routeController");
const { authenticate, isAdmin } = require("./middleware/auth");

// Test route
router.get("/test-db", (req, res) => {
     res.json({ message: "Route Service Running" });
});

// CRUD (Admin only)
router.get("/", authenticate, isAdmin, routeController.getAllRoutes);
router.get("/:id", routeController.getRoute);
router.post("/", authenticate, isAdmin, routeController.createRoute);
router.put("/:id", authenticate, isAdmin, routeController.updateRoute);
router.delete("/:id", authenticate, isAdmin, routeController.deleteRoute);

module.exports = router;
