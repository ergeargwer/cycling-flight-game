#!/usr/bin/env python3
"""把 flugtag canonical 圖打包成規格 sheet / 背景 strip / retro 格。"""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / "assets" / "era-flugtag" / "_work"
CANON = WORK / "canonical"
BG_IN = WORK / "bg"
QA = WORK / "qa"
MOD = ROOT / "assets" / "era-flugtag" / "modern"
RET = ROOT / "assets" / "era-flugtag" / "retro"

CELL_W, CELL_H = 220, 200
COLS, ROWS = 6, 2
SHEET_W, SHEET_H = CELL_W * COLS, CELL_H * ROWS
RETRO_CELL = 48
STRIP_W, STRIP_H = 1024, 192
MAGENTA = (255, 0, 255)
OUTLINE = (26, 28, 44, 255)


def chroma_key(im: Image.Image, key=(255, 0, 180), tol=78) -> Image.Image:
    im = im.convert("RGBA")
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if r > 160 and b > 90 and g < 140 and abs(r - b) < 90:
                px[x, y] = (0, 0, 0, 0)
            elif r > 200 and g > 200 and b > 200 and (r + g + b) > 620:
                # 看台白底
                px[x, y] = (0, 0, 0, 0)
    return im


def bbox_opaque(im: Image.Image) -> tuple[int, int, int, int] | None:
    alpha = im.split()[-1]
    return alpha.getbbox()


def fit_cell(src: Image.Image, cell_w: int, cell_h: int, pad=8) -> Image.Image:
    cell = Image.new("RGBA", (cell_w, cell_h), (0, 0, 0, 0))
    keyed = chroma_key(src)
    box = bbox_opaque(keyed)
    if not box:
        return cell
    cropped = keyed.crop(box)
    max_w, max_h = cell_w - pad * 2, cell_h - pad * 2
    cropped.thumbnail((max_w, max_h), Image.Resampling.LANCZOS)
    x = (cell_w - cropped.width) // 2
    y = cell_h - pad - cropped.height
    cell.alpha_composite(cropped, (x, y))
    return cell


def wobble(cell: Image.Image, deg: float) -> Image.Image:
    rot = cell.rotate(deg, resample=Image.Resampling.BICUBIC, expand=False)
    return rot


def build_sheet(cruise: Image.Image, dive: Image.Image, out: Path, cruise_wobble=True) -> None:
    sheet = Image.new("RGBA", (SHEET_W, SHEET_H), (0, 0, 0, 0))
    cruise_cell = fit_cell(cruise, CELL_W, CELL_H)
    dive_cell = fit_cell(dive, CELL_W, CELL_H)
    cruise_degs = (-3, -1.5, 0, 1.5, 3, 1.2) if cruise_wobble else (0,) * 6
    dive_degs = (-6, -3, 0, 2, -4, -1)
    for i, d in enumerate(cruise_degs):
        sheet.alpha_composite(wobble(cruise_cell, d), (i * CELL_W, 0))
    for i, d in enumerate(dive_degs):
        sheet.alpha_composite(wobble(dive_cell, d), (i * CELL_W, CELL_H))
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)
    print("sheet", out, sheet.size)


def retro_from_cell(cell: Image.Image) -> Image.Image:
    # 縮到 42 再貼進 48 格，底對齊
    inner = cell.copy()
    inner.thumbnail((42, 42), Image.Resampling.LANCZOS)
    alpha = inner.split()[-1]
    rgb = inner.convert("RGB").quantize(colors=10, method=Image.Quantize.MEDIANCUT).convert("RGBA")
    rgb.putalpha(alpha.resize(rgb.size, Image.Resampling.NEAREST))
    inner = rgb
    px = inner.load()
    w, h = inner.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 40:
                px[x, y] = (0, 0, 0, 0)
                continue
            # 1px 外框：鄰居透明則描邊
    outlined = Image.new("RGBA", (RETRO_CELL, RETRO_CELL), (0, 0, 0, 0))
    ox = (RETRO_CELL - inner.width) // 2
    oy = RETRO_CELL - 2 - inner.height
    outlined.alpha_composite(inner, (ox, oy))
    # 描邊
    src = outlined.copy()
    sp = src.load()
    op = outlined.load()
    for y in range(RETRO_CELL):
        for x in range(RETRO_CELL):
            if sp[x, y][3] < 40:
                continue
            for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < RETRO_CELL and 0 <= ny < RETRO_CELL:
                    if sp[nx, ny][3] < 40:
                        op[nx, ny] = OUTLINE
    return outlined


