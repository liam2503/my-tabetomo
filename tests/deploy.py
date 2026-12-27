"""Test a disposable copy with fake credentials. Run from the repository root."""
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

root = Path.cwd()
files = subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0")
with tempfile.TemporaryDirectory() as tmp:
    work = Path(tmp)
    for filename in files:
        if filename and Path(filename).is_file():
            (work / filename).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(filename, work / filename)

    def build(firebase="", usda="", success=False):
        result = subprocess.run(
            [sys.executable, root / "scripts/build.py"], cwd=work,
            env=dict(os.environ, GIT_DIR=str(root / ".git"), GIT_WORK_TREE=tmp,
                     FIREBASE_API_KEY=firebase, USDA_API_KEY=usda),
            capture_output=True,
        )
        assert (result.returncode == 0) == success
        assert (work / "_site").exists() == success
        for value in (firebase, usda):
            if value:
                assert value.encode() not in result.stdout + result.stderr

    build("fakeFirebase")
    build("", "fakeUSDA")
    build("  ", "fakeUSDA")
    index = work / "index.html"
    original = index.read_bytes()
    index.write_bytes(original + b"__UNRESOLVED_API_KEY__")
    build("fakeFirebase", "fakeUSDA")
    index.write_bytes(original)
    build("fakeFirebase", "fakeUSDA", True)
    site = work / "_site"
    for file, key in [("firebase", "fakeFirebase"), ("foodsearch", "fakeUSDA")]:
        script = Path(f"javascript/{file}.js")
        assert key in (site / script).read_text()
        assert key not in (work / script).read_text()

    paths = {p.relative_to(site).as_posix() for p in site.rglob("*") if p.is_file()}
    for path in paths:
        if not path.endswith((".html", ".css", ".js")):
            continue
        source = (site / path).read_text()
        assert not re.search(r"""(?:url\(|["'`])/(?!/)[a-zA-Z]""", source), path
        for ref in re.findall(r"""(?:["'`(])((?:(?:Graphics|sounds|javascript|overlays)/)?[\w./-]+\.(?:html|css|js|ico|png|PNG|jpeg|mp3))(?=["'`)])""", source):
            if not ref.startswith(("sit/", "walk/", "jump/", "sit_uh/", "walk_uh/", "h/", "uh/", "cat_", "rabbit_", "slime_")):
                assert ref in paths, (path, ref)
    for block in (site / "javascript/pixi.js").read_text().split('basePath: "')[1:]:
        base = block.split('"')[0]
        for asset in re.findall(r'"([\w/]+\.png)"', block):
            assert base + asset in paths, asset
    print(f"Build and case-sensitive path checks passed for {len(paths)} files")
