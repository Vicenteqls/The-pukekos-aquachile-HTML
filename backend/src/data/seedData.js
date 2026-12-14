const bcrypt = require('bcryptjs');

const salt = bcrypt.genSaltSync(10);

const usuariosIniciales = [
    {
        id: 1,
        nombre: 'Camila Rojas',
        correo: 'analista@aquachile.cl',
        claveHash: bcrypt.hashSync('analista123', salt),
        rol: 'Analista de Reclutamiento'
    },
    {
        id: 2,
        nombre: 'Andrés Muñoz',
        correo: 'evaluador@aquachile.cl',
        claveHash: bcrypt.hashSync('evaluador123', salt),
        rol: 'Profesional Evaluador'
    },
    {
        id: 3,
        nombre: 'Patricia Soto',
        correo: 'jefatura@aquachile.cl',
        claveHash: bcrypt.hashSync('jefatura123', salt),
        rol: 'Jefatura / Contraparte'
    },
    {
        id: 4,
        nombre: 'Vicente Admin',
        correo: 'admin@duoc.cl',
        claveHash: bcrypt.hashSync('admin123', salt),
        rol: 'Administrador Académico'
    }
];

const ofertasIniciales = [
    {
        id: 1,
        cargo: 'Jefe de Centro de Cultivo Agua Mar',
        categoriaFamilia: 'Operaciones Centros de Cultivo',
        ubicacion: 'Calbuco, Región de Los Lagos',
        modalidad: 'Presencial',
        fechaPublicacion: '2026-10-01',
        cupos: 2,
        descripcion: 'Buscamos profesional para liderar las operaciones productivas, sanitarias y de bioseguridad en centro de engorda de salmónidos en agua mar.',
        funcionesPrincipales: '- Supervisar la alimentación automatizada y fotoperíodo.\n- Coordinar maniobras de baño, cosecha y muestreo de peces.\n- Asegurar cumplimiento de normativas SERNAPESCA y estándares de bioseguridad.',
        requisitos: '- Título en Ingeniería en Acuicultura, Biología Marina o carrera afín.\n- Mínimo 3 años de experiencia en centros de engorda de salmónidos.\n- Disponibilidad para sistema de turnos 14x14 en pontón.',
        beneficios: '- Alojamiento y alimentación completa en pontón de primer nivel.\n- Seguro complementario de salud y vida.\n- Bono de productividad y traslado terrestre/marítimo.',
        rangoSalarial: '$2.200.000 - $2.700.000 líquido',
        estado: 'Publicada'
    },
    {
        id: 2,
        cargo: 'Supervisor(a) de Aseguramiento de Calidad',
        categoriaFamilia: 'Planta de Procesos',
        ubicacion: 'Puerto Montt, Región de Los Lagos',
        modalidad: 'Presencial',
        fechaPublicacion: '2026-10-10',
        cupos: 1,
        descripcion: 'Responsable del control microbiológico, sensorial y de inocuidad en línea de procesamiento de salmón fresco y congelado para exportación.',
        funcionesPrincipales: '- Auditar puntos críticos de control HACCP y BRC.\n- Supervisar trazabilidad y liberación de lotes a mercados internacionales.\n- Atender auditorías sanitarias de clientes en EE.UU., Japón y Brasil.',
        requisitos: '- Médico Veterinario, Ing. en Alimentos o afín.\n- Certificación vigente en HACCP.\n- Mínimo 2 años de experiencia en plantas de proceso de salmón.',
        beneficios: '- Casino corporativo en planta.\n- Bus de acercamiento desde Puerto Montt y Puerto Varas.\n- Convenios de salud y bienestar familiar.',
        rangoSalarial: '$1.500.000 - $1.850.000 líquido',
        estado: 'Publicada'
    },
    {
        id: 3,
        cargo: 'Técnico en Mantención Electromecánica',
        categoriaFamilia: 'Mantenimiento y Salud de Peces',
        ubicacion: 'Chiloé (Castro / Quellón), Región de Los Lagos',
        modalidad: 'Presencial',
        fechaPublicacion: '2026-10-15',
        cupos: 3,
        descripcion: 'Técnico encargado del mantenimiento preventivo y correctivo de generadores marinos, sopladores de alimentación y sistemas fotovoltaicos en centros de cultivo.',
        funcionesPrincipales: '- Mantención mecánica y eléctrica de generadores diésel marinos.\n- Diagnóstico de tableros de automatización y sistemas de monitoreo subacuático.\n- Registro de bitácoras de mantención en ERP.',
        requisitos: '- Técnico Nivel Superior en Electromecánica, Mecánica Marina o Electricidad.\n- Licencia de conducir clase B.\n- Experiencia en mantenimiento industrial o acuícola.',
        beneficios: '- Seguro de accidentes y vida.\n- Ropa térmica y EPP de alta calidad para clima austral.\n- Capacitaciones técnicas continuas.',
        rangoSalarial: '$950.000 - $1.200.000 líquido',
        estado: 'Publicada'
    },
    {
        id: 4,
        cargo: 'Analista de Control de Gestión y Logística',
        categoriaFamilia: 'Administración y Logística',
        ubicacion: 'Puerto Montt, Región de Los Lagos',
        modalidad: 'Híbrida',
        fechaPublicacion: '2026-10-20',
        cupos: 1,
        descripcion: 'Profesional analítico orientado a la optimización de rutas marítimas y terrestres de insumos y producto terminado hacia puertos de embarque.',
        funcionesPrincipales: '- Modelar costos y KPIs de transporte marítimo y frigorífico.\n- Coordinar disponibilidad de barcazas y camiones refrigerados.\n- Elaborar dashboards e informes ejecutivos de gestión logística.',
        requisitos: '- Ingeniería Civil Industrial, Ing. Comercial o Logística.\n- Manejo avanzado de Excel, Power BI y SQL.\n- Deseable experiencia previa en sector agroindustrial o acuícola.',
        beneficios: '- Modalidad híbrida (2 días de teletrabajo a la semana).\n- Computador y equipo móvil corporativo.\n- Aguinaldos y bono anual de desempeño.',
        rangoSalarial: '$1.400.000 - $1.750.000 líquido',
        estado: 'Borrador'
    }
];

