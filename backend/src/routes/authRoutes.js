const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');

router.post('/login', authController.login);
router.post('/entra-simulado', authController.loginEntraSimulado);
router.get('/me', authMiddleware, authController.me);
router.get('/usuarios', authMiddleware, requireRole(['Analista de Reclutamiento', 'Administrador Académico']), authController.listarUsuarios);

module.exports = router;
