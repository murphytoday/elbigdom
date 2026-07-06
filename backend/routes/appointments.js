const router = require('express').Router();
const appointmentController = require('../controllers/appointmentController');
const auth = require('../middlewares/auth');

router.get('/', auth('cliente', 'barbeiro', 'admin'), appointmentController.listar);
router.post('/', auth('cliente'), appointmentController.criar);
router.put('/:id/status', auth('barbeiro', 'admin'), appointmentController.atualizarStatus);

module.exports = router;