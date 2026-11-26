const { initDb, run } = require('../src/data/db');

beforeAll(async () => {
    try {
        await run('DELETE FROM solicitudes');
        await run('DELETE FROM postulaciones');
        await run('DELETE FROM candidatos');
        await run('DELETE FROM ofertas');
        await run('DELETE FROM usuarios');
    } catch { void 0 }
    await initDb();
});
