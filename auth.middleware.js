const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const header = req.header('Authorization');

  if (!header) {
    return res.status(401).json({ mensaje: 'Acceso denegado. No hay token.' });
  }

  const token = header.replace('Bearer ', '');

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Guardamos TODA la info del token
    req.usuario = decoded;  
    // req.usuario.id
    // req.usuario.rol

    next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido' });
  }
};
