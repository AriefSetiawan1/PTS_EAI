const db = require("../db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
     const { name, email, password, role } = req.body;

     try {
          const [existingUser] = await db.query("SELECT * FROM users WHERE email = ?", [email]);

          if (existingUser.length > 0) {
               return res.status(400).json({ message: "Email already used" });
          }

          const hashedPassword = await bcrypt.hash(password, 10);

          await db.query("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)", [name, email, hashedPassword, role || "passenger"]);

          res.json({ message: "User registered successfully" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.login = async (req, res) => {
     const { email, password } = req.body;

     try {
          const [users] = await db.query("SELECT * FROM users WHERE email = ?", [email]);

          if (users.length === 0) {
               return res.status(400).json({ message: "User not found" });
          }

          const user = users[0];

          const isMatch = await bcrypt.compare(password, user.password);

          if (!isMatch) {
               return res.status(400).json({ message: "Incorrect password" });
          }

          const token = jwt.sign(
               {
                    id: user.id,
                    email: user.email,
                    role: user.role,
               },
               process.env.JWT_SECRET,
               { expiresIn: "1m" }
          );

          res.json({ message: "Login success", token });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.getUsers = async (req, res) => {
     try {
          const [users] = await db.query("SELECT id, name, email, role, created_at FROM users");
          res.json(users);
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.deleteUser = async (req, res) => {
     const { id } = req.params;

     try {
          await db.query("DELETE FROM users WHERE id = ?", [id]);
          res.json({ message: "User deleted" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};
