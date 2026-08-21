#!/usr/bin/env python3
"""把側視循環幀打包成 6×2 sheet。禁止整格旋轉。統一縮放與底邊錨點。"""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
FRAMES = ROOT / "assets" / "era-flugtag" / "_work" / "frames"
MOD = ROOT / "assets" / "era-flugtag" / "modern"
RET = ROOT / "assets" / "era-flugtag" / "retro"

CELL_W, CELL_H = 220, 200
COLS, ROWS = 6, 2
PAD = 8
RETRO_CELL = 48
OUTLINE = (26, 28, 44, 255)
FOOT_Y = CELL_H - 2  # 著地點對齊 cell 底


def chroma_green(im: Image.Image) -> Image.Image:
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if g > 110 and g > r + 25 and g > b + 25:
                px[x, y] = (0, 0, 0, 0)
    # 侵蝕 1px：去綠毛邊
    alpha = im.split()[-1].filter(ImageFilter.MinFilter(3))
    im.putalpha(alpha)
    return im


def foot(im: Image.Image) -> tuple[float, int]:
    """回傳 (opaque 底緣 x 中位, max y)。"""
    px = im.load()
    w, h = im.size
    xs: list[int] = []
    max_y = 0
    for y in range(h - 1, -1, -1):
        row = [x for x in range(w) if px[x, y][3] > 40]
        if row:
            if not xs:
                max_y = y
                xs = row
            break
    if not xs:
        return w / 2, h - 1
    xs.sort()
    return xs[len(xs) // 2], max_y


def pack_subject(name: str, dest_kind: str, file_name: str) -> None:
    cruise_dir = FRAMES / name / "cruise"
    dive_dir = FRAMES / name / "dive"
    cruise_imgs = [chroma_green(Image.open(cruise_dir / f"{i:02d}.jpg")) for i in range(6)]
    dive_imgs = [chroma_green(Image.open(dive_dir / f"{i:02d}.jpg")) for i in range(6)]
    all_im = cruise_imgs + dive_imgs

    # 統一縮放：以最大外接框為準
    boxes = [im.split()[-1].getbbox() for im in all_im]
    max_w = max((b[2] - b[0]) for b in boxes if b)
    max_h = max((b[3] - b[1]) for b in boxes if b)
    fit_w, fit_h = CELL_W - PAD * 2, CELL_H - PAD * 2
    scale = min(fit_w / max_w, fit_h / max_h)

    def fits(src: Image.Image, sc: float) -> bool:
        nw, nh = max(1, int(src.width * sc)), max(1, int(src.height * sc))
        scaled = src.resize((nw, nh), Image.Resampling.NEAREST)
        fx, fy = foot(scaled)
        x = CELL_W / 2 - fx
        y = FOOT_Y - fy
        return x >= 0 and y >= 0 and x + nw <= CELL_W and y + nh <= CELL_H

    while scale > 0.15 and not all(fits(im, scale) for im in all_im):
        scale *= 0.92

    def place(src: Image.Image) -> Image.Image:
        cell = Image.new("RGBA", (CELL_W, CELL_H), (0, 0, 0, 0))
        nw, nh = max(1, int(src.width * scale)), max(1, int(src.height * scale))
        scaled = src.resize((nw, nh), Image.Resampling.LANCZOS)
        fx, fy = foot(scaled)
        x = int(CELL_W / 2 - fx)
        y = int(FOOT_Y - fy)
        cell.alpha_composite(scaled, (x, y))
        return cell

    cruise_cells = [place(im) for im in cruise_imgs]
    dive_cells = [place(im) for im in dive_imgs]

    sheet = Image.new("RGBA", (CELL_W * COLS, CELL_H * ROWS), (0, 0, 0, 0))
    for i, c in enumerate(cruise_cells):
        sheet.alpha_composite(c, (i * CELL_W, 0))
    for i, c in enumerate(dive_cells):
        sheet.alpha_composite(c, (i * CELL_W, CELL_H))
    out = MOD / dest_kind / file_name
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)
    print("modern", out)

    # retro：從已對齊 cell 縮小，不旋轉
    rsheet = Image.new("RGBA", (RETRO_CELL * 6, RETRO_CELL * 2), (0, 0, 0, 0))
    for i, c in enumerate(cruise_cells):
        rsheet.alpha_composite(to_retro(c), (i * RETRO_CELL, 0))
    for i, c in enumerate(dive_cells[:3]):
        rsheet.alpha_composite(to_retro(c), (i * RETRO_CELL, RETRO_CELL))
    rout = RET / dest_kind / file_name
    rout.parent.mkdir(parents=True, exist_ok=True)
    rsheet.save(rout)
    print("retro", rout)


def to_retro(cell: Image.Image) -> Image.Image:
    inner = cell.copy()
    inner.thumbnail((42, 42), Image.Resampling.NEAREST)
    alpha = inner.split()[-1]
    rgb = inner.convert("RGB").quantize(colors=10, method=Image.Quantize.MEDIANCUT).convert("RGBA")
    rgb.putalpha(alpha.resize(rgb.size, Image.Resampling.NEAREST))
    out = Image.new("RGBA", (RETRO_CELL, RETRO_CELL), (0, 0, 0, 0))
    ox = (RETRO_CELL - rgb.width) // 2
    oy = RETRO_CELL - 2 - rgb.height
    out.alpha_composite(rgb, (ox, max(0, oy)))
    src = out.copy()
    sp, op = src.load(), out.load()
    for y in range(RETRO_CELL):
        for x in range(RETRO_CELL):
            if sp[x, y][3] < 40:
                continue
            for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < RETRO_CELL and 0 <= ny < RETRO_CELL and sp[nx, ny][3] < 40:
                    op[nx, ny] = OUTLINE
    return out


def main() -> None:
    pack_subject("banana", "vehicles", "banana-glider.png")
    pack_subject("cardboard", "vehicles", "cardboard-biplane.png")
    pack_subject("dog", "threats", "dog.png")
    pack_subject("shark", "threats", "shark.png")
    print("done")


if __name__ == "__main__":
    main()
