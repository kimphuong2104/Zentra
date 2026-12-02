import re
import pathlib

html = pathlib.Path(r"C:\Users\Admin\Zentra\.stitch\html\home.html").read_text(encoding="utf-8")
parts = re.split(r"(<!--\s*(?:Top |Global |[0-9]+\.)[\s\S]*?-->)", html)
out = pathlib.Path(r"C:\Users\Admin\Zentra\.stitch\sections")
out.mkdir(exist_ok=True)
buf = ""
i = 0
slug = "head"
for p in parts:
    if p.startswith("<!--"):
        if buf:
            (out / f"{i:02d}-{slug}.html").write_text(buf, encoding="utf-8")
        title = re.sub(r"<!--\s*|\s*-->", "", p).strip()[:48]
        slug = re.sub(r"[^a-zA-Z0-9]+", "-", title).strip("-")[:48] or "x"
        i += 1
        buf = p
    else:
        buf += p
if buf:
    (out / f"{i:02d}-{slug}.html").write_text(buf, encoding="utf-8")
for f in sorted(out.iterdir()):
    print(f.name, f.stat().st_size)
