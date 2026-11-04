-- =====================================================================
-- Modelo Relacional de Base de Datos — AquaChile Gestión Psicolaboral
-- DSY1104 Desarrollo Full Stack II · Duoc UC Sede Puerto Montt (VcM 2026)
-- Motor objetivo: PostgreSQL / MySQL
-- =====================================================================

CREATE DATABASE IF NOT EXISTS aquachile_psicolaboral
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE aquachile_psicolaboral;

-- 1. Tabla de Roles del Sistema
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(60) NOT NULL UNIQUE,
    descripcion VARCHAR(255) NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de Usuarios (Analistas, Evaluadores, Jefaturas, Admins)
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rol_id INT NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    correo VARCHAR(120) NOT NULL UNIQUE,
    clave_hash VARCHAR(255) NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuarios_roles FOREIGN KEY (rol_id) REFERENCES roles(id) ON DELETE RESTRICT
);

-- 3. Tabla de Familias de Cargo
CREATE TABLE familias_cargo (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT
);

-- 4. Tabla de Candidatos / Postulantes
CREATE TABLE candidatos (
    id BIGINT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    telefono VARCHAR(30) NOT NULL,
    cargo_postula VARCHAR(150) NOT NULL,
    familia_cargo_id INT NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_candidatos_familia FOREIGN KEY (familia_cargo_id) REFERENCES familias_cargo(id)
);

-- 5. Tabla de Solicitudes y Evaluaciones Psicolaborales
CREATE TABLE solicitudes_evaluacion (
    id BIGINT PRIMARY KEY,
    candidato_id BIGINT NOT NULL,
    cargo VARCHAR(150) NOT NULL,
    familia_cargo_id INT NOT NULL,
    fecha_solicitud DATE NOT NULL,
    estado ENUM('Pendiente', 'En proceso', 'Finalizada') NOT NULL DEFAULT 'Pendiente',
    responsable_evaluador VARCHAR(150) NOT NULL,
    fecha_evaluacion DATE NULL,
    resultado_evaluacion ENUM('Recomendable', 'Recomendable con observaciones', 'No recomendable para el cargo') NULL,
    observaciones_psicologicas TEXT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_solicitudes_candidato FOREIGN KEY (candidato_id) REFERENCES candidatos(id) ON DELETE CASCADE,
    CONSTRAINT fk_solicitudes_familia FOREIGN KEY (familia_cargo_id) REFERENCES familias_cargo(id)
);

-- =====================================================================
-- Datos Semilla Iniciales (Seed Data)
-- =====================================================================

INSERT INTO roles (id, nombre, descripcion) VALUES
(1, 'Analista de Reclutamiento', 'Gestiona candidatos y crea solicitudes de evaluación.'),
(2, 'Profesional Evaluador', 'Realiza evaluaciones y registra fecha y resultado.'),
(3, 'Jefatura / Contraparte', 'Consulta solicitudes e indicadores del proceso.'),
(4, 'Administrador Académico', 'Acceso completo para supervisión del MVP.');

INSERT INTO familias_cargo (id, nombre, descripcion) VALUES
(1, 'Operaciones Centros de Cultivo', 'Personal de faena en centros de mar y agua dulce.'),
(2, 'Planta de Procesos', 'Aseguramiento de calidad, fileteo y empaque.'),
(3, 'Mantenimiento y Salud de Peces', 'Biológicos, técnicos electromecánicos y patólogos.'),
(4, 'Administración y Logística', 'Despacho, frigorífico y cadena de frío.');

INSERT INTO usuarios (rol_id, nombre, correo, clave_hash) VALUES
(1, 'Camila Rojas', 'analista@aquachile.cl', '$2b$10$ficticioHashAnalistaAquaChile2026'),
(2, 'Andrés Muñoz', 'evaluador@aquachile.cl', '$2b$10$ficticioHashEvaluadorAquaChile2026'),
(3, 'Patricia Soto', 'jefatura@aquachile.cl', '$2b$10$ficticioHashJefaturaAquaChile2026'),
(4, 'Vicente Admin', 'admin@duoc.cl', '$2b$10$ficticioHashAdminDuocAquaChile2026');
