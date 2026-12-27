"""Build from the repository root. Never print credentials or rendered source."""
import os
from pathlib import Path
import re
import subprocess

output = Path("_site")
targets = {
    "FIREBASE_API_KEY": "javascript/firebase.js",
    "USDA_API_KEY": "javascript/foodsearch.js",
}
keys = {}
for name in targets:
    value = os.environ.get(name, "")
    if not re.fullmatch(r"[A-Za-z0-9_-]+", value) or "__" + name + "__" in value:
        raise SystemExit(f"Missing or invalid {name}")
    keys[name] = value

# Start clean so stale files cannot be published.
if output.exists():
    raise SystemExit("Build requires an empty workspace without _site")
files = subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0")
site = {}
for filename in files:
    path = Path(filename)
    if not filename or path.suffix.lower() not in {
        ".html", ".css", ".js", ".ico", ".png", ".jpeg", ".mp3"
    }:
        continue
    if path.parent != Path(".") and path.parts[0] not in {
        "Graphics", "sounds", "overlays", "javascript"
    }:
        continue
    if path.is_symlink():
        raise SystemExit("Unexpected symlink in site")
    site[filename] = path.read_bytes()

for name, filename in targets.items():
    marker = f'"__{name}__"'.encode()
    if site[filename].count(marker) != 1:
        raise SystemExit(f"Expected exactly one quoted placeholder for {name}")
    site[filename] = site[filename].replace(marker, f'"{keys[name]}"'.encode())

for filename, data in site.items():
    if re.search(rb"__[A-Z][A-Z0-9_]*__", data):
        raise SystemExit(f"Unresolved placeholder in {filename}")

for filename, data in site.items():
    destination = output / filename
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(data)
