const express = require('express');
const router = express.Router();
const iaController = require('../controllers/iaController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.post('/analizar', authMiddleware, iaController.analizarDirecto);
router.post('/analizar-cv', authMiddleware, iaController.analizarPostulacion);
router.post('/preguntas-entrevista', authMiddleware, iaController.preguntasEntrevista);

module.exports = router;
