import sqlite3
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "gifflower.db"


def get_connection():
    """
    Crea una conexión nueva a SQLite.
    row_factory permite obtener columnas por nombre:
    fila["nombre"] en vez de fila[0].
    """
    conexion = sqlite3.connect(DB_PATH)
    conexion.row_factory = sqlite3.Row

    # Muy importante para las relaciones entre tablas.
    conexion.execute("PRAGMA foreign_keys = ON")

    return conexion


def crear_base_datos():

    conexion = get_connection()
    cursor = conexion.cursor()

    # ==========================================
    # CATÁLOGO DE FLORES
    # ==========================================

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS flores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL UNIQUE,
            precio_paquete REAL NOT NULL,
            activo INTEGER NOT NULL DEFAULT 1
        )
    """)

    # ==========================================
    # UNA VENTA GENERAL / JORNADA
    # ==========================================

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS ventas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fecha TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            subtotal REAL NOT NULL,
            flete REAL NOT NULL DEFAULT 0,
            gastos REAL NOT NULL DEFAULT 0,
            ganancia_real REAL NOT NULL
        )
    """)

    # ==========================================
    # CLIENTES PERTENECIENTES A UNA VENTA
    # ==========================================

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS clientes_venta (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            venta_id INTEGER NOT NULL,
            nombre TEXT NOT NULL,
            total REAL NOT NULL,

            FOREIGN KEY (venta_id)
            REFERENCES ventas(id)
            ON DELETE CASCADE
        )
    """)

    # ==========================================
    # FLORES DE CADA CLIENTE
    # ==========================================

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS detalles_venta (
            id INTEGER PRIMARY KEY AUTOINCREMENT,

            cliente_venta_id INTEGER NOT NULL,

            flor_id INTEGER,
            nombre_flor TEXT NOT NULL,

            cantidad_paquetes REAL NOT NULL,
            precio_paquete REAL NOT NULL,
            importe REAL NOT NULL,

            FOREIGN KEY (cliente_venta_id)
            REFERENCES clientes_venta(id)
            ON DELETE CASCADE,

            FOREIGN KEY (flor_id)
            REFERENCES flores(id)
        )
    """)

    conexion.commit()

    # ==========================================
    # FLORES DE PRUEBA
    #
    # Después Alvin podrá administrarlas desde
    # una pantalla de catálogo.
    # ==========================================

    cantidad = cursor.execute(
        "SELECT COUNT(*) AS total FROM flores"
    ).fetchone()["total"]

    if cantidad == 0:

        flores_iniciales = [
            ("Rosa Freedom", 150),
            ("Rosa Blanca", 150),
            ("Girasol", 200),
            ("Gerbera", 180),
            ("Limonium", 120),
            ("Lirio", 220),
            ("Clavel", 130),
            ("Hortensia", 250),
        ]

        cursor.executemany("""
            INSERT INTO flores (
                nombre,
                precio_paquete
            )
            VALUES (?, ?)
        """, flores_iniciales)

        conexion.commit()

    conexion.close()