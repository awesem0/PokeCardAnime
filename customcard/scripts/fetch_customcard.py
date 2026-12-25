#!/usr/bin/env python3
"""Download new CustomCard submissions from Google Drive.

Credentials
-----------
This script uses a Google Cloud service account with the Drive API enabled.

1. In Google Cloud Console, create a project (or reuse one) and enable the
   Google Drive API.
2. Create a service account and download its JSON key.
3. Share the Drive folder "CustomCard Orders" with the service account email
   as Editor. The folder ID is the long id in the Drive URL.
4. Install dependencies:
     pip install google-api-python-client google-auth pillow
5. Run:
     GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json \\
       python3 customcard/scripts/fetch_customcard.py FOLDER_ID

The script lists submission folders, skips "Retrieved", downloads front.png
and back.png into ./<order>_<id>/, checks that each PNG is exactly
1011x638 or 638x1011, then moves the Drive folder into Retrieved.
"""

from __future__ import annotations

import argparse
import io
import os
import sys
from pathlib import Path

ALLOWED_SIZES = {(1011, 638), (638, 1011)}
RETRIEVED_NAME = "Retrieved"


def die(message: str, code: int = 1) -> None:
    print(message, file=sys.stderr)
    raise SystemExit(code)


def drive_service():
    creds_path = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS")
    if not creds_path:
        die(
            "Set GOOGLE_APPLICATION_CREDENTIALS to a service-account JSON key. "
            "Share the CustomCard Orders folder with that service account as Editor."
        )
    try:
        from google.oauth2 import service_account
        from googleapiclient.discovery import build
    except ImportError:
        die("Install google-api-python-client and google-auth: pip install google-api-python-client google-auth pillow")
    credentials = service_account.Credentials.from_service_account_file(
        creds_path,
        scopes=["https://www.googleapis.com/auth/drive"],
    )
    return build("drive", "v3", credentials=credentials, cache_discovery=False)


def list_children(service, folder_id: str):
    items = []
    token = None
    while True:
        response = (
            service.files()
            .list(
                q=f"'{folder_id}' in parents and trashed = false",
                fields="nextPageToken, files(id, name, mimeType)",
                pageToken=token,
                pageSize=100,
            )
            .execute()
        )
        items.extend(response.get("files", []))
        token = response.get("nextPageToken")
        if not token:
            return items


def download_file(service, file_id: str) -> bytes:
    from googleapiclient.http import MediaIoBaseDownload

    request = service.files().get_media(fileId=file_id)
    buffer = io.BytesIO()
    downloader = MediaIoBaseDownload(buffer, request)
    done = False
    while not done:
        _, done = downloader.next_chunk()
    return buffer.getvalue()


def verify_png(data: bytes, label: str) -> tuple[int, int]:
    try:
        from PIL import Image
    except ImportError:
        die("Install Pillow: pip install pillow")
    image = Image.open(io.BytesIO(data))
    size = image.size
    if size not in ALLOWED_SIZES:
        die(f"{label} is {size[0]}x{size[1]}, expected 1011x638 or 638x1011")
    if image.format != "PNG":
        die(f"{label} is {image.format}, expected PNG")
    return size


def ensure_retrieved(service, root_id: str) -> str:
    for item in list_children(service, root_id):
        if item["name"] == RETRIEVED_NAME and item["mimeType"] == "application/vnd.google-apps.folder":
            return item["id"]
    created = (
        service.files()
        .create(
            body={
                "name": RETRIEVED_NAME,
                "mimeType": "application/vnd.google-apps.folder",
                "parents": [root_id],
            },
            fields="id",
        )
        .execute()
    )
    return created["id"]


def parse_folder_name(name: str) -> tuple[str, str]:
    parts = name.split("_")
    if len(parts) < 3:
        return name, name
    order = parts[0]
    ident = parts[-1]
    return order, ident


def fetch(folder_id: str, dest: Path) -> int:
    service = drive_service()
    retrieved_id = ensure_retrieved(service, folder_id)
    count = 0
    for item in list_children(service, folder_id):
        if item["mimeType"] != "application/vnd.google-apps.folder":
            continue
        if item["name"] == RETRIEVED_NAME:
            continue
        files = {child["name"]: child for child in list_children(service, item["id"])}
        if "front.png" not in files or "back.png" not in files:
            print(f"Skipping {item['name']}: missing front.png or back.png")
            continue
        order, ident = parse_folder_name(item["name"])
        out_dir = dest / f"{order}_{ident}"
        out_dir.mkdir(parents=True, exist_ok=True)
        for filename in ("front.png", "back.png"):
            data = download_file(service, files[filename]["id"])
            verify_png(data, f"{item['name']}/{filename}")
            (out_dir / filename).write_bytes(data)
        if "design.json" in files:
            (out_dir / "design.json").write_bytes(download_file(service, files["design.json"]["id"]))
        service.files().update(
            fileId=item["id"],
            addParents=retrieved_id,
            removeParents=folder_id,
            fields="id, parents",
        ).execute()
        print(f"Retrieved {item['name']} -> {out_dir}")
        count += 1
    print(f"Done. {count} submission(s) retrieved.")
    return count


def main() -> None:
    parser = argparse.ArgumentParser(description="Download new CustomCard submissions from Drive")
    parser.add_argument("folder_id", help="Drive folder ID of CustomCard Orders")
    parser.add_argument("--dest", default=".", help="Local destination directory")
    args = parser.parse_args()
    fetch(args.folder_id, Path(args.dest))


if __name__ == "__main__":
    main()
