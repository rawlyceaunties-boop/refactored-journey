#!/usr/bin/env python3
"""IP0.0 helper CLI for SHA-256 manifest hashing, zip packaging, and PQC readiness checks."""
import argparse
import hashlib
import json
import pathlib
import zipfile


def hash_tree(target: pathlib.Path) -> dict:
    manifest = {}
    for p in sorted(target.rglob("*")):
        if p.is_file() and p.name != "manifest.sha256.json":
            h = hashlib.sha256(p.read_bytes()).hexdigest()
            manifest[str(p.relative_to(target))] = h
    return manifest


def make_zip(target: pathlib.Path, out_zip: pathlib.Path) -> None:
    with zipfile.ZipFile(out_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        for p in sorted(target.rglob("*")):
            if p.is_file() and p.resolve() != out_zip.resolve():
                zf.write(p, arcname=str(pathlib.Path("IP0.0") / p.relative_to(target)))


def main() -> None:
    parser = argparse.ArgumentParser(description="IP0.0 PQC & Packaging CLI")
    parser.add_argument("command", choices=["manifest", "zip", "pqc-check"])
    parser.add_argument("--root", default=".", help="Path to IP0.0 folder")
    parser.add_argument("--out", default="IP0.0-bundle.zip", help="Output zip path")
    args = parser.parse_args()

    root = pathlib.Path(args.root).resolve()
    if args.command == "manifest":
        m = hash_tree(root)
        print(json.dumps({"algorithm": "SHA-256", "files": m}, indent=2))
    elif args.command == "zip":
        make_zip(root, pathlib.Path(args.out).resolve())
        print(f"Wrote {args.out}")
    elif args.command == "pqc-check":
        required = [
            "index.html", "testimonials.html", "session-call.html",
            "assets/css/style.css", "assets/js/app.js",
            "data/pqc-services.json", "data/icons-images-catalog.json",
            "data/admin-comm.json", "data/compliance-integrations.json",
            "data/testimonials.json", "scripts/pqc_cli.py",
        ]
        missing = [r for r in required if not (root / r).exists()]
        print(json.dumps({"pqc_bundle_ready": len(missing) == 0, "missing": missing}, indent=2))


if __name__ == "__main__":
    main()
    
