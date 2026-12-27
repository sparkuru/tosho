"""Restore the private reading copies listed in credits.md."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import re
import time
from urllib.request import urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parent


def encode(raw, cover):
    with Image.open(BytesIO(raw)) as source:
        image = source.convert("RGB")
    if cover:
        image = image.crop((0, 96, 3840, 2016))
    image.thumbnail((2880 if cover else 2560, 1440), Image.Resampling.LANCZOS)
    for quality in range(95, 74, -1):
        buf = BytesIO()
        image.save(buf, "JPEG", quality=quality, progressive=True, subsampling=2)
        if buf.tell() < 1024**2:
            return buf.getvalue()
    raise ValueError("JPEG too large")


def restore(row):
    name, link, _, _, size, digest, original = row
    path = ROOT / name
    if path.exists() and sha256(path.read_bytes()).hexdigest() == digest:
        return
    url = re.fullmatch(r"\[.+?\]\((https://www\.eldenring\.jp/resources/images/[\w./]+)\)", link)[1]
    for attempt in range(3):
        try:
            with urlopen(url, timeout=60) as response:
                raw = response.read()
            break
        except OSError:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)
    if sha256(raw).hexdigest() != original:
        raise ValueError(f"{name} 官方源文件已变化")
    data = encode(raw, name == "cover.jpg")
    if len(data) != int(size) or sha256(data).hexdigest() != digest:
        raise ValueError(f"{name} 编码结果不同，请核对 Pillow 和 libjpeg-turbo 版本")
    tmp = path.with_suffix(".jpg.part")
    tmp.write_bytes(data)
    tmp.replace(path)


if __name__ == "__main__":
    lines = (ROOT / "credits.md").read_text(encoding="utf-8").splitlines()
    rows = [[cell.strip() for cell in line.split("|")[1:-1]]
            for line in lines if line.startswith("| ") and ".jpg |" in line]
    names = ["cover.jpg"] + [f"{i:02}.jpg" for i in range(1, 31)]
    if [row[0] for row in rows] != names:
        raise ValueError("credits.md 文件清单不完整")
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(restore, rows))
    print("31 张图片校验通过")
