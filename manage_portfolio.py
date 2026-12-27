#!/usr/bin/env python3
"""
Masterdar AI — Python Portfolio & n8n Hub Manager
=================================================
Zero-dependency CLI tool to customize your profile, change your n8n webhook URL,
add new homework/projects, sync public/config.js, and scan exports for secrets.

Usage:
  python3 manage_portfolio.py list      # View profile, n8n URL & projects
  python3 manage_portfolio.py n8n       # Change n8n server base URL / webhook path
  python3 manage_portfolio.py profile   # Edit your name, designation, and hook
  python3 manage_portfolio.py add       # Add a new project + folder + blueprint
  python3 manage_portfolio.py sync      # Sync public/config.js from portfolio_config.json
  python3 manage_portfolio.py check     # Scan for accidental API keys / secrets
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CONFIG_FILE = ROOT / "portfolio_config.json"
PUBLIC_CONFIG_JS = ROOT / "public" / "config.js"
PROJECTS_DIR = ROOT / "projects"
WORKFLOWS_DIR = ROOT / "workflows"

SECRET_PATTERNS = [
    ("OpenAI-like key", re.compile(r"\bsk-[A-Za-z0-9_-]{20,}\b")),
    ("Google API key", re.compile(r"\bAIza[0-9A-Za-z_-]{30,}\b")),
    ("GitHub token", re.compile(r"\bgh[pousr]_[A-Za-z0-9_]{25,}\b")),
    ("Bearer token", re.compile(r"Bearer\s+[A-Za-z0-9._\-]{20,}", re.IGNORECASE)),
    ("Hardcoded secret field", re.compile(r'"(apiKey|api_key|password|clientSecret)"\s*:\s*"[^"]{6,}"')),
    ("Raw n8n credential ID", re.compile(r'"credentials"\s*:\s*\{')),
]


def load_config() -> dict:
    if not CONFIG_FILE.exists():
        sys.exit(f"Error: {CONFIG_FILE} not found.")
    return json.loads(CONFIG_FILE.read_text(encoding="utf-8"))


def save_config(data: dict) -> None:
    CONFIG_FILE.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def slugify(text: str) -> str:
    cleaned = re.sub(r"[^a-z0-9\s-]", "", text.lower().strip())
    return re.sub(r"[\s-]+", "-", cleaned).strip("-") or "new-module"


def prompt_default(label: str, current: str = "") -> str:
    suffix = f" [{current}]" if current else ""
    value = input(f"{label}{suffix}: ").strip()
    return value if value else current


def normalized_hub_url(n8n_cfg: dict) -> str:
    base = str(n8n_cfg.get("baseUrl", "")).strip()
    path = str(n8n_cfg.get("webhookPath", "masterdar")).strip().lstrip("/")
    if not base:
        return ""
    if not base.endswith("/"):
        base += "/"
    return base + path


def cmd_list() -> None:
    data = load_config()
    profile = data.get("profile", {})
    n8n = data.get("n8n", {})
    print(f"\n=== {data.get('site', {}).get('brandEn', 'Masterdar AI')} ===")
    print(f"Profile: {profile.get('nameEn', '')} ({profile.get('nameBn', '')})")
    print(f"Email:   {profile.get('email', '')}")
    print(f"n8n Hub: {normalized_hub_url(n8n)}  (timeout: {n8n.get('timeoutMs', 90000)} ms)")
    print("\nProjects:")
    for idx, p in enumerate(data.get("projects", []), start=1):
        print(f"  {idx}. {p['title']} / {p['bengaliTitle']}  [{p['status']}]  ({p['path']})")
    print()


def cmd_n8n() -> None:
    data = load_config()
    n8n = data.setdefault("n8n", {})
    print("\nUpdate your Masterdar Hub n8n endpoint (public HTTPS URL only):\n")
    base = prompt_default("n8n Base URL (ends with /webhook/)", n8n.get("baseUrl", ""))
    if base and not base.endswith("/"):
        base += "/"
    path = prompt_default("Webhook Path", n8n.get("webhookPath", "masterdar")).lstrip("/")
    timeout_raw = prompt_default("Timeout (ms)", str(n8n.get("timeoutMs", 90000)))
    try:
        timeout_ms = max(5000, min(180000, int(timeout_raw)))
    except ValueError:
        timeout_ms = 90000
    n8n["baseUrl"] = base
    n8n["webhookPath"] = path
    n8n["timeoutMs"] = timeout_ms
    save_config(data)
    cmd_sync()
    print(f"Updated n8n Hub URL -> {normalized_hub_url(n8n)}\n")


def cmd_profile() -> None:
    data = load_config()
    p = data.setdefault("profile", {})
    print("\nUpdate your profile (press Enter to keep current value):\n")
    p["nameBn"] = prompt_default("Name (Bangla)", p.get("nameBn", ""))
    p["nameEn"] = prompt_default("Name (English)", p.get("nameEn", ""))
    p["email"] = prompt_default("Contact Email", p.get("email", ""))
    p["designationBn"] = prompt_default("Designation (Bangla)", p.get("designationBn", ""))
    p["designationEn"] = prompt_default("Designation (English)", p.get("designationEn", ""))
    p["headlineBn"] = prompt_default("Hero Headline (Bangla)", p.get("headlineBn", ""))
    p["headlineEn"] = prompt_default("Hero Headline (English)", p.get("headlineEn", ""))
    p["hookBn"] = prompt_default("Short Hook / Bio (Bangla)", p.get("hookBn", ""))
    p["hookEn"] = prompt_default("Short Hook / Bio (English)", p.get("hookEn", ""))
    save_config(data)
    cmd_sync()
    print("Profile updated successfully.\n")


def cmd_add() -> None:
    data = load_config()
    print("\nAdd a new portfolio module (zero secrets allowed):\n")
    title_en = prompt_default("Project Title (English)")
    if not title_en:
        sys.exit("Cancelled: Project title is required.")
    title_bn = prompt_default("Project Title (Bangla)", title_en)
    proj_id = slugify(prompt_default("Folder ID (slug)", slugify(title_en)))
    desc_bn = prompt_default("Short Description (Bangla)", "n8n ও Python ভিত্তিক নতুন অটোমেশন মডিউল।")
    desc_en = prompt_default("Short Description (English)", "New automation module powered by n8n and Python.")
    category = prompt_default("Category (English)", "Automation")
    category_bn = prompt_default("Category (Bangla)", "অটোমেশন")
    status = prompt_default("Status (planned / in-progress / completed)", "planned")
    if status not in {"planned", "in-progress", "completed"}:
        status = "planned"
    creds_raw = prompt_default("Required Credential Names (comma separated, names only)", "")
    creds = [c.strip() for c in creds_raw.split(",") if c.strip()]
    webhook = prompt_default("Public HTTPS Webhook URL (optional)", "")

    entry = {
        "id": proj_id,
        "title": title_en,
        "bengaliTitle": title_bn,
        "description": desc_en,
        "bengaliDescription": desc_bn,
        "category": category,
        "categoryBn": category_bn,
        "status": status,
        "path": f"./projects/{proj_id}/",
        "workflowExportPath": f"./workflows/{proj_id}.json",
        "publicWebhookUrl": webhook,
        "requiredCredentials": creds,
        "sampleRequest": {"type": proj_id, "q": "example"},
        "sampleResponse": {"reply": "ok"},
        "readmeKey": f"projects/{proj_id}/README.md",
        "workflowKey": f"workflows/{proj_id}.json",
    }

    data.setdefault("projects", []).append(entry)
    save_config(data)

    proj_dir = PROJECTS_DIR / proj_id
    proj_dir.mkdir(parents=True, exist_ok=True)
    readme_file = proj_dir / "README.md"
    if not readme_file.exists():
        cred_lines = "\n".join(f"- `{c}`" for c in creds) if creds else "- None documented yet"
        readme_file.write_text(
            f"# {title_en} ({title_bn})\n\n"
            f"**Status:** {status}\n\n"
            f"{desc_en}\n\n"
            f"{desc_bn}\n\n"
            f"## Required Credentials (Names Only)\n\n{cred_lines}\n",
            encoding="utf-8",
        )

    WORKFLOWS_DIR.mkdir(parents=True, exist_ok=True)
    wf_file = WORKFLOWS_DIR / f"{proj_id}.json"
    if not wf_file.exists():
        blueprint = {
            "name": f"Masterdar AI — {title_en} (Sanitized Blueprint)",
            "version": "1.0.0",
            "sanitized": True,
            "requiredCredentials": creds,
            "webhookPath": f"masterdar-ai/{proj_id}",
            "nodes": [],
            "connections": {},
            "active": False,
        }
        wf_file.write_text(json.dumps(blueprint, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    cmd_sync()
    print(f"\nCreated project '{title_en}' and synced public/config.js.")
    print(f"  - {readme_file.relative_to(ROOT)}")
    print(f"  - {wf_file.relative_to(ROOT)}\n")


def cmd_sync() -> None:
    data = load_config()
    site = data.get("site", {})
    profile = data.get("profile", {})
    n8n = data.get("n8n", {})
    base_url = str(n8n.get("baseUrl", "https://chinno-pothik.app.n8n.cloud/webhook/")).strip()
    if base_url and not base_url.endswith("/"):
        base_url += "/"
    webhook_path = str(n8n.get("webhookPath", "masterdar")).strip().lstrip("/")
    timeout_ms = int(n8n.get("timeoutMs", 90000))

    js_projects = [
        {
            "id": p["id"],
            "title": p["title"],
            "bengaliTitle": p.get("bengaliTitle", p["title"]),
            "text": p.get("bengaliDescription", p["description"]),
            "category": p.get("category", "Automation"),
            "status": p.get("status", "planned"),
            "link": p["path"],
            "workflowExportPath": p["workflowExportPath"],
        }
        for p in data.get("projects", [])
    ]
    payload = {
        "WEBHOOK_URL": base_url + webhook_path,
        "IMAGE_URL": base_url + webhook_path,
        "TIMEOUT_MS": timeout_ms,
        "siteName": site.get("brandEn", "Masterdar AI"),
        "bengaliName": site.get("brandBn", "মাস্টারদার AI"),
        "ownerName": profile.get("nameEn", "Masterda Sameer"),
        "ownerNameBn": profile.get("nameBn", "সমীরন গোস্বামী (মাস্টারদা সমীর)"),
        "email": profile.get("email", ""),
        "PROJECTS": js_projects,
    }
    output = (
        "// n8n server বদলালে শুধু N8N লাইনটি বদলান অথবা চালান: python3 manage_portfolio.py n8n\n"
        f"const N8N = {json.dumps(base_url, ensure_ascii=False)};\n"
        f"window.APP_CONFIG = {json.dumps(payload, ensure_ascii=False, indent=2)};\n"
    )
    PUBLIC_CONFIG_JS.parent.mkdir(parents=True, exist_ok=True)
    PUBLIC_CONFIG_JS.write_text(output, encoding="utf-8")
    print(f"Synced {PUBLIC_CONFIG_JS.relative_to(ROOT)} from {CONFIG_FILE.relative_to(ROOT)}.")


def cmd_check() -> None:
    targets = [CONFIG_FILE, PUBLIC_CONFIG_JS]
    if WORKFLOWS_DIR.exists():
        targets.extend(sorted(WORKFLOWS_DIR.glob("*.json")))

    findings = []
    for path in targets:
        if not path.exists():
            continue
        content = path.read_text(encoding="utf-8")
        for label, pattern in SECRET_PATTERNS:
            if pattern.search(content):
                findings.append((path.relative_to(ROOT), label))

    if findings:
        print("\nWARNING — Possible secrets detected:")
        for rel, label in findings:
            print(f"  - {rel}: {label}")
        sys.exit(1)
    print("\nOK — No obvious secrets or raw credential IDs detected in config or workflow exports.\n")


def main() -> None:
    commands = {
        "list": cmd_list,
        "n8n": cmd_n8n,
        "profile": cmd_profile,
        "add": cmd_add,
        "sync": cmd_sync,
        "check": cmd_check,
    }
    if len(sys.argv) < 2 or sys.argv[1] not in commands:
        print(__doc__)
        sys.exit(0)
    commands[sys.argv[1]]()


if __name__ == "__main__":
    main()
