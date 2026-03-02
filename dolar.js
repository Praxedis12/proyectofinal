const express = require('express');
const axios = require('axios');
const router = express.Router();

// GET /api/dolar
router.get('/', async (req, res) => {
  try {
    const response = await axios.get('https://api.exchangerate-api.com/v4/latest/USD');

    res.json({
      moneda: 'USD',
      tasa_mxn: response.data.rates.MXN
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener tipo de cambio' });
  }
});

module.exports = router;
