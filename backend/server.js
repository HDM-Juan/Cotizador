// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const apiRouter = require('./routes/api');

const app = express();
const PORT = 3000;

app.use(cors()); // Habilitar CORS para todas las rutas
app.use(express.static(path.resolve(__dirname, '..')));
app.use(express.static(path.resolve(__dirname))); // Servir archivos del directorio backend también
// Middleware para JSON
app.use(express.json());

// API routes
app.use('/api', apiRouter);

// Servir archivos estáticos si tienes una carpeta 'public'
// app.use(express.static(path.join(__dirname, '../public')));

// Servir index.html en la raíz
app.get('/', (req, res) => {
  res.sendFile(path.resolve(__dirname, 'index.html'));
});
app.listen(PORT, () => {
  console.log(`🚀 Servidor listo en http://localhost:${PORT}`);
});