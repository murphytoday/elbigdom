const jwt = require('jsonwebtoken');
const { User } = require('../models/index');

const auth = (...roles) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Acesso negado. Token não fornecido.' });
      }

      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      const user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['senha'] }
      });

      if (!user || !user.ativo) {
        return res.status(401).json({ error: 'Usuário não encontrado ou inativo.' });
      }

      if (roles.length && !roles.includes(user.perfil)) {
        return res.status(403).json({ error: 'Você não tem permissão para acessar este recurso.' });
      }

      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({ error: 'Token inválido ou expirado.' });
    }
  };
};

module.exports = auth;