"""
Lager SCORM 1.2-pakken for konsept A, med tekstene fra Google Sheets bakt inn.

    python scripts/pakk-scorm.py              henter tekstene fra arket (krever nett)
    python scripts/pakk-scorm.py --uten-ark   bare tekstene i content/kurs.js

- Tar bare med kursfilene: index.html, imsmanifest.xml, css/, js/, content/, assets/
  (ikke manus, planer, .claude, apps-script/ eller dette skriptet).
- Henter de nyeste tekstene fra Google Sheets (APPS_SCRIPT_URL i js/redigering.js) og legger dem i
  pakkens js/tekster-data.js. Da viser kurset i LMS-et tekstene fra arket, kontakter ikke Google og har
  ingen redigering. js/tekster-data.js i prosjektet endres ikke (den skal stå som null).
- Redigeringsverktøyet (Quill) kommer ikke med i pakken.
- Oppdaterer fillisten i imsmanifest.xml mellom FILER-merkene.
- Skriver dist/NarKontroll-KonseptA-scorm12.zip med skråstrek i stiene
  (Compress-Archive i Windows PowerShell 5.1 bruker bakstrek, som mange LMS-er avviser),
  og dist/tekster-eksport.json: alle tekstene fra arket med navn og tidspunkt, til arkivet.
"""
from __future__ import annotations

import json
import re
import sys
import time
import urllib.request
import zipfile
from datetime import datetime
from pathlib import Path

ROT = Path(__file__).resolve().parent.parent
MAPPER = ["css", "js", "content", "assets"]
FILER = ["index.html"]
UTELAT_ENDELSER = {".md", ".txt"}
# Redigeringsverktøyet trengs ikke i LMS-et
UTELAT_STIER = {"js/vendor/quill.js", "js/vendor/quill.snow.css"}
TEKSTFIL = "js/tekster-data.js"
ZIPNAVN = "NarKontroll-KonseptA-scorm12.zip"


def kursfiler() -> list[str]:
    stier = [f for f in FILER if (ROT / f).is_file()]
    for mappe in MAPPER:
        for fil in sorted((ROT / mappe).rglob("*")):
            sti = fil.relative_to(ROT).as_posix()
            if (fil.is_file() and fil.suffix.lower() not in UTELAT_ENDELSER
                    and not fil.name.startswith(".") and sti not in UTELAT_STIER):
                stier.append(sti)
    if TEKSTFIL not in stier:
        sys.exit(f"Fant ikke {TEKSTFIL}")
    return stier


def oppdater_manifest(stier: list[str]) -> str:
    manifest = (ROT / "imsmanifest.xml").read_text(encoding="utf-8")
    linjer = "\n".join(f'      <file href="{s}"/>' for s in stier)
    ny, antall = re.subn(
        r"(<!-- FILER:START -->\n).*?(\n\s*<!-- FILER:SLUTT -->)",
        lambda m: m.group(1) + linjer + m.group(2),
        manifest,
        flags=re.S,
    )
    if antall != 1:
        sys.exit("Fant ikke FILER:START/FILER:SLUTT i imsmanifest.xml")
    (ROT / "imsmanifest.xml").write_text(ny, encoding="utf-8", newline="\n")
    return ny


def apps_script_url() -> str:
    kilde = (ROT / "js" / "redigering.js").read_text(encoding="utf-8")
    treff = re.search(r'var APPS_SCRIPT_URL = "([^"]*)";', kilde)
    if not treff:
        sys.exit("Fant ikke APPS_SCRIPT_URL i js/redigering.js")
    return treff.group(1)


def hent_tekster() -> dict:
    """Gjeldende tekst for hver tekst-id i arket: { id: { innhold, navn, tidspunkt } }."""
    url = apps_script_url()
    if not url:
        sys.exit("APPS_SCRIPT_URL i js/redigering.js er tom, så tekstene kan ikke hentes fra Google Sheets.\n"
                 "Fyll den inn (REDIGERING_INSTRUKS.md, steg 1), eller kjør med --uten-ark for bare tekstene i kurs.js.")
    print("Henter tekstene fra Google Sheets …")
    try:
        with urllib.request.urlopen(f"{url}?t={int(time.time())}", timeout=60) as svar:
            data = json.loads(svar.read().decode("utf-8"))
    except Exception as e:  # nettverk, HTTP-feil eller ugyldig JSON
        sys.exit(f"Kunne ikke hente tekstene ({e}). Sjekk nettforbindelsen og APPS_SCRIPT_URL.\n"
                 "Pakken er IKKE laget. Bruk --uten-ark for å pakke uten tekstene fra arket.")
    if not data.get("success"):
        sys.exit(f"Apps Script svarte med feil: {data.get('error')}")
    tekster = data.get("data") or {}
    gamle = [i for i, v in tekster.items() if not isinstance(v, dict) or "innhold" not in v]
    if gamle:
        sys.exit("Apps Script kjører en eldre versjon av Code.gs. Publiser apps-script/Code.gs som ny versjon "
                 "(REDIGERING_INSTRUKS.md, steg 1), og kjør skriptet på nytt.")
    return tekster


def tekstfil(tekster: dict) -> str:
    innhold = {i: tekster[i]["innhold"] for i in sorted(tekster)}
    return ("/*\n"
            f" * tekster-data.js — LAGET AV scripts/pakk-scorm.py {datetime.now():%Y-%m-%d %H:%M}.\n"
            " * Tekstene fra Google Sheets, bakt inn i SCORM-pakken. Rediger i redigeringsversjonen\n"
            " * og lag pakken på nytt. Tekster som ikke står her, kommer fra content/kurs.js.\n"
            " */\n"
            "window.TEKSTER_DATA = " + json.dumps(innhold, ensure_ascii=False, indent=2) + ";\n")


def main() -> None:
    uten_ark = "--uten-ark" in sys.argv[1:]
    tekster = {} if uten_ark else hent_tekster()

    stier = kursfiler()
    manifest = oppdater_manifest(stier)

    dist = ROT / "dist"
    dist.mkdir(exist_ok=True)
    zipsti = dist / ZIPNAVN
    with zipfile.ZipFile(zipsti, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("imsmanifest.xml", manifest)
        for s in stier:
            if s == TEKSTFIL:
                z.writestr(s, tekstfil(tekster))
            else:
                z.write(ROT / s, s)

    storrelse = zipsti.stat().st_size / 1024
    print(f"{len(stier) + 1} filer pakket i {zipsti.relative_to(ROT).as_posix()} ({storrelse:.0f} KB)")

    if uten_ark:
        print("Uten tekstene fra Google Sheets: kurset viser tekstene i content/kurs.js.")
        return

    (dist / "tekster-eksport.json").write_text(
        json.dumps({"eksportert": datetime.now().isoformat(timespec="seconds"), "tekster": tekster},
                   ensure_ascii=False, indent=2),
        encoding="utf-8")
    navn = sorted({v.get("navn") for v in tekster.values() if v.get("navn")})
    sist = max((v.get("tidspunkt") or "" for v in tekster.values()), default="")
    print(f"{len(tekster)} tekster fra Google Sheets er bakt inn. De andre kommer fra content/kurs.js.")
    if navn:
        print("Redigert av: " + ", ".join(navn))
    if sist:
        print("Siste endring: " + sist)
    print("Alle tekstene med navn og tidspunkt: dist/tekster-eksport.json")


if __name__ == "__main__":
    main()
