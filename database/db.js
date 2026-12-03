const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./todos.db");

db.run(
  `CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    task TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    completed INTEGER NOT NULL DEFAULT 0
  )`,
  (err) => {
    if (err) {
      console.error("Error creating database:", err.message);
      return;
    }

    // Aggiorna anche i database già esistenti che non hanno ancora completed
    db.all("PRAGMA table_info(todos)", (pragmaErr, columns) => {
      if (pragmaErr) {
        console.error("Error checking todos columns:", pragmaErr.message);
        return;
      }

      const hasCompleted = columns.some((column) => column.name === "completed");
      if (!hasCompleted) {
        db.run(
          "ALTER TABLE todos ADD COLUMN completed INTEGER NOT NULL DEFAULT 0",
          (alterErr) => {
            if (alterErr) {
              console.error("Error adding completed column:", alterErr.message);
            }
          }
        );
      }
    });
  }
);

module.exports = db;
