"""Read-only prepared archive vs manuscript inventory. No human review implied."""
import json
from pathlib import Path
import re
import zipfile

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "private-book-audio"

def compare(book, names):
    ids = [row["id"] for row in book["tracks"]]
    core = set(book["narrationTrackIds"])
    if len(ids) != 36 or len(set(ids)) != 36 or len(core) != 29 or not core <= set(ids):
        raise ValueError("Complete manuscript required")
    if len(names) != len(set(names)) or not all(re.fullmatch(r"[a-z0-9-]+\.mp3", n) for n in names):
        raise ValueError("Unexpected ZIP entries")
    recorded = {n[:-4] for n in names}
    return {"manuscript_sections": len(ids), "core_sections": len(core),
            "recorded_sections": len(recorded),
            "recorded_in_manuscript_order": [i for i in ids if i in recorded],
            "missing_core": sorted(core - recorded),
            "unrecorded_sections": [i for i in ids if i not in recorded],
            "unknown_recording_ids": sorted(recorded - set(ids))}

def main():
    book = json.loads((ROOT / "src/data/generated/book.json").read_text())
    reports = []
    for archive in AUDIO.rglob("*.zip"):
        if archive.is_symlink() or not archive.is_file() or AUDIO.resolve() not in archive.resolve().parents:
            continue
        try:
            with zipfile.ZipFile(archive) as z:
                if len(z.infolist()) != 35:
                    continue
                report = compare(book, z.namelist())
                report["archive_crc_ok"] = z.testzip() is None
                report["size_mib"] = round(archive.stat().st_size / 1048576, 1)
                reports.append(report)
        except (ValueError, OSError, zipfile.BadZipFile):
            continue
    print(json.dumps({"archives": reports,
        "scope": "Inventory and ZIP integrity only. Original 46-file mapping, narration content, and distribution rights still require review."}, indent=2))
    if not reports or not all(r["archive_crc_ok"] and not r["missing_core"] and not r["unknown_recording_ids"] for r in reports):
        raise SystemExit(1)

if __name__ == "__main__":
    main()
