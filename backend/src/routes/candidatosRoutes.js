const express = require('express');
const router = express.Router();
const controller = require('../controllers/candidatosController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.get('/', authMiddleware, controller.listar);
router.post('/', authMiddleware, controller.crear);
router.put('/:id', authMiddleware, controller.actualizar);

module.exports = router;
