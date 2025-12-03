const express = require("express");
const router = express.Router();
const userController = require("./controllers/userController");
const { authenticate, isAdmin } = require("./middleware/auth");

// Test DB
router.get("/test-db", async (req, res) => {
     res.json({ message: "User Service Running" });
});

// Auth
router.post("/register", userController.register);
router.post("/login", userController.login);

// Admin-only
router.get("/", authenticate, isAdmin, userController.getUsers);
router.delete("/:id", authenticate, isAdmin, userController.deleteUser);

module.exports = router;
