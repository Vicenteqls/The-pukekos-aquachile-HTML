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
const rolesOperacionPostulaciones = [
    'Analista de Reclutamiento',
    'Profesional Evaluador',
    'Administrador Académico'
];
const rolesGestionPostulaciones = [
    'Analista de Reclutamiento',
    'Administrador Académico'
];

router.post('/', upload.single('cv'), postulacionesController.crear);
router.post('/notificar-entrevista', authMiddleware, requireRole(rolesOperacionPostulaciones), postulacionesController.notificarEntrevista);
router.get('/notificaciones/historial', authMiddleware, requireRole(rolesAccesoPostulaciones), postulacionesController.historialNotificaciones);

router.get('/', authMiddleware, requireRole(rolesAccesoPostulaciones), postulacionesController.listar);
router.get('/:id', authMiddleware, requireRole(rolesAccesoPostulaciones), postulacionesController.obtenerPorId);
router.get('/:id/cv', authMiddleware, requireRole(rolesAccesoPostulaciones), postulacionesController.descargarCv);
router.get('/:id/archivos', authMiddleware, requireRole(rolesAccesoPostulaciones), postulacionesController.listarArchivosCarpeta);
router.post('/:id/archivos', authMiddleware, requireRole(rolesOperacionPostulaciones), upload.single('archivo'), postulacionesController.subirArchivoCarpeta);
router.get('/:id/archivos/:archivoId/descargar', authMiddleware, requireRole(rolesAccesoPostulaciones), postulacionesController.descargarArchivoCarpeta);

router.patch('/:id/estado', authMiddleware, requireRole(rolesGestionPostulaciones), postulacionesController.cambiarEstado);
router.delete('/:id', authMiddleware, requireRole(['Administrador Académico']), postulacionesController.eliminar);

module.exports = router;
