const express = require('express');
const router = express.Router();
const controller = require('../controllers/candidatosController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');

const rolesGestionCandidatos = ['Analista de Reclutamiento', 'Administrador Académico'];

router.get('/', authMiddleware, controller.listar);
router.post('/', authMiddleware, requireRole(rolesGestionCandidatos), controller.crear);
router.put('/:id', authMiddleware, requireRole(rolesGestionCandidatos), controller.actualizar);

module.exports = router;
