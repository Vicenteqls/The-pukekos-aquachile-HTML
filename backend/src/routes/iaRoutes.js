const express = require('express');
const router = express.Router();
const iaController = require('../controllers/iaController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');

const rolesIa = ['Analista de Reclutamiento', 'Profesional Evaluador', 'Administrador Académico'];

router.post('/analizar', authMiddleware, requireRole(rolesIa), iaController.analizarDirecto);
router.post('/analizar-cv', authMiddleware, requireRole(rolesIa), iaController.analizarPostulacion);
router.post('/preguntas-entrevista', authMiddleware, requireRole(rolesIa), iaController.preguntasEntrevista);

module.exports = router;
