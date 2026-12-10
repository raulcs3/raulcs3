"""Demo local de Solicitud a presupuesto. Solo biblioteca estándar de Python."""
from __future__ import annotations

import json
import os
import re
import threading
import uuid
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).parent
PUBLIC = ROOT / "public"
DATA = Path(os.environ.get("SOLICITUD_DATA_DIR", ROOT / "data"))
STORE = DATA / "requests.json"
LOCK = threading.Lock()
STATUSES = ["Nueva", "En revisión", "Presupuesto enviado", "Ganada", "Cerrada"]
SERVICES = ["Climatización", "Reforma", "Electricidad", "Fontanería", "Otro"]


def now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def seed():
    base = datetime.now(timezone.utc)
    examples = [
        ("Alex Ejemplo", "600 000 001", "Climatización", "Dos Hermanas", "Revisar equipo de climatización de ejemplo.", "Nueva", 0),
        ("Sam Muestra", "demo@example.invalid", "Reforma", "Montequinto", "Consulta ficticia sobre reforma de cocina.", "En revisión", 1),
        ("Cris Prueba", "600 000 003", "Electricidad", "Sevilla Este", "Valorar puntos de luz en vivienda de demostración.", "Presupuesto enviado", 3),
        ("Noa Demo", "demo2@example.invalid", "Fontanería", "Dos Hermanas", "Consulta de prueba sobre una grifería.", "Ganada", 5),
        ("Rai Ficticio", "600 000 005", "Otro", "Bellavista", "Solicitud inventada para probar los filtros.", "Cerrada", 8),
    ]
    rows = []
    for name, contact, service, area, description, status, days in examples:
        created = base.replace(hour=10, minute=0, second=0, microsecond=0).timestamp() - days * 86400
        stamp = datetime.fromtimestamp(created, timezone.utc).isoformat(timespec="seconds")
        rows.append({"id": uuid.uuid4().hex[:10], "name": name, "contact": contact, "service": service,
                     "area": area, "description": description, "status": status,
                     "createdAt": stamp, "updatedAt": stamp,
                     "history": [{"status": status, "at": stamp}], "notes": [], "followUp": ""})
    return rows


def load_rows():
    DATA.mkdir(parents=True, exist_ok=True)
    if not STORE.exists():
        rows = seed()
        save_rows(rows)
        return rows
    try:
        value = json.loads(STORE.read_text(encoding="utf-8"))
        if not isinstance(value, list):
            raise ValueError("El almacenamiento no contiene una lista")
        return value
    except (OSError, json.JSONDecodeError, ValueError) as exc:
        raise RuntimeError("No se pudo leer data/requests.json. Conserva una copia y revisa el archivo.") from exc


def save_rows(rows):
    DATA.mkdir(parents=True, exist_ok=True)
    temporary = STORE.with_suffix(".tmp")
    temporary.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    temporary.replace(STORE)


def validate_request(payload):
    if not isinstance(payload, dict):
        return "El formulario no tiene un formato válido."
    name = str(payload.get("name", "")).strip()
    contact = str(payload.get("contact", "")).strip()
    service = str(payload.get("service", "")).strip()
    area = str(payload.get("area", "")).strip()
    description = str(payload.get("description", "")).strip()
    if not 2 <= len(name) <= 100:
        return "Indica un nombre de entre 2 y 100 caracteres."
    if not contact or len(contact) > 160:
        return "Indica un teléfono o email válido (máximo 160 caracteres)."
    if "@" in contact and not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", contact):
        return "El email no parece válido."
    if not 7 <= len(re.sub(r"\D", "", contact)) <= 15 and "@" not in contact:
        return "El teléfono debe tener entre 7 y 15 dígitos."
    if service not in SERVICES:
        return "Selecciona un tipo de servicio válido."
    if not 2 <= len(area) <= 100:
        return "Indica un municipio o zona (máximo 100 caracteres)."
    if not 10 <= len(description) <= 2000:
        return "La descripción debe tener entre 10 y 2.000 caracteres."
    if payload.get("consent") is not True:
        return "Confirma que has leído el aviso de demostración."
    return None