def build_retro_sheet(cruise: Image.Image, dive: Image.Image, out: Path) -> None:
    sheet = Image.new("RGBA", (RETRO_CELL * 6, RETRO_CELL * 2), (0, 0, 0, 0))
    c = retro_from_cell(fit_cell(cruise, CELL_W, CELL_H))
    d = retro_from_cell(fit_cell(dive, CELL_W, CELL_H))
    for i, deg in enumerate((-2, -1, 0, 1, 2, 1)):
        sheet.alpha_composite(c.rotate(deg, resample=Image.Resampling.NEAREST), (i * RETRO_CELL, 0))
    for i, deg in enumerate((-4, -2, 0)):
        sheet.alpha_composite(d.rotate(deg, resample=Image.Resampling.NEAREST), (i * RETRO_CELL, RETRO_CELL))
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)
    print("retro", out, sheet.size)


def offset_blend(im: Image.Image, shift: int | None = None) -> Image.Image:
    """水平捲一半再疊，減輕接縫。"""
    im = im.convert("RGB")
    w, h = im.size
    if shift is None:
        shift = w // 2
    rolled = ImageChops.offset(im, shift, 0)
    # 接縫處 8px 融合
    mask = Image.new("L", (w, h), 0)
    dr = ImageDraw.Draw(mask)
    seam = shift
    for i in range(12):
        a = int(255 * (1 - abs(i - 6) / 6))
        dr.line([(seam - 6 + i, 0), (seam - 6 + i, h)], fill=a)
    return Image.composite(rolled, im, mask)


def to_strip(src: Path, out: Path, crop_frac: tuple[float, float] | None = None, key_white=False) -> None:
    im = Image.open(src).convert("RGBA")
    if key_white:
        im = chroma_key(im)
    if crop_frac:
        w, h = im.size
        top, bot = int(h * crop_frac[0]), int(h * crop_frac[1])
        im = im.crop((0, top, w, bot))
    out.parent.mkdir(parents=True, exist_ok=True)
    if key_white:
        im = im.resize((STRIP_W, STRIP_H), Image.Resampling.LANCZOS)
        im.save(out)
        qa = Image.new("RGBA", (STRIP_W * 2, STRIP_H * 2), (40, 120, 180, 255))
        for ix in range(2):
            for iy in range(2):
                qa.alpha_composite(im, (ix * STRIP_W, iy * STRIP_H))
        QA.mkdir(parents=True, exist_ok=True)
        qa.convert("RGB").save(QA / f"{out.stem}-2x2.png")
    else:
        rgb = offset_blend(im.convert("RGB"))
        rgb = rgb.resize((STRIP_W, STRIP_H), Image.Resampling.LANCZOS)
        rgb.save(out)
        qa = Image.new("RGB", (STRIP_W * 2, STRIP_H * 2))
        for ix in range(2):
            for iy in range(2):
                qa.paste(rgb, (ix * STRIP_W, iy * STRIP_H))
        QA.mkdir(parents=True, exist_ok=True)
        qa.save(QA / f"{out.stem}-2x2.png")
    print("strip", out)


