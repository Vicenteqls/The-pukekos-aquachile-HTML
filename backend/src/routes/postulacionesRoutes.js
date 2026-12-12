const express = require('express');
const router = express.Router();
const upload = require('../middlewares/uploadMiddleware');
const postulacionesController = require('../controllers/postulacionesController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');

const rolesAccesoPostulaciones = [
    'Analista de Reclutamiento',
    'Profesional Evaluador',
    'Administrador Académico',
    'Jefatura / Contraparte'
];
const rolesGestionPostulaciones = [
    'Analista de Reclutamiento',
    'Administrador Académico'
];

router.post('/', upload.single('cv'), postulacionesController.crear);
router.post('/notificar-entrevista', authMiddleware, requireRole(rolesAccesoPostulaciones), postulacionesController.notificarEntrevista);

router.get('/', authMiddleware, requireRole(rolesAccesoPostulaciones), postulacionesController.listar);
router.get('/:id', authMiddleware, requireRole(rolesAccesoPostulaciones), postulacionesController.obtenerPorId);
router.get('/:id/cv', authMiddleware, requireRole(rolesAccesoPostulaciones), postulacionesController.descargarCv);

router.patch('/:id/estado', authMiddleware, requireRole(rolesGestionPostulaciones), postulacionesController.cambiarEstado);
router.delete('/:id', authMiddleware, requireRole(['Administrador Académico']), postulacionesController.eliminar);

module.exports = router;
