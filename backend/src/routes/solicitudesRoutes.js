const express = require('express');
const router = express.Router();
const controller = require('../controllers/solicitudesController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');

const rolesGestionSolicitudes = ['Analista de Reclutamiento', 'Administrador Académico'];
const rolesEvaluacion = ['Analista de Reclutamiento', 'Profesional Evaluador', 'Administrador Académico'];

router.get('/', authMiddleware, controller.listar);
router.post('/', authMiddleware, requireRole(rolesGestionSolicitudes), controller.crear);
router.put('/:id/evaluacion', authMiddleware, requireRole(rolesEvaluacion), controller.actualizarEvaluacion);
router.patch('/:id', authMiddleware, requireRole(rolesEvaluacion), controller.actualizarEvaluacion);
router.get('/:id/bitacora', authMiddleware, controller.obtenerBitacora);
router.post('/:id/bitacora', authMiddleware, requireRole(rolesEvaluacion), controller.agregarNotaBitacora);

module.exports = router;
