#!/usr/bin/env python3
"""Validate the static publication catalog before committing changes."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from urllib.parse import urlsplit


CATEGORIES = {
    "journal",
    "preprint",
    "book_chapter",
    "conference",
    "thesis_report",
}
DEFAULT_DATA_FILE = Path(__file__).resolve().parents[1] / "data" / "publications.json"


def validate_publications(data: object) -> list[str]:
    if not isinstance(data, list) or not data:
        return ["the JSON root must be a non-empty array of publication records"]

    errors: list[str] = []
    seen_ids: set[str] = set()

    for index, record in enumerate(data, start=1):
        location = f"record {index}"
        if not isinstance(record, dict):
            errors.append(f"{location}: expected an object")
            continue

        record_id = record.get("id")
        if isinstance(record_id, str) and record_id.strip():
            location += f" ({record_id})"
            if record_id in seen_ids:
                errors.append(f"{location}: duplicate id")
            seen_ids.add(record_id)

        year = record.get("year")
        if type(year) is not int or not 1 <= year <= 9999:
            errors.append(f"{location}: year must be an integer from 1 to 9999")

        category = record.get("category")
        if not isinstance(category, str) or category not in CATEGORIES:
            errors.append(
                f"{location}: category must be one of {', '.join(sorted(CATEGORIES))}"
            )

        for field in ("title", "authors"):
            value = record.get(field)
            if not isinstance(value, str) or not value.strip():
                errors.append(f"{location}: {field} must be a non-empty string")

        links = record.get("links", [])
        if not isinstance(links, list):
            errors.append(f"{location}: links must be an array")
            continue

        for link_index, link in enumerate(links, start=1):
            link_location = f"{location}, link {link_index}"
            if not isinstance(link, dict):
                errors.append(f"{link_location}: expected an object")
                continue

            label = link.get("label")
            if not isinstance(label, str) or not label.strip():
                errors.append(f"{link_location}: label must be a non-empty string")

            url = link.get("url")
            if not isinstance(url, str) or not url.strip() or any(char.isspace() for char in url):
                errors.append(f"{link_location}: url must be a valid HTTP(S) URL")
                continue

            try:
                parsed_url = urlsplit(url)
                valid_url = (
                    parsed_url.scheme in {"http", "https"}
                    and bool(parsed_url.hostname)
                )
                parsed_url.port
            except ValueError:
                valid_url = False

            if not valid_url:
                errors.append(f"{link_location}: url must be a valid HTTP(S) URL")

    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "data_file",
        nargs="?",
        type=Path,
        default=DEFAULT_DATA_FILE,
        help="publication JSON file (defaults to data/publications.json)",
    )
    args = parser.parse_args()

    try:
        data = json.loads(args.data_file.read_text(encoding="utf-8"))
    except OSError as error:
        print(f"Error reading {args.data_file}: {error}", file=sys.stderr)
        return 2
    except json.JSONDecodeError as error:
        print(
            f"Invalid JSON in {args.data_file} at line {error.lineno}, "
            f"column {error.colno}: {error.msg}",
            file=sys.stderr,
        )
        return 2

    errors = validate_publications(data)
    if errors:
        for error in errors:
            print(f"ERROR: {error}", file=sys.stderr)
        return 1

    print(f"Validated {len(data)} publication records in {args.data_file}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