class Handler(BaseHTTPRequestHandler):
    server_version = "SolicitudDemo/1.0"

    def log_message(self, fmt, *args):
        # No registrar IP, formulario ni datos de contacto.
        print("%s - %s" % (self.log_date_time_string(), fmt % args))

    def send_json(self, status, value):
        raw = json.dumps(value, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/requests":
            try:
                with LOCK:
                    return self.send_json(200, load_rows())
            except RuntimeError as exc:
                return self.send_json(500, {"error": str(exc)})
        if path == "/api/health":
            return self.send_json(200, {"ok": True, "mode": "local-demo"})
        rel = "index.html" if path == "/" else path.lstrip("/")
        target = (PUBLIC / rel).resolve()
        if not target.is_relative_to(PUBLIC.resolve()) or not target.is_file():
            self.send_error(404)
            return
        content_type = {".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml"}.get(target.suffix, "application/octet-stream")
        raw = target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data: https://images.pexels.com; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
        self.end_headers()
        self.wfile.write(raw)

    def do_POST(self):
        if urlparse(self.path).path != "/api/requests":
            return self.send_json(404, {"error": "Ruta no encontrada."})
        length = int(self.headers.get("Content-Length", "0"))
        if length > 12000:
            return self.send_json(413, {"error": "El formulario supera el tamaño permitido."})
        try:
            payload = json.loads(self.rfile.read(length))
        except (json.JSONDecodeError, UnicodeDecodeError):
            return self.send_json(400, {"error": "No se pudo leer el formulario."})
        error = validate_request(payload)
        if error:
            return self.send_json(400, {"error": error})
        stamp = now()
        row = {"id": uuid.uuid4().hex[:10], "name": payload["name"].strip(), "contact": payload["contact"].strip(),
               "service": payload["service"], "area": payload["area"].strip(), "description": payload["description"].strip(),
               "status": "Nueva", "createdAt": stamp, "updatedAt": stamp,
               "history": [{"status": "Nueva", "at": stamp}], "notes": [], "followUp": ""}
        try:
            with LOCK:
                rows = load_rows()
                rows.insert(0, row)
                save_rows(rows)
        except (OSError, RuntimeError) as exc:
            return self.send_json(500, {"error": f"No se pudo guardar la solicitud: {exc}"})
        return self.send_json(201, {"id": row["id"], "message": "Hemos recibido la solicitud de demostración."})

    def do_PATCH(self):
        match = re.fullmatch(r"/api/requests/([a-f0-9]+)/?", urlparse(self.path).path)
        if not match:
            return self.send_json(404, {"error": "Solicitud no encontrada."})
        length = int(self.headers.get("Content-Length", "0"))
        if length > 4000:
            return self.send_json(413, {"error": "La actualización supera el tamaño permitido."})
        try:
            payload = json.loads(self.rfile.read(length))
        except (json.JSONDecodeError, UnicodeDecodeError):
            return self.send_json(400, {"error": "Actualización no válida."})
        if not isinstance(payload, dict):
            return self.send_json(400, {"error": "Actualización no válida."})
        if "status" in payload and payload["status"] not in STATUSES:
            return self.send_json(400, {"error": "Estado no válido."})
        if "notes" in payload and (not isinstance(payload["notes"], list) or len(payload["notes"]) > 50 or any(not isinstance(n, dict) or len(str(n.get("text", ""))) > 1000 for n in payload["notes"])):
            return self.send_json(400, {"error": "Las notas no tienen un formato válido."})
        if "followUp" in payload and not isinstance(payload["followUp"], str):
            return self.send_json(400, {"error": "La fecha de seguimiento no es válida."})
        if "followUp" in payload and payload["followUp"]:
            try:
                datetime.strptime(payload["followUp"], "%Y-%m-%d")
            except ValueError:
                return self.send_json(400, {"error": "La fecha de seguimiento no es válida."})
        try:
            with LOCK:
                rows = load_rows()
                row = next((r for r in rows if r["id"] == match.group(1)), None)
                if not row:
                    return self.send_json(404, {"error": "Solicitud no encontrada."})
                if "status" in payload and payload["status"] != row["status"]:
                    row["status"] = payload["status"]
                    row.setdefault("history", []).append({"status": payload["status"], "at": now()})
                if "notes" in payload: row["notes"] = payload["notes"]
                if "followUp" in payload: row["followUp"] = payload["followUp"]
                row["updatedAt"] = now()
                save_rows(rows)
            return self.send_json(200, row)
        except (OSError, RuntimeError) as exc:
            return self.send_json(500, {"error": f"No se pudo guardar el cambio: {exc}"})


if __name__ == "__main__":
    host = os.environ.get("SOLICITUD_HOST", "127.0.0.1")
    port = int(os.environ.get("SOLICITUD_PORT", "8000"))
    print(f"Demo local en http://{host}:{port} (Ctrl+C para detener)")
    ThreadingHTTPServer((host, port), Handler).serve_forever()

