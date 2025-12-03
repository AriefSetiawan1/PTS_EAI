const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const { open } = require("sqlite");

const databaseFile =
     process.env.DB_PATH || path.join(__dirname, "..", "data", "route-service.sqlite");

fs.mkdirSync(path.dirname(databaseFile), { recursive: true });

const dbPromise = open({
     filename: databaseFile,
     driver: sqlite3.Database,
});

const ready = (async () => {
     const db = await dbPromise;
     await db.exec("PRAGMA foreign_keys = ON");
     await db.exec(`
          CREATE TABLE IF NOT EXISTS routes (
               id INTEGER PRIMARY KEY AUTOINCREMENT,
               origin TEXT NOT NULL,
               destination TEXT NOT NULL,
               distance_km REAL NOT NULL,
               estimated_time_minutes INTEGER NOT NULL,
               created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          );
     `);
})();

const getCommand = (sql) => sql.trim().split(/\s+/)[0].toUpperCase();

async function query(sql, params = []) {
     await ready;
     const db = await dbPromise;
     const command = getCommand(sql);

     if (["SELECT", "PRAGMA", "WITH"].includes(command)) {
          const rows = await db.all(sql, params);
          return [rows];
     }

     const result = await db.run(sql, params);
     return [
          {
               insertId: result.lastID ?? null,
               affectedRows: result.changes ?? 0,
          },
     ];
}

module.exports = { query };
