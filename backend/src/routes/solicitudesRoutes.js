const express = require('express');
const router = express.Router();
const controller = require('../controllers/solicitudesController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.get('/', authMiddleware, controller.listar);
router.post('/', authMiddleware, controller.crear);
router.put('/:id/evaluacion', authMiddleware, controller.actualizarEvaluacion);
router.patch('/:id', authMiddleware, controller.actualizarEvaluacion);

module.exports = router;
