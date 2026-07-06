const router = require('express').Router();
const serviceController = require('../controllers/serviceController');
const auth = require('../middlewares/auth');

// Públicas
router.get('/', serviceController.listar);
router.get('/:id', serviceController.obterPorId);

// Admin/Barbeiro
router.post('/', auth('admin', 'barbeiro'), serviceController.criar);
router.put('/:id', auth('admin', 'barbeiro'), serviceController.atualizar);
router.delete('/:id', auth('admin'), serviceController.excluir);

module.exports = router;