const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./personas.db');

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS personas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dni TEXT NOT NULL,
      nombres TEXT NOT NULL,
      apellidos TEXT NOT NULL,
      fecha_nacimiento TEXT NOT NULL,
      genero TEXT NOT NULL,
      ciudad TEXT NOT NULL
    )
  `);
});

module.exports = db;