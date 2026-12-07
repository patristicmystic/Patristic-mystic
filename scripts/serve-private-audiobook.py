#!/usr/bin/env python3
"""Serve only the existing complete audiobook for an authenticated private preview.
Never expose a directory, regenerate audio, or modify the archive.
"""
import hmac
import os
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import re
import shutil
import zipfile

ROOT = Path(__file__).resolve().parents[1] / "private-book-audio"
PORT = 8767
MAX = 800 * 1024 * 1024
TOKEN = os.environ.get("GITHUB_TOKEN", "")

def find_archive(root):
    for path in sorted(root.rglob("*.zip"), key=lambda p: p.stat().st_size, reverse=True):
        if path.is_symlink() or not path.is_file() or not 22 <= path.stat().st_size <= MAX:
            continue
        try:
            with zipfile.ZipFile(path) as z:
                entries = z.infolist()
                names = [i.filename for i in entries]
                if (len(names) != 35 or len(set(names)) != 35
                        or not all(re.fullmatch(r"[a-z0-9-]+\.mp3", n) for n in names)
                        or not all(1024 < i.file_size <= 256 * 1024 * 1024 for i in entries)
                        or sum(i.file_size for i in entries) > MAX
                        or not all("chapter-%d.mp3" % i in names for i in range(1, 20))):
                    continue
                if z.testzip() is None:
                    return path
        except (OSError, zipfile.BadZipFile, RuntimeError):
            continue
    raise SystemExit("No intact complete 35-recording ZIP found. Original files were not changed.")

def main():
    if not TOKEN or not os.environ.get("CODESPACE_NAME"):
        raise SystemExit("Run inside your existing authenticated GitHub Codespace.")
    archive = find_archive(ROOT)
    size = archive.stat().st_size

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass
        def do_GET(self):
            if self.path != "/pm-audiobook.zip" or not hmac.compare_digest(
                    self.headers.get("X-PM-Transfer", "").encode(), TOKEN.encode()):
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header("Content-Type", "application/zip")
            self.send_header("Content-Length", str(size))
            self.send_header("Cache-Control", "private, no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.end_headers()
            try:
                with archive.open("rb") as source:
                    shutil.copyfileobj(source, self.wfile, length=256 * 1024)
            except (BrokenPipeError, ConnectionResetError):
                pass

    with ThreadingHTTPServer(("127.0.0.1", PORT), Handler) as server:
        print(f"Verified 35 recordings, {size / 1048576:.1f} MiB. Private transfer on port {PORT}.", flush=True)
        print("Keep the forwarded port PRIVATE. Stop with Ctrl+C after importing.", flush=True)
        server.serve_forever()

if __name__ == "__main__":
    main()