const candidatosIniciales = [
    {
        id: 1,
        nombre: 'Matías Alejandro Oyarzún Soto',
        correo: 'm.oyarzun.ficticio@correo-demo.cl',
        telefono: '+56 9 8412 3301',
        cargoPostula: 'Jefe de Centro de Cultivo Agua Mar',
        familiaCargo: 'Operaciones Centros de Cultivo'
    },
    {
        id: 2,
        nombre: 'Javiera Paz Cárdenas Mansilla',
        correo: 'j.cardenas.ficticio@correo-demo.cl',
        telefono: '+56 9 7654 1190',
        cargoPostula: 'Supervisor(a) de Aseguramiento de Calidad',
        familiaCargo: 'Planta de Procesos'
    },
    {
        id: 3,
        nombre: 'Sebastián Ignacio Almonacid Vera',
        correo: 's.almonacid.ficticio@correo-demo.cl',
        telefono: '+56 9 6120 9984',
        cargoPostula: 'Técnico en Mantención Electromecánica',
        familiaCargo: 'Mantenimiento y Salud de Peces'
    },
    {
        id: 4,
        nombre: 'Constanza Belén Ulloa Santana',
        correo: 'c.ulloa.ficticio@correo-demo.cl',
        telefono: '+56 9 9341 5528',
        cargoPostula: 'Coordinador(a) de Despacho y Frigorífico',
        familiaCargo: 'Administración y Logística'
    }
];

const postulacionesIniciales = [
    {
        id: 1,
        ofertaId: 1,
        candidatoId: 1,
        fechaPostulacion: '2026-10-03',
        estado: 'En evaluación',
        cvPath: 'uploads/postulantes/1_matias_oyarzun/cv_matias_oyarzun.pdf',
        cvOriginalName: 'CV_Matias_Oyarzun_2026.pdf',
        cvFolder: 'uploads/postulantes/1_matias_oyarzun',
        adecuacionPuntaje: 92,
        notasIa: 'Perfil con 4 años como asistente de centro en Melinka. Cumple con turnos 14x14 y manejo de SERNAPESCA.'
    },
    {
        id: 2,
        ofertaId: 2,
        candidatoId: 2,
        fechaPostulacion: '2026-10-11',
        estado: 'En evaluación',
        cvPath: 'uploads/postulantes/2_javiera_cardenas/cv_javiera_cardenas.pdf',
        cvOriginalName: 'CV_Javiera_Cardenas_Calidad.pdf',
        cvFolder: 'uploads/postulantes/2_javiera_cardenas',
        adecuacionPuntaje: 88,
        notasIa: 'Certificación HACCP vigente, experiencia en auditorías para mercado asiático y norteamericano.'
    },
    {
        id: 3,
        ofertaId: 3,
        candidatoId: 3,
        fechaPostulacion: '2026-10-13',
        estado: 'Recibida',
        cvPath: 'uploads/postulantes/3_sebastian_almonacid/cv_sebastian_almonacid.pdf',
        cvOriginalName: 'Curriculum_Sebastian_Almonacid.pdf',
        cvFolder: 'uploads/postulantes/3_sebastian_almonacid',
        adecuacionPuntaje: 81,
        notasIa: 'Técnico electromecánico con 3 años de experiencia en maestranzas de Chiloé y grupos electrógenos.'
    }
];

const solicitudesIniciales = [
    {
        id: 101,
        candidatoId: 1,
        postulacionId: 1,
        cargo: 'Jefe de Centro de Cultivo Agua Mar',
        familiaCargo: 'Operaciones Centros de Cultivo',
        fechaSolicitud: '2026-10-05',
        fechaLimite: '2026-10-12',
        estado: 'Finalizada',
        responsable: 'Ps. Camila Vargas (Evaluadora Senior)',
        fechaEvaluacion: '2026-10-09',
        resultadoEvaluacion: 'Recomendable',
        observaciones: 'Alta capacidad de liderazgo en condiciones climáticas adversas y sólido manejo de protocolos de bioseguridad.'
    },
    {
        id: 102,
        candidatoId: 2,
        postulacionId: 2,
        cargo: 'Supervisor(a) de Aseguramiento de Calidad',
        familiaCargo: 'Planta de Procesos',
        fechaSolicitud: '2026-10-12',
        fechaLimite: '2026-10-20',
        estado: 'En proceso',
        responsable: 'Ps. Valentina Soto (Selección Sur)',
        fechaEvaluacion: '2026-10-15',
        resultadoEvaluacion: '',
        observaciones: 'Entrevista por competencias realizada. Pendiente revisión de informe final.'
    },
    {
        id: 103,
        candidatoId: 3,
        postulacionId: 3,
        cargo: 'Técnico en Mantención Electromecánica',
        familiaCargo: 'Mantenimiento y Salud de Peces',
        fechaSolicitud: '2026-12-10',
        fechaLimite: '2026-12-22',
        estado: 'Pendiente',
        responsable: 'Ps. Rodrigo Muñoz (Evaluador Externo)',
        fechaEvaluacion: '',
        resultadoEvaluacion: '',
        observaciones: 'Candidato citado para evaluación online el próximo lunes.'
    }
];

module.exports = {
    usuariosIniciales,
    ofertasIniciales,
    candidatosIniciales,
    postulacionesIniciales,
    solicitudesIniciales
};
