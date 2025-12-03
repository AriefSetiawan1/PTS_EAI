const db = require("../db");

exports.getAllRoutes = async (req, res) => {
     try {
          const [rows] = await db.query("SELECT * FROM routes");
          res.json(rows);
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.getRoute = async (req, res) => {
     const { id } = req.params;

     try {
          const [rows] = await db.query("SELECT * FROM routes WHERE id = ?", [id]);

          if (rows.length === 0) {
               return res.status(404).json({ message: "Route not found" });
          }

          res.json(rows[0]);
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.createRoute = async (req, res) => {
     const { origin, destination, distance_km, estimated_time_minutes } = req.body;

     try {
          await db.query("INSERT INTO routes (origin, destination, distance_km, estimated_time_minutes) VALUES (?, ?, ?, ?)", [origin, destination, distance_km, estimated_time_minutes]);

          res.json({ message: "Route created successfully" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.updateRoute = async (req, res) => {
     const { id } = req.params;
     const { origin, destination, distance_km, estimated_time_minutes } = req.body;

     try {
          await db.query("UPDATE routes SET origin=?, destination=?, distance_km=?, estimated_time_minutes=? WHERE id=?", [origin, destination, distance_km, estimated_time_minutes, id]);

          res.json({ message: "Route updated successfully" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.deleteRoute = async (req, res) => {
     const { id } = req.params;

     try {
          await db.query("DELETE FROM routes WHERE id=?", [id]);
          res.json({ message: "Route deleted successfully" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};
