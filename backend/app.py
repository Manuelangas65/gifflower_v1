from pathlib import Path
from typing import List

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from database import crear_base_datos, get_connection


# ==========================================
# RUTAS DEL PROYECTO
# ==========================================

BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent
FRONTEND_DIR = PROJECT_DIR / "frontend"


app = FastAPI(
    title="GIFFLOWER API",
    version="0.1.0"
)


# ==========================================
# MODELOS DE DATOS
# ==========================================

class DetalleVenta(BaseModel):
    flor_id: int | None = None
    nombre_flor: str

    cantidad_paquetes: float = Field(gt=0)
    precio_paquete: float = Field(ge=0)
    importe: float = Field(ge=0)


class ClienteVenta(BaseModel):
    nombre: str
    total: float = Field(ge=0)
    flores: List[DetalleVenta]


class VentaCreate(BaseModel):
    clientes: List[ClienteVenta]

    subtotal: float = Field(ge=0)
    flete: float = Field(ge=0)
    gastos: float = Field(ge=0)
    ganancia_real: float


# ==========================================
# INICIAR BASE DE DATOS
# ==========================================

@app.on_event("startup")
def startup():
    crear_base_datos()


# ==========================================
# ARCHIVOS ESTÁTICOS
# ==========================================

app.mount(
    "/css",
    StaticFiles(directory=FRONTEND_DIR / "css"),
    name="css"
)

app.mount(
    "/js",
    StaticFiles(directory=FRONTEND_DIR / "js"),
    name="js"
)


# ==========================================
# PÁGINA PRINCIPAL
# ==========================================

@app.get("/")
def inicio():

    return FileResponse(
        FRONTEND_DIR / "index.html"
    )


# ==========================================
# BUSCAR FLORES
# ==========================================

@app.get("/api/flores")
def obtener_flores(
    buscar: str = Query(default="")
):

    conexion = get_connection()

    if buscar.strip():

        flores = conexion.execute("""
            SELECT
                id,
                nombre,
                precio_paquete
            FROM flores
            WHERE
                activo = 1
                AND nombre LIKE ?
            ORDER BY nombre
            LIMIT 15
        """, (f"%{buscar.strip()}%",)).fetchall()

    else:

        flores = conexion.execute("""
            SELECT
                id,
                nombre,
                precio_paquete
            FROM flores
            WHERE activo = 1
            ORDER BY nombre
            LIMIT 15
        """).fetchall()

    conexion.close()

    return [dict(flor) for flor in flores]


# ==========================================
# GUARDAR VENTA
# ==========================================

@app.post("/api/ventas")
def guardar_venta(venta: VentaCreate):

    if not venta.clientes:
        raise HTTPException(
            status_code=400,
            detail="La venta debe contener al menos un cliente."
        )

    conexion = get_connection()
    cursor = conexion.cursor()

    try:

        # ----------------------------------
        # GUARDAMOS LA VENTA GENERAL
        # ----------------------------------

        cursor.execute("""
            INSERT INTO ventas (
                subtotal,
                flete,
                gastos,
                ganancia_real
            )
            VALUES (?, ?, ?, ?)
        """, (
            venta.subtotal,
            venta.flete,
            venta.gastos,
            venta.ganancia_real
        ))

        venta_id = cursor.lastrowid

        # ----------------------------------
        # CLIENTES
        # ----------------------------------

        for cliente in venta.clientes:

            cursor.execute("""
                INSERT INTO clientes_venta (
                    venta_id,
                    nombre,
                    total
                )
                VALUES (?, ?, ?)
            """, (
                venta_id,
                cliente.nombre,
                cliente.total
            ))

            cliente_venta_id = cursor.lastrowid

            # ------------------------------
            # FLORES DEL CLIENTE
            # ------------------------------

            for flor in cliente.flores:

                cursor.execute("""
                    INSERT INTO detalles_venta (
                        cliente_venta_id,
                        flor_id,
                        nombre_flor,
                        cantidad_paquetes,
                        precio_paquete,
                        importe
                    )
                    VALUES (?, ?, ?, ?, ?, ?)
                """, (
                    cliente_venta_id,
                    flor.flor_id,
                    flor.nombre_flor,
                    flor.cantidad_paquetes,
                    flor.precio_paquete,
                    flor.importe
                ))

        conexion.commit()

        return {
            "mensaje": "Venta guardada correctamente",
            "venta_id": venta_id
        }

    except Exception as error:

        conexion.rollback()

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:

        conexion.close()


# ==========================================
# HISTORIAL BÁSICO
#
# Todavía no hacemos la interfaz,
# pero el endpoint ya queda preparado.
# ==========================================

@app.get("/api/ventas")
def obtener_historial():

    conexion = get_connection()

    ventas = conexion.execute("""
        SELECT
            id,
            fecha,
            subtotal,
            flete,
            gastos,
            ganancia_real
        FROM ventas
        ORDER BY id DESC
    """).fetchall()

    conexion.close()

    return [dict(venta) for venta in ventas]