const router = require('express').Router();
const authController = require('../controllers/authController');
const auth = require('../middlewares/auth');

router.post('/registrar', authController.registrar);
router.post('/login', authController.login);
router.get('/perfil', auth(), authController.perfil);
router.put('/perfil', auth(), authController.atualizarPerfil);

module.exports = router;