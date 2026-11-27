-- =====================================================
-- REUSE CAMPUS
-- Base de datos para intercambio y donación de objetos
-- =====================================================

CREATE DATABASE IF NOT EXISTS reuse_campus
CHARACTER SET utf8mb4
COLLATE utf8mb4_0900_ai_ci;

USE reuse_campus;

-- =====================================================
-- TABLA: usuarios
-- =====================================================

CREATE TABLE IF NOT EXISTS usuarios (
    id INT NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    password VARCHAR(255) NOT NULL,
    rol ENUM('Usuario', 'Administrador') NOT NULL DEFAULT 'Usuario',
    estado ENUM('ACTIVO', 'INACTIVO') NOT NULL DEFAULT 'ACTIVO',
    fechaCreacion TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY correo (correo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================
-- TABLA: publicaciones
-- =====================================================

CREATE TABLE IF NOT EXISTS publicaciones (
    id INT NOT NULL AUTO_INCREMENT,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    categoria VARCHAR(100) NOT NULL,
    modalidad ENUM('DONACIÓN', 'INTERCAMBIO') NOT NULL,
    estado ENUM('DISPONIBLE', 'RESERVADA', 'ENTREGADA', 'CANCELADA')
        NOT NULL DEFAULT 'DISPONIBLE',
    fechaPublicacion TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    usuarioId INT NOT NULL,
    PRIMARY KEY (id),
    KEY fk_publicacion_usuario (usuarioId),
    CONSTRAINT fk_publicacion_usuario
        FOREIGN KEY (usuarioId) REFERENCES usuarios (id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================
-- TABLA: solicitudes
-- =====================================================

CREATE TABLE IF NOT EXISTS solicitudes (
    id INT NOT NULL AUTO_INCREMENT,
    publicacionId INT NOT NULL,
    solicitanteId INT NOT NULL,
    mensaje TEXT,
    fechaSolicitud TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('PENDIENTE', 'ACEPTADA', 'RECHAZADA', 'CANCELADA')
        NOT NULL DEFAULT 'PENDIENTE',
    PRIMARY KEY (id),
    KEY fk_solicitud_publicacion (publicacionId),
    KEY fk_solicitud_usuario (solicitanteId),
    CONSTRAINT fk_solicitud_publicacion
        FOREIGN KEY (publicacionId) REFERENCES publicaciones (id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_solicitud_usuario
        FOREIGN KEY (solicitanteId) REFERENCES usuarios (id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================
-- TABLA: entregas
-- =====================================================

CREATE TABLE IF NOT EXISTS entregas (
    id INT NOT NULL AUTO_INCREMENT,
    publicacionId INT NOT NULL,
    solicitudId INT NOT NULL,
    propietarioId INT NOT NULL,
    receptorId INT NOT NULL,
    fechaAcuerdo TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    fechaEntrega DATETIME DEFAULT NULL,
    estado ENUM('PENDIENTE', 'COMPLETADA') NOT NULL DEFAULT 'PENDIENTE',
    PRIMARY KEY (id),
    UNIQUE KEY uq_entrega_solicitud (solicitudId),
    UNIQUE KEY uq_entrega_publicacion (publicacionId),
    KEY fk_entrega_propietario (propietarioId),
    KEY fk_entrega_receptor (receptorId),
    CONSTRAINT fk_entrega_propietario
        FOREIGN KEY (propietarioId) REFERENCES usuarios (id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_entrega_receptor
        FOREIGN KEY (receptorId) REFERENCES usuarios (id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_entrega_publicacion
        FOREIGN KEY (publicacionId) REFERENCES publicaciones (id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_entrega_solicitud
        FOREIGN KEY (solicitudId) REFERENCES solicitudes (id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================
