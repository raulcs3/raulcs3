import json
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from unittest.mock import patch

import app


class DemoTests(unittest.TestCase):
    def test_server_validation_requires_contact_and_consent(self):
        data = {"name":"Demo Persona", "contact":"", "service":"Reforma", "area":"Dos Hermanas", "description":"Consulta ficticia para prueba", "consent":True}
        self.assertIn("teléfono o email", app.validate_request(data))
        data["contact"] = "demo@example.invalid"
        data["consent"] = False
        self.assertIn("aviso", app.validate_request(data))
        data["consent"] = True
        self.assertIsNone(app.validate_request(data))

    def test_api_creates_request_and_rejects_bad_payload(self):
        with tempfile.TemporaryDirectory() as directory:
            data_dir = Path(directory)
            with patch.object(app, "DATA", data_dir), patch.object(app, "STORE", data_dir / "requests.json"):
                server = ThreadingHTTPServer(("127.0.0.1", 0), app.Handler)
                thread = threading.Thread(target=server.serve_forever, daemon=True)
                thread.start()
                base = f"http://127.0.0.1:{server.server_port}"
                try:
                    with urlopen(base + "/") as response:
                        home = response.read().decode("utf-8")
                        self.assertEqual(response.status, 200)
                        self.assertIn("Soluciones digitales", home)
                        self.assertIn("href=\"demo.html\"", home)
                    with urlopen(base + "/demo.html") as response:
                        old_demo = response.read().decode("utf-8")
                        self.assertEqual(response.status, 200)
                        self.assertIn("id=\"request-form\"", old_demo)
                        self.assertIn("href=\"demo.css\"", old_demo)
                    with urlopen(base + "/climacontrol/index.html") as response:
                        climate_home = response.read().decode("utf-8")
                        self.assertEqual(response.status, 200)
                        self.assertIn('src="app.js"', climate_home)
                    for asset in ("/styles.css", "/site.js", "/demo.css", "/demo.js", "/images/demo-01-lista.svg", "/climacontrol/app.css", "/climacontrol/app.js"):
                        with urlopen(base + asset) as response:
                            self.assertEqual(response.status, 200, asset)
                            if asset.endswith(".svg"):
                                self.assertIn("image/svg+xml", response.headers.get("Content-Type", ""))
                    payload = {"name":"Persona de Prueba", "contact":"demo@example.invalid", "service":"Reforma", "area":"Dos Hermanas", "description":"Solicitud ficticia de prueba", "consent":True}
                    req = Request(base + "/api/requests", data=json.dumps(payload).encode(), headers={"Content-Type":"application/json"}, method="POST")
                    with urlopen(req) as response:
                        self.assertEqual(response.status, 201)
                    rows = json.loads((data_dir / "requests.json").read_text(encoding="utf-8"))
                    self.assertEqual(rows[0]["name"], "Persona de Prueba")
                    self.assertEqual(rows[0]["status"], "Nueva")
                    payload["service"] = "No existe"
                    req = Request(base + "/api/requests", data=json.dumps(payload).encode(), headers={"Content-Type":"application/json"}, method="POST")
                    with self.assertRaises(HTTPError) as error:
                        urlopen(req)
                    self.assertEqual(error.exception.code, 400)
                    error.exception.close()
                    row_id = rows[0]["id"]
                    patch_req = Request(base + f"/api/requests/{row_id}", data=json.dumps({"status":"En revisión", "followUp":"2026-12-15"}).encode(), headers={"Content-Type":"application/json"}, method="PATCH")
                    with urlopen(patch_req) as response:
                        updated = json.loads(response.read())
                    self.assertEqual(updated["status"], "En revisión")
                    self.assertEqual(len(updated["history"]), 2)
                    bad_date = Request(base + f"/api/requests/{row_id}", data=json.dumps({"followUp":"2026-99-99"}).encode(), headers={"Content-Type":"application/json"}, method="PATCH")
                    with self.assertRaises(HTTPError) as error:
                        urlopen(bad_date)
                    self.assertEqual(error.exception.code, 400)
                    error.exception.close()
                finally:
                    server.shutdown()
                    server.server_close()
                    thread.join(timeout=2)


if __name__ == "__main__":
    unittest.main()

