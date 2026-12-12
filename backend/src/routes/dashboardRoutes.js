const express = require('express');
const router = express.Router();
const controller = require('../controllers/dashboardController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.get('/', authMiddleware, controller.obtenerIndicadores);

module.exports = router;
