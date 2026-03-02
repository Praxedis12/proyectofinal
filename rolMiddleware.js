const verificarRol = (rolPermitido) => {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({ mensaje: 'No autorizado' });
    }

    if (req.usuario.rol !== rolPermitido) {
      return res.status(403).json({ mensaje: 'Acceso denegado' });
    }

    next();
  };
};

module.exports = verificarRol;