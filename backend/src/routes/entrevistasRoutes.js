const express = require('express');
const router = express.Router();
const controller = require('../controllers/entrevistasController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');

const rolesGestionEntrevistas = ['Analista de Reclutamiento', 'Profesional Evaluador', 'Administrador Académico'];

router.get('/', authMiddleware, controller.listar);
router.post('/', authMiddleware, requireRole(rolesGestionEntrevistas), controller.crear);
router.patch('/:id/reprogramar', authMiddleware, requireRole(rolesGestionEntrevistas), controller.reprogramar);
router.patch('/:id/estado', authMiddleware, requireRole(rolesGestionEntrevistas), controller.cambiarEstado);

module.exports = router;
