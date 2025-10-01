const express = require('express');
const router = express.Router();
const db = require('../database.cjs');

function validarPersona(persona) {
  const { dni, nombres, apellidos, fecha_nacimiento, genero, ciudad } = persona;
  if (!dni || !nombres || !apellidos || !fecha_nacimiento || !genero || !ciudad) return false;
  if (dni.length !== 10 || !/^\d+$/.test(dni)) return false;
  return true;
}

router.get('/', (req, res) => {
  db.all('SELECT * FROM personas', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM personas WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Persona no encontrada' });
    res.json(row);
  });
});

router.post('/', (req, res) => {
  const persona = req.body;
  if (!validarPersona(persona)) return res.status(400).json({ error: 'Datos inválidos' });

  const { dni } = persona;
  db.get('SELECT id FROM personas WHERE dni = ?', [dni], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (row) return res.status(400).json({ error: 'DNI ya registrado' });

    const { nombres, apellidos, fecha_nacimiento, genero, ciudad } = persona;
    const stmt = db.prepare(`
      INSERT INTO personas (dni, nombres, apellidos, fecha_nacimiento, genero, ciudad)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run([dni, nombres, apellidos, fecha_nacimiento, genero, ciudad], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, ...persona });
    });
    stmt.finalize();
  });
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const persona = req.body;
  if (!validarPersona(persona)) return res.status(400).json({ error: 'Datos inválidos' });

  const { dni, nombres, apellidos, fecha_nacimiento, genero, ciudad } = persona;
  db.run(`
    UPDATE personas
    SET dni = ?, nombres = ?, apellidos = ?, fecha_nacimiento = ?, genero = ?, ciudad = ?
    WHERE id = ?
  `, [dni, nombres, apellidos, fecha_nacimiento, genero, ciudad, id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Persona no encontrada' });
    res.json({ id, ...persona });
  });
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM personas WHERE id = ?', id, function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Persona no encontrada' });
    res.json({ message: 'Eliminado correctamente' });
  });
});

module.exports = router;