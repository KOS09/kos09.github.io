"""Збирає готовий сайт для клієнта, який заплатив.

Запуск:  python build.py joms
Результат: dist/joms/  — index.html (усе в одному файлі) + папка img.
Цю папку викладаєте на хостинг клієнта. Від шаблону вона більше не залежить,
демо-позначка і noindex прибираються автоматично.
"""
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).parent


def build(slug: str) -> Path:
    src = ROOT / slug
    if not (src / "config.js").exists():
        sys.exit(f"Немає папки {src} з config.js")
    html = (src / "index.html").read_text(encoding="utf-8")
    tpl = "_template2" if "_template2/" in html else "_template"   # новий шаблон, якщо index.html посилається на нього
    css = (ROOT / tpl / "style.css").read_text(encoding="utf-8")
    app = (ROOT / tpl / "app.js").read_text(encoding="utf-8")
    config = (src / "config.js").read_text(encoding="utf-8")

    # прибрати демо-позначку
    config = re.sub(r'demoNote:\s*"[^"]*"', 'demoNote: ""', config)
    html = re.sub(r'\s*<meta name="robots" content="noindex">.*', "", html)

    html = re.sub(rf'<link rel="stylesheet" href="\.\./{tpl}/style\.css(\?v=\d+)?">', lambda m: f"<style>\n{css}</style>", html)
    html = html.replace('<script src="config.js"></script>', f"<script>\n{config}</script>")
    html = re.sub(rf'<script src="\.\./{tpl}/app\.js(\?v=\d+)?"></script>', lambda m: f"<script>\n{app}</script>", html)

    # додатковий дизайн-шар клієнта (extra.css / extra.js), якщо є
    for name, tag in (("extra.css", "style"), ("extra.js", "script")):
        f = src / name
        if f.exists():
            body = f.read_text(encoding="utf-8")
            pat = rf'<link rel="stylesheet" href="{name}(\?v=\d+)?">' if tag == "style" else rf'<script src="{name}(\?v=\d+)?"></script>'
            html = re.sub(pat, lambda m: f"<{tag}>\n{body}</{tag}>", html)

    out = ROOT / "dist" / slug
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    (out / "index.html").write_text(html, encoding="utf-8")
    if (src / "img").exists():
        shutil.copytree(src / "img", out / "img")
    return out


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Використання: python build.py <папка-клієнта>")
    print("Готово:", build(sys.argv[1]))
