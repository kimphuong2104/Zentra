import pathlib
import re

src = pathlib.Path(r"C:\Users\Admin\Zentra\.stitch\html")
out = pathlib.Path(r"C:\Users\Admin\Zentra\.stitch\mains")
out.mkdir(exist_ok=True)

for path in sorted(src.glob("*.html")):
    html = path.read_text(encoding="utf-8")
    main = re.search(r"<main[\s\S]*?</main>", html, re.I)
    chunk = main.group(0) if main else html
    # drop huge config if no main
    (out / path.name).write_text(chunk, encoding="utf-8")
    print(path.name, len(chunk))
