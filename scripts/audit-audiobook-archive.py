"""Read-only comparison of private audiobook archives, installed files and manuscript."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
AUDIO = ROOT / "private-book-audio"
SOURCE = ROOT / "Patristic_Mystic_Complete_Book.json"
GENERATED = ROOT / "src/data/generated/book.json"
TRACK = re.compile(r"[a-z0-9-]+\.mp3")


def read_manuscript(explicit):
    paths = [explicit] if explicit else [SOURCE, ROOT / "private-manuscript" / SOURCE.name, GENERATED]
    for path in paths:
        if not path.is_file():
            continue
        book = json.loads(path.read_text())
        if book is None and not explicit and path == GENERATED:
            continue
        ids = [row["id"] for row in book["tracks"]]
        core = set(book["narrationTrackIds"])
        if (
            book.get("format") != "pm-audiobook-v1"
            or len(ids) != 36 or len(set(ids)) != 36
            or not all(TRACK.fullmatch(i + ".mp3") for i in ids)
            or not all(row["text"].strip() for row in book["tracks"])
            or len(book["narrationTrackIds"]) != 29 or len(core) != 29
            or not core <= set(ids)
        ):
            raise ValueError("Incomplete manuscript")
        return ids, core
    return None


def compare(manuscript, prepared):
    ids, core = manuscript
    recorded = {name[:-4] for name in prepared}
    return {
        "manuscript_sections": len(ids),
        "core_sections": len(core),
        "recorded_in_manuscript_order": [i for i in ids if i in recorded],
        "missing_core": sorted(core - recorded),
        "unrecorded_sections": [i for i in ids if i not in recorded],
        "unknown_recording_ids": sorted(recorded - set(ids)),
    }


def recording_hashes(path, expected, validate_name):
    with zipfile.ZipFile(path) as archive:
        entries = archive.infolist()
        names = {entry.filename for entry in entries}
        if len(entries) != expected or len(names) != expected or not all(map(validate_name, names)):
            raise ValueError("Unexpected ZIP inventory")
        hashes = {}
        for entry in entries:
            # Reading through EOF also verifies the ZIP CRC.
            with archive.open(entry) as recording:
                hashes[entry.filename] = hashlib.file_digest(recording, "sha256").hexdigest()
        return hashes


def reconcile(prepared, original):
    originals_by_hash = {}
    for name, digest in original.items():
        originals_by_hash.setdefault(digest, []).append(name)
    exact = {
        name: sorted(originals_by_hash[digest])
        for name, digest in sorted(prepared.items()) if digest in originals_by_hash
    }
    matched = {name for names in exact.values() for name in names}
    return {
        "exact_file_matches": exact,
        "prepared_without_byte_match": sorted(prepared.keys() - exact.keys()),
        "unmatched_originals": sorted(original.keys() - matched),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manuscript", type=Path)
    parser.add_argument("--prepared", type=Path, default=AUDIO / "00-Download/Patristic_Mystic_Audiobook.zip")
    parser.add_argument("--original", type=Path, default=AUDIO / "incoming/audiobook.zip")
    parser.add_argument("--inventory-only", action="store_true",
                        help="Allow a partial audit without a manuscript")
    args = parser.parse_args()
    manuscript_error = None
    try:
        manuscript = read_manuscript(args.manuscript)
    except (ValueError, TypeError, AttributeError, KeyError, OSError):
        manuscript = None
        manuscript_error = "Manuscript is unreadable or incomplete."
    manuscript_invalid = manuscript_error is not None
    if manuscript is None and not manuscript_invalid:
        manuscript_error = "Manuscript missing. Restore the private JSON or pass --manuscript."

    try:
        prepared = recording_hashes(args.prepared, 35, TRACK.fullmatch)
    except (ValueError, OSError, RuntimeError, zipfile.BadZipFile):
        print("Prepared archive missing, unreadable, corrupt or invalid. Expected 35 unique MP3s.", file=sys.stderr)
        return 1
    report = {
        "prepared_recordings": len(prepared),
        "prepared_archive_crc_ok": True,
        "manuscript_status": manuscript_error or "Available",
        "manuscript_comparison": compare(manuscript, prepared) if manuscript else None,
        "scope": "Inventory and file identity only. Spoken text and distribution rights require review.",
    }
    if args.original.exists():
        try:
            original = recording_hashes(
                args.original, 46,
                lambda name: "/" not in name and "\\" not in name and name.lower().endswith(".mp3"),
            )
            report["original_recordings"] = len(original)
            report["original_archive_crc_ok"] = True
            report["reconciliation"] = reconcile(prepared, original)
        except (ValueError, OSError, RuntimeError, zipfile.BadZipFile):
            report["original_archive_crc_ok"] = False
    else:
        report["original_archive_status"] = "Unavailable"

    installed = {}
    for name, digest in sorted(prepared.items()):
        path = AUDIO / name
        try:
            if path.is_symlink() or not path.is_file():
                installed[name] = "missing"
            else:
                with path.open("rb") as recording:
                    installed[name] = "exact" if hashlib.file_digest(recording, "sha256").hexdigest() == digest else "different"
        except OSError:
            installed[name] = "unreadable"
    report["installed_exact_matches"] = sum(value == "exact" for value in installed.values())
    report["installed_discrepancies"] = {name: value for name, value in installed.items() if value != "exact"}
    print(json.dumps(report, indent=2))
    comparison = report["manuscript_comparison"]
    return int(
        report.get("original_archive_crc_ok") is False
        or manuscript_invalid
        or (comparison is None and (not args.inventory_only or args.manuscript is not None))
        or bool(comparison and (comparison["missing_core"] or comparison["unknown_recording_ids"]))
    )


if __name__ == "__main__":
    sys.exit(main())
