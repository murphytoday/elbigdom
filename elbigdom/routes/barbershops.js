const router = require('express').Router();
const barbershopController = require('../controllers/barbershopController');
const auth = require('../middlewares/auth');

// Públicas
router.get('/', barbershopController.listar);
router.get('/:id', barbershopController.obterPorId);

// Admin/Barbeiro
router.post('/', auth('admin'), barbershopController.criar);
router.put('/:id', auth('admin', 'barbeiro'), barbershopController.atualizar);
router.delete('/:id', auth('admin'), barbershopController.excluir);

module.exports = router;