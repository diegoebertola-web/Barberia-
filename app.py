import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from datetime import datetime
from werkzeug.security import check_password_hash, generate_password_hash
from waitress import serve

app = Flask(__name__)
CORS(app)

# -------------------------
# CONEXIÓN A BASE DE DATOS
# -------------------------
# Poné acá la contraseña de tu MySQL (la que elegiste al instalarlo).
# Opcional: también se puede definir con la variable de entorno DB_PASSWORD.
DB_PASSWORD = os.environ.get("DB_PASSWORD", "")
CONFIG = {"host": "localhost", "user": "root", "password": DB_PASSWORD, "port": 3306}


def get_db():
    return mysql.connector.connect(database="barberia", **CONFIG)


# -------------------------
# CREAR BASE, TABLAS Y ADMIN (si no existen)
# -------------------------
def inicializar_db():
    conn = mysql.connector.connect(**CONFIG)
    cursor = conn.cursor()
    cursor.execute("CREATE DATABASE IF NOT EXISTS barberia")
    cursor.execute("USE barberia")
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS reservas (
            id INT AUTO_INCREMENT PRIMARY KEY,
            nombre VARCHAR(255),
            telefono VARCHAR(50),
            fecha DATE,
            hora VARCHAR(10),
            barbero VARCHAR(100),
            servicios TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS usuarios (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(100) UNIQUE,
            password_hash VARCHAR(255)
        )
    """)
    cursor.execute(
        "INSERT IGNORE INTO usuarios (username, password_hash) VALUES (%s, %s)",
        ("admin", generate_password_hash("admin123"))
    )
    conn.commit()
    cursor.close()
    conn.close()

# -------------------------
# CREAR RESERVA
# -------------------------
@app.post('/reserva')
def crear_reserva():
    data = request.json
    
    nombre = data.get('nombre')
    telefono = data.get('telefono')
    fecha = data.get('fecha')
    hora = data.get('hora')
    barbero = data.get('barbero')
    servicios = data.get('servicios')

    # VALIDACIÓN DOMINGO Y LUNES
    fecha_obj = datetime.strptime(fecha, "%Y-%m-%d")
    dia = fecha_obj.weekday()  # 0 lunes - 6 domingo

    if dia == 0 or dia == 6:
        return jsonify({
            "success": False,
            "message": "No se puede reservar domingo ni lunes"
        }), 400

    conn = get_db()
    cursor = conn.cursor()
    
    query = """
        INSERT INTO reservas (nombre, telefono, fecha, hora, barbero, servicios)
        VALUES (%s, %s, %s, %s, %s, %s)
    """
    
    cursor.execute(query, (nombre, telefono, fecha, hora, barbero, servicios))
    conn.commit()
    
    cursor.close()
    conn.close()
    
    return jsonify({'success': True, 'message': 'Reserva guardada exitosamente'})


# -------------------------
# LOGIN
# -------------------------
@app.post("/login")
def login():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    conn = get_db()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT * FROM usuarios WHERE username = %s", (username,))
    user = cursor.fetchone()

    cursor.close()
    conn.close()

    if user and check_password_hash(user["password_hash"], password):
        return jsonify({"success": True})
    else:
        return jsonify({"success": False}), 401


# -------------------------
# OBTENER RESERVAS
# -------------------------
@app.get("/reservas")
def obtener_reservas():
    conn = get_db()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT * FROM reservas")
    reservas = cursor.fetchall()

    cursor.close()
    conn.close()

    for r in reservas:
        r["fecha"] = str(r["fecha"])

    return jsonify(reservas)


# -------------------------
# ACTUALIZAR RESERVA
# -------------------------
@app.put("/reserva/<int:id>")
def actualizar_reserva(id):
    data = request.json

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute(
        "UPDATE reservas SET hora=%s WHERE id=%s",
        (data["hora"], id)
    )

    conn.commit()
    cursor.close()
    conn.close()

    return jsonify({"success": True})


# -------------------------
# BORRAR RESERVA
# -------------------------
@app.delete("/reserva/<int:id>")
def borrar_reserva(id):
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM reservas WHERE id=%s", (id,))
    conn.commit()

    cursor.close()
    conn.close()

    return jsonify({"success": True})


# -------------------------
# SERVIDOR WSGI (WAITRESS)
# -------------------------
if __name__ == "__main__":
    inicializar_db()
    print("Servidor en http://localhost:5000")
    serve(app, host="127.0.0.1", port=5000)
