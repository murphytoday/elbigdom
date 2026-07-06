const router = require('express').Router();
const adminController = require('../controllers/adminController');
const auth = require('../middlewares/auth');

router.get('/dashboard', auth('admin'), adminController.dashboard);
router.get('/usuarios', auth('admin'), adminController.listarUsuarios);

module.exports = router;