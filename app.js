require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

const tareasRoutes = require('./routes/tareas.routes');
const authRoutes = require('./routes/auth.routes');

app.use('/api/tareas', tareasRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/dolar', require('./routes/dolar'));

app.get('/', (req, res) => {
  res.send('API funcionando correctamente 🚀');
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    mensaje: 'Error interno del servidor',
    error: err.message
  });
});

module.exports = app;