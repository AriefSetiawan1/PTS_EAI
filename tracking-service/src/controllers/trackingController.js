const db = require("../db");
const axios = require("axios");

const normalizeBase = (url) => (url ? url.replace(/\/+$/, "") : "");
const busServiceBase =
     normalizeBase(process.env.BUS_SERVICE_URL) ||
     (process.env.API_GATEWAY_URL ? `${normalizeBase(process.env.API_GATEWAY_URL)}/api/buses` : "");

async function ensureBusExists(busId) {
     if (!busServiceBase) {
          return;
     }

     try {
          await axios.get(`${busServiceBase}/${busId}`);
     } catch (err) {
          if (err.response?.status === 404) {
               const error = new Error("Bus not found");
               error.statusCode = 404;
               throw error;
          }

          console.warn(`[tracking-service] skip bus validation: ${err.message}`);
     }
}

exports.getAllTracking = async (req, res) => {
     try {
          const [rows] = await db.query("SELECT * FROM trackings");
          res.json(rows);
     } catch (err) {
          res.status(500).json({ error: err.message });
     }
};

exports.getTrackingByBus = async (req, res) => {
     try {
          const [rows] = await db.query("SELECT * FROM trackings WHERE bus_id = ?", [req.params.bus_id]);

          if (rows.length === 0) return res.status(404).json({ message: "Tracking not found" });

          res.json(rows[0]);
     } catch (err) {
          res.status(500).json({ error: err.message });
     }
};

exports.createOrUpdateTracking = async (req, res) => {
     const { bus_id, latitude, longitude, speed, status } = req.body;

     try {
          await ensureBusExists(bus_id);

          // Cek apakah tracking sudah ada
          const [exist] = await db.query("SELECT * FROM trackings WHERE bus_id = ?", [bus_id]);

          if (exist.length > 0) {
               // update
               const sqlUpdate = `
                UPDATE trackings
                SET latitude=?, longitude=?, speed=?, status=?
                WHERE bus_id=?
            `;

               await db.query(sqlUpdate, [latitude, longitude, speed, status, bus_id]);

               return res.json({ message: "Tracking updated" });
          }

          // Jika belum ada → insert baru
          const sqlInsert = `
            INSERT INTO trackings (bus_id, latitude, longitude, speed, status)
            VALUES (?, ?, ?, ?, ?)
        `;

          await db.query(sqlInsert, [bus_id, latitude, longitude, speed, status]);

          res.json({ message: "Tracking created" });
     } catch (err) {
          res.status(err.statusCode || 500).json({ error: err.message });
     }
};

exports.deleteTracking = async (req, res) => {
     try {
          await db.query("DELETE FROM trackings WHERE bus_id=?", [req.params.bus_id]);
          res.json({ message: "Tracking deleted" });
     } catch (err) {
          res.status(500).json({ error: err.message });
     }
};
