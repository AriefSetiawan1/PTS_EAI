const db = require("../db");

exports.getAllBuses = async (req, res) => {
     try {
          const [rows] = await db.query("SELECT * FROM buses");
          res.json(rows);
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.getBus = async (req, res) => {
     const { id } = req.params;

     try {
          const [rows] = await db.query("SELECT * FROM buses WHERE id = ?", [id]);

          if (rows.length === 0) {
               return res.status(404).json({ message: "Bus not found" });
          }

          res.json(rows[0]);
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.createBus = async (req, res) => {
     const { bus_number, capacity, status } = req.body;

     try {
          await db.query("INSERT INTO buses (bus_number, capacity, status) VALUES (?, ?, ?)", [bus_number, capacity, status || "active"]);

          res.json({ message: "Bus created successfully" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.updateBus = async (req, res) => {
     const { id } = req.params;
     const { bus_number, capacity, status } = req.body;

     try {
          await db.query("UPDATE buses SET bus_number=?, capacity=?, status=? WHERE id=?", [bus_number, capacity, status, id]);

          res.json({ message: "Bus updated successfully" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};

exports.deleteBus = async (req, res) => {
     const { id } = req.params;

     try {
          await db.query("DELETE FROM buses WHERE id = ?", [id]);
          res.json({ message: "Bus deleted successfully" });
     } catch (error) {
          res.status(500).json({ error: error.message });
     }
};