def make_fx() -> None:
    # omen-shadow 4 幀 256x128
    shadow = Image.new("RGBA", (256 * 4, 128), (0, 0, 0, 0))
    for i, scale in enumerate((0.55, 0.7, 0.9, 0.75)):
        frame = Image.new("RGBA", (256, 128), (0, 0, 0, 0))
        d = ImageDraw.Draw(frame)
        cx, cy = 128, 96
        rx, ry = int(90 * scale), int(22 * scale)
        d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=(0, 0, 0, 90))
        shadow.alpha_composite(frame, (i * 256, 0))
    p = MOD / "fx" / "omen-shadow.png"
    p.parent.mkdir(parents=True, exist_ok=True)
    shadow.save(p)

    ripple = Image.new("RGBA", (256 * 4, 128), (0, 0, 0, 0))
    for i, n in enumerate((1, 2, 3, 2)):
        frame = Image.new("RGBA", (256, 128), (0, 0, 0, 0))
        d = ImageDraw.Draw(frame)
        for k in range(n):
            rr = 28 + k * 22
            d.ellipse((128 - rr * 2, 80 - rr // 2, 128 + rr * 2, 80 + rr // 2), outline=(255, 255, 255, 140), width=3)
        ripple.alpha_composite(frame, (i * 256, 0))
    (MOD / "fx" / "omen-ripple.png").parent.mkdir(parents=True, exist_ok=True)
    ripple.save(MOD / "fx" / "omen-ripple.png")

    # retro fx
    rshadow = Image.new("RGBA", (RETRO_CELL * 2, RETRO_CELL), (0, 0, 0, 0))
    d = ImageDraw.Draw(rshadow)
    d.ellipse((6, 30, 42, 44), fill=(26, 28, 44, 180))
    d.ellipse((54, 28, 90, 46), fill=(26, 28, 44, 220))
    rp = RET / "fx" / "omen-shadow.png"
    rp.parent.mkdir(parents=True, exist_ok=True)
    rshadow.save(rp)
    rrip = Image.new("RGBA", (RETRO_CELL * 4, 24), (0, 0, 0, 0))
    d = ImageDraw.Draw(rrip)
    for i in range(4):
        x = i * RETRO_CELL
        d.ellipse((x + 8, 8, x + 40, 20), outline=(60, 188, 252, 220), width=2)
    (RET / "fx").mkdir(parents=True, exist_ok=True)
    rrip.save(RET / "fx" / "omen-ripple.png")
    print("fx written")


def retro_tile(src: Path, out: Path, size=(48, 32)) -> None:
    im = Image.open(src).convert("RGB").resize(size, Image.Resampling.NEAREST)
    im = ImageOps.posterize(im, 3)
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out)
    qa = Image.new("RGB", (size[0] * 2, size[1] * 2))
    for ix in range(2):
        for iy in range(2):
            qa.paste(im, (ix * size[0], iy * size[1]))
    QA.mkdir(exist_ok=True)
    qa.save(QA / f"{out.stem}-retro-2x2.png")


def main() -> None:
    sheets = [
        ("banana.jpg", "banana-dive.jpg", "banana-glider.png"),
        ("cardboard.jpg", "cardboard-dive.jpg", "cardboard-biplane.png"),
        ("dog.jpg", "dog-attack.jpg", "dog.png"),
        ("shark.jpg", "shark-attack.jpg", "shark.png"),
    ]
    for cruise, dive, name in sheets:
        c, d = CANON / cruise, CANON / dive
        kind = "vehicles" if "glider" in name or "biplane" in name else "threats"
        build_sheet(Image.open(c), Image.open(d), MOD / kind / name)
        build_retro_sheet(Image.open(c), Image.open(d), RET / kind / name)

    strips = [
        ("land-sky.jpg", "land-sky.png", None, False),
        ("land-far.jpg", "land-far.png", (0.15, 0.85), False),
        ("land-mid.jpg", "land-mid.png", (0.12, 0.88), True),
        ("land-ground.jpg", "land-ground.png", (0.18, 0.92), False),
        ("sea-sky.jpg", "sea-sky.png", None, False),
        ("sea-far.jpg", "sea-far.png", (0.2, 0.85), False),
        ("sea-mid.jpg", "sea-mid.png", (0.15, 0.9), True),
        ("sea-water.jpg", "sea-water.png", None, False),
    ]
    for src, name, crop, key in strips:
        to_strip(BG_IN / src, MOD / "bg" / name, crop, key)

    # retro tiles / mid
    retro_tile(MOD / "bg" / "land-ground.png", RET / "tiles" / "land-ground.png", (48, 32))
    retro_tile(MOD / "bg" / "sea-water.png", RET / "tiles" / "sea-water.png", (48, 32))
    retro_tile(MOD / "bg" / "land-sky.png", RET / "tiles" / "sky.png", (48, 32))
    to_strip(BG_IN / "land-mid.jpg", RET / "mid" / "land-strip.png", (0.12, 0.88), True)
    Image.open(RET / "mid" / "land-strip.png").resize((96, 48), Image.Resampling.NEAREST).save(
        RET / "mid" / "land-strip.png"
    )
    to_strip(BG_IN / "sea-mid.jpg", RET / "mid" / "sea-strip.png", (0.15, 0.9), True)
    Image.open(RET / "mid" / "sea-strip.png").resize((96, 48), Image.Resampling.NEAREST).save(
        RET / "mid" / "sea-strip.png"
    )

    make_fx()
    print("done")


if __name__ == "__main__":
    main()
