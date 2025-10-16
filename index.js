require('dotenv').config();

const express = require('express');
const { Pool } = require('pg');

const app = express();
const port = 10000;

// Configurar la conexión a PostgreSQL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Middleware para parsear JSON
app.use(express.json());

// Endpoint GET /agenda: Consultar todos los registros
app.get('/agenda', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM agenda');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al consultar la base de datos' });
  }
});

// Endpoint POST /agenda: Agregar un nuevo registro
app.post('/agenda', async (req, res) => {
  const { fecha, asunto, actividad } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO agenda (fecha, asunto, actividad) VALUES ($1, $2, $3) RETURNING *',
      [fecha, asunto, actividad]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al insertar en la base de datos' });
  }
});

// Iniciar el servidor
app.listen(port, () => {
  console.log(`API escuchando en el puerto ${port}`);
});