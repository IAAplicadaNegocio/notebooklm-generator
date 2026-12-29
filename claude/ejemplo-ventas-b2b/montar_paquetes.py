"""Monta los tres ZIP del ejemplo. Uso: python3 montar_paquetes.py <carpeta_destino>"""
import io, sys, zipfile
from pathlib import Path

BASE = Path(__file__).parent
SKILL = "preparar-reunion-comercial"
destino = Path(sys.argv[1])
destino.mkdir(parents=True, exist_ok=True)

skill_zip = io.BytesIO()
with zipfile.ZipFile(skill_zip, "w", zipfile.ZIP_DEFLATED) as z:
    z.write(BASE / "comun/skill" / SKILL / "SKILL.md", f"{SKILL}/SKILL.md")

for licencia in ("individual", "team", "enterprise"):
    with zipfile.ZipFile(destino / f"ventas-b2b-{licencia}.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for raiz in (BASE / "comun", BASE / "licencias" / licencia):
            for f in sorted(raiz.rglob("*.md")):
                rel = f.relative_to(raiz)
                if rel.parts[0] != "skill":
                    z.write(f, rel.as_posix())
        z.writestr(f"skill/{SKILL}.zip", skill_zip.getvalue())
