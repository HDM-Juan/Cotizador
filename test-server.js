// test-server.js
const express = require('express');
const app = express();
const PORT = 3002;

app.get('/', (req, res) => {
  console.log('✅ Solicitud recibida en /');
  res.send('🎉 ¡Servidor funcionando en el puerto 3002!');
});

app.get('/api/test', (req, res) => {
  res.json({ mensaje: 'API funcionando' });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor listo en http://localhost:${PORT}`);
});