const express = require('express');
const cors = require('cors');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');

const authRoutes = require('./routes/authRoutes');
const ofertasRoutes = require('./routes/ofertasRoutes');
const postulacionesRoutes = require('./routes/postulacionesRoutes');
const iaRoutes = require('./routes/iaRoutes');
const candidatosRoutes = require('./routes/candidatosRoutes');
const solicitudesRoutes = require('./routes/solicitudesRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const entrevistasRoutes = require('./routes/entrevistasRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api/docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        database: 'SQLite (node:sqlite)',
        project: 'AquaChile Monolito Psicolaboral & Portal de Empleos',
        docs: '/api/docs'
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/ofertas', ofertasRoutes);
app.use('/api/postulaciones', postulacionesRoutes);
app.use('/api/ia', iaRoutes);
app.use('/api/candidatos', candidatosRoutes);
app.use('/api/solicitudes', solicitudesRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/entrevistas', entrevistasRoutes);

app.use(errorHandler);

module.exports = app;
