require('dotenv').config();
const app = require('./app');
const { initDb } = require('./data/db');

const PORT = process.env.PORT || 3001;

initDb()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Backend AquaChile VCM + SQLite escuchando en http://localhost:${PORT}/api`);
        });
    })
    .catch((err) => {
        console.error('Error al inicializar SQLite:', err);
        process.exit(1);
    });