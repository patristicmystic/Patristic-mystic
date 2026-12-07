#!/usr/bin/env python3
"""Serve only the existing complete audiobook for an authenticated private preview.
Never expose a directory, regenerate audio, or modify the archive.
"""
import hmac
import os
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import re
import secrets
import time
import zipfile

ROOT = Path(__file__).resolve().parents[1] / "private-book-audio"
PORT = 8767
MAX = 800 * 1024 * 1024
TTL_SECONDS = 60 * 60

def find_archive(root):
    for path in sorted(root.rglob("*.zip"), key=lambda p: p.stat().st_size, reverse=True):
        if path.is_symlink() or not path.is_file() or root.resolve() not in path.resolve().parents or not 22 <= path.stat().st_size <= MAX:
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
    name = os.environ.get("CODESPACE_NAME", "")
    if not re.fullmatch(r"[a-z0-9-]+", name):
        raise SystemExit("Run inside your existing authenticated GitHub Codespace.")
    archive = find_archive(ROOT)
    original = archive.stat()
    size = original.st_size
    route = "/transfer/" + secrets.token_urlsafe(32) + "/Patristic-Mystic-Audiobook.zip"
    expires = time.monotonic() + TTL_SECONDS

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_):
            pass

        def do_HEAD(self):
            self.send_archive(False)

        def do_GET(self):
            self.send_archive(True)

        def send_archive(self, body):
            if time.monotonic() >= expires or not hmac.compare_digest(
                    self.path.encode(), route.encode()):
                self.send_error(404)
                return
            try:
                current = archive.stat()
                if archive.is_symlink() or (current.st_ino, current.st_size, current.st_mtime_ns) != (
                        original.st_ino, size, original.st_mtime_ns):
                    self.send_error(409, "Archive changed")
                    return
                with archive.open("rb") as source:
                    start, end, status = 0, size - 1, 200
                    requested = self.headers.get("Range")
                    if requested:
                        match = re.fullmatch(r"bytes=(\d{0,20})-(\d{0,20})", requested)
                        if match and (match[1] or match[2]):
                            if match[1]:
                                start = int(match[1])
                                end = min(int(match[2]), size - 1) if match[2] else size - 1
                            else:
                                start = max(0, size - int(match[2]))
                            status = 206
                        if status != 206 or not 0 <= start <= end < size:
                            self.send_response(416)
                            self.send_header("Content-Range", f"bytes */{size}")
                            self.send_header("Content-Length", "0")
                            self.end_headers()
                            return
                    remaining = end - start + 1
                    self.send_response(status)
                    self.send_header("Content-Type", "application/zip")
                    self.send_header("Content-Disposition", 'attachment; filename="Patristic-Mystic-Audiobook.zip"')
                    self.send_header("Content-Length", str(remaining))
                    self.send_header("Accept-Ranges", "bytes")
                    if status == 206:
                        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
                    self.send_header("Cache-Control", "private, no-store")
                    self.send_header("Referrer-Policy", "no-referrer")
                    self.send_header("X-Content-Type-Options", "nosniff")
                    self.end_headers()
                    if body:
                        source.seek(start)
                        while remaining:
                            chunk = source.read(min(256 * 1024, remaining))
                            if not chunk:
                                break
                            self.wfile.write(chunk)
                            remaining -= len(chunk)
            except (BrokenPipeError, ConnectionResetError):
                pass

    with ThreadingHTTPServer(("127.0.0.1", PORT), Handler) as server:
        print(f"Verified 35 recordings, {size / 1048576:.1f} MiB.", flush=True)
        print("Verify port 8767 is PRIVATE before opening the link in your signed-in Safari browser.", flush=True)
        print("Temporary audiobook-only link (keep private; expires in 60 minutes):", flush=True)
        print(f"https://{name}-{PORT}.app.github.dev{route}", flush=True)
        print("Stop with Ctrl+C after downloading. Never share this link or a screenshot of it.", flush=True)
        server.timeout = 1
        while time.monotonic() < expires:
            server.handle_request()

if __name__ == "__main__":
    main()
