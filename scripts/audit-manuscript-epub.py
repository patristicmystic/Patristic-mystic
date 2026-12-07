"""Compare the author's 36-section manuscript with the supplied EPUB without printing text."""
import argparse
import base64
import json
from pathlib import Path
import re
import unicodedata
from xml.etree import ElementTree
import zipfile

ROOT = Path(__file__).resolve().parents[1]
INTAKE = ROOT / "private-manuscript"
SPINE_TEXT = ["EPUB/text/title_page.xhtml"] + [
    f"EPUB/text/ch{number:03}.xhtml" for number in range(1, 17)
]


def tokens(text):
    return re.findall(r"\w+|[^\w\s]", unicodedata.normalize("NFC", text))


def audit(manuscript_path, epub_path):
    if manuscript_path.stat().st_size > 2_000_000 or epub_path.stat().st_size > 8_000_000:
        raise ValueError("Source file exceeds its audit limit")
    book = json.loads(manuscript_path.read_text(encoding="utf8"))
    tracks = book["tracks"]
    if book["format"] != "pm-audiobook-v1" or len(tracks) != 36:
        raise ValueError("Expected the complete manuscript")
    with zipfile.ZipFile(epub_path) as epub:
        entries = epub.infolist()
        if (len(entries) > 40 or len({entry.filename for entry in entries}) != len(entries)
                or any(entry.file_size > 3_500_000 for entry in entries)
                or sum(entry.file_size for entry in entries) > 9_000_000):
            raise ValueError("EPUB exceeds safe extraction limits")
        if epub.testzip() is not None or epub.read("mimetype").strip() != b"application/epub+zip":
            raise ValueError("Invalid EPUB archive")
        source = []
        for member in SPINE_TEXT:
            markup = epub.read(member).decode("utf8")
            if "<!ENTITY" in markup.upper():
                raise ValueError("Unexpected EPUB entity declaration")
            markup = re.sub(r"<(img|br|hr)\b([^>]*?)(?<!/)>", r"<\1\2 />", markup)
            body = ElementTree.fromstring(markup).find(".//{*}body")
            if body is None:
                raise ValueError("Missing EPUB body")
            source.extend(tokens(" ".join(body.itertext())))
        original_cover = epub.read("EPUB/media/epubcover.jpg")

    offset = 0
    mismatches = []
    for track in tracks:
        expected = tokens(track["text"])
        end = offset + len(expected)
        if not expected or expected != source[offset:end]:
            mismatches.append(track["id"])
        offset = end
    embedded_cover = base64.b64decode(book["cover"].split(",", 1)[1], validate=True)
    return {
        "sections": len(tracks),
        "chapters": sum(bool(re.fullmatch(r"chapter-\d+", track["id"])) for track in tracks),
        "text_sections_matched": len(tracks) - len(mismatches),
        "text_mismatches": mismatches,
        "complete_epub_body_coverage": offset == len(source),
        "embedded_cover_bytes_match": embedded_cover == original_cover,
        "scope": "Ordered body tokens after Unicode NFC, ignoring whitespace and formatting. "
                 "Cover file identity is checked separately.",
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manuscript", type=Path, default=INTAKE / "Patristic_Mystic_Complete_Book.json")
    parser.add_argument("--epub", type=Path, default=INTAKE / "3_EBOOK_Manuscript.epub")
    args = parser.parse_args()
    try:
        report = audit(args.manuscript, args.epub)
    except (OSError, ValueError, UnicodeError, IndexError, KeyError, TypeError,
            ElementTree.ParseError, RuntimeError, zipfile.BadZipFile):
        print("Manuscript comparison failed. Check both approved source files locally.")
        return 1
    print(json.dumps(report, indent=2))
    return int(bool(report["text_mismatches"]) or not report["complete_epub_body_coverage"])


if __name__ == "__main__":
    raise SystemExit(main())
