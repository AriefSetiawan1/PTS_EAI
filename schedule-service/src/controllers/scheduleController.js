const db = require("../db");
const axios = require("axios");

const normalizeBase = (url) => (url ? url.replace(/\/+$/, "") : "");

const busServiceBase =
     normalizeBase(process.env.BUS_SERVICE_URL) ||
     (process.env.API_GATEWAY_URL ? `${normalizeBase(process.env.API_GATEWAY_URL)}/api/buses` : "");
const routeServiceBase =
     normalizeBase(process.env.ROUTE_SERVICE_URL) ||
     (process.env.API_GATEWAY_URL ? `${normalizeBase(process.env.API_GATEWAY_URL)}/api/routes` : "");

async function ensureRemoteExists(base, id, label) {
     if (!base) {
          return;
     }

     try {
          await axios.get(`${base}/${id}`);
     } catch (err) {
          const status = err.response?.status;

          if (status === 404) {
               const error = new Error(`${label} not found`);
               error.statusCode = 404;
               throw error;
          }

          console.warn(`[schedule-service] skip ${label} validation: ${err.message}`);
     }
}

exports.getAllSchedules = async (req, res) => {
     try {
          const [rows] = await db.query("SELECT * FROM schedules");
          res.json(rows);
     } catch (err) {
          res.status(500).json({ error: err.message });
     }
};

exports.getScheduleById = async (req, res) => {
     try {
          const [rows] = await db.query("SELECT * FROM schedules WHERE id = ?", [req.params.id]);

          if (rows.length === 0) return res.status(404).json({ message: "Schedule not found" });

          res.json(rows[0]);
     } catch (err) {
          res.status(500).json({ error: err.message });
     }
};

exports.createSchedule = async (req, res) => {
     const { bus_id, route_id, departure_time, arrival_time } = req.body;

     try {
          await ensureRemoteExists(busServiceBase, bus_id, "Bus");
          await ensureRemoteExists(routeServiceBase, route_id, "Route");

          const sql = `
            INSERT INTO schedules (bus_id, route_id, departure_time, arrival_time)
            VALUES (?, ?, ?, ?)
        `;
          const [result] = await db.query(sql, [bus_id, route_id, departure_time, arrival_time]);

          res.json({ message: "Schedule created", id: result.insertId });
     } catch (err) {
          res.status(500).json({ error: err.message });
     }
};

exports.updateSchedule = async (req, res) => {
     const { bus_id, route_id, departure_time, arrival_time } = req.body;

     try {
          if (bus_id) {
               await ensureRemoteExists(busServiceBase, bus_id, "Bus");
          }

          if (route_id) {
               await ensureRemoteExists(routeServiceBase, route_id, "Route");
          }

          const sql = `
            UPDATE schedules SET bus_id=?, route_id=?, departure_time=?, arrival_time=?
            WHERE id=?
        `;
          await db.query(sql, [bus_id, route_id, departure_time, arrival_time, req.params.id]);

          res.json({ message: "Schedule updated" });
     } catch (err) {
          res.status(err.statusCode || 500).json({ error: err.message });
     }
};

exports.deleteSchedule = async (req, res) => {
     try {
          await db.query("DELETE FROM schedules WHERE id=?", [req.params.id]);
          res.json({ message: "Schedule deleted" });
     } catch (err) {
          res.status(500).json({ error: err.message });
     }
};
