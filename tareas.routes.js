const express = require('express');
const router = express.Router();
const Tarea = require('../models/Tarea');
const auth = require('../middlewares/auth.middleware');
const rolMiddleware = require('../middlewares/rolMiddleware');
const { body, validationResult } = require('express-validator');


// =========================
// GET - Obtener tareas (con paginación)
// =========================
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;

    let filtro = {};

    // Si NO es admin, solo ve sus tareas
    if (req.usuario.rol !== 'admin') {
      filtro.usuario = req.usuario.id;
    }

    const tareas = await Tarea.find(filtro)
      .skip(skip)
      .limit(limit);

    const total = await Tarea.countDocuments(filtro);

    res.json({
      total,
      page,
      totalPages: Math.ceil(total / limit),
      tareas
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al obtener tareas' });
  }
});


// =========================
// POST - Crear tarea
// =========================
router.post(
  '/',
  auth,
  body('titulo').notEmpty().withMessage('El título es obligatorio'),
  async (req, res) => {

    const errores = validationResult(req);
    if (!errores.isEmpty()) {
      return res.status(400).json({ errores: errores.array() });
    }

    try {
      const tarea = new Tarea({
        titulo: req.body.titulo,
        usuario: req.usuario.id
      });

      await tarea.save();
      res.status(201).json(tarea);

    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error al crear tarea' });
    }
  }
);


// =========================
// PUT - Actualizar tarea
// =========================
router.put('/:id', auth, async (req, res) => {
  try {

    let filtro = { _id: req.params.id };

    // Si NO es admin, solo puede modificar las suyas
    if (req.usuario.rol !== 'admin') {
      filtro.usuario = req.usuario.id;
    }

    const tarea = await Tarea.findOneAndUpdate(
      filtro,
      req.body,
      { new: true }
    );

    if (!tarea) {
      return res.status(404).json({
        mensaje: 'Tarea no encontrada o sin permisos'
      });
    }

    res.json(tarea);

  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: 'Error al actualizar tarea' });
  }
});


// =========================
// DELETE - Solo ADMIN
// =========================
router.delete(
  '/:id',
  auth,
  rolMiddleware('admin'),
  async (req, res) => {
    try {

      const tarea = await Tarea.findByIdAndDelete(req.params.id);

      if (!tarea) {
        return res.status(404).json({ mensaje: 'Tarea no encontrada' });
      }

      res.json({ mensaje: 'Tarea eliminada correctamente' });

    } catch (error) {
      console.error(error);
      res.status(500).json({ mensaje: 'Error al eliminar tarea' });
    }
  }
);

module.exports = router;