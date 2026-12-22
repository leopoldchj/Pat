"""Tiny stand-in for S3, so that pictures can be tried without any cloud account.

Files are kept in world/.demo-photos, which Git ignores. Local use only: there is no authentication.
"""

import json
from email.utils import formatdate
from hashlib import md5, sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = (Path(__file__).parent.parent / ".demo-photos").resolve()


class StorageHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def _file(self, path):
        # Named after a digest, so that no request can point outside the folder
        key = unquote(urlsplit(path).path).strip("/")
        return ROOT / sha256(key.encode()).hexdigest()

    def _reply(self, status, body=b"", content_type="application/xml"):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Last-Modified", formatdate(usegmt=True))
        self.send_header("ETag", f'"{md5(body, usedforsecurity=False).hexdigest()}"')
        self.end_headers()
        self.wfile.write(body)

    def _type_file(self, file):
        return file.with_name(file.name + ".type")

    def do_PUT(self):
        body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        file = self._file(self.path)
        content_type = self.headers.get("Content-Type", "application/octet-stream")
        source = self.headers.get("x-amz-copy-source")
        if source:
            source_file = self._file(source)
            if not source_file.is_file():
                self._missing()
                return
            body = source_file.read_bytes()
            content_type = json.loads(self._type_file(source_file).read_text())
        ROOT.mkdir(parents=True, exist_ok=True)
        file.write_bytes(body)
        self._type_file(file).write_text(json.dumps(content_type))
        self._reply(200, b"<CopyObjectResult><ETag>copied</ETag></CopyObjectResult>" if source else b"")

    def do_GET(self):
        file = self._file(self.path)
        if not file.is_file():
            self._missing()
            return
        self._reply(200, file.read_bytes(), json.loads(self._type_file(file).read_text()))

    def do_DELETE(self):
        file = self._file(self.path)
        file.unlink(missing_ok=True)
        self._type_file(file).unlink(missing_ok=True)
        self.send_response(204)
        self.end_headers()

    def _missing(self):
        self._reply(404, b"<Error><Code>NoSuchKey</Code></Error>")

    def log_message(self, *_):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 9100), StorageHandler).serve_forever()
