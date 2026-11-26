const express = require('express');
const router = express.Router();
const ofertasController = require('../controllers/ofertasController');
const { authMiddleware, optionalAuth, requireRole } = require('../middlewares/authMiddleware');

const rolesGestionOfertas = ['Analista de Reclutamiento', 'Administrador Académico'];

router.get('/', optionalAuth, ofertasController.listar);
router.get('/:id', optionalAuth, ofertasController.obtenerPorId);

router.post('/', authMiddleware, requireRole(rolesGestionOfertas), ofertasController.crear);
router.put('/:id', authMiddleware, requireRole(rolesGestionOfertas), ofertasController.actualizar);
router.patch('/:id/estado', authMiddleware, requireRole(rolesGestionOfertas), ofertasController.cambiarEstado);
router.delete('/:id', authMiddleware, requireRole(rolesGestionOfertas), ofertasController.eliminar);

module.exports = router;
