const router = require('express').Router();
const commentController = require('../controllers/commentController');
const auth = require('../middlewares/auth');

// Público: lista comentários de uma barbearia
router.get('/barbearia/:barbershopId', commentController.listarPorBarbearia);

// Cliente autenticado pode comentar
router.post('/', auth('cliente'), commentController.criar);

module.exports = router;