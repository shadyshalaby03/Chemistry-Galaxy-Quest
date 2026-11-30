#!/usr/bin/env python3
"""
Chemistry Galaxy Quest - asset builder
(c) 2026 Shady Shalaby - All Rights Reserved.

Cuts the supplied artwork into game assets and writes assets.js
(base64 data-URIs, so the game also works when index.html is opened straight from disk).

Usage:  python3 build_assets.py <folder-with-original-images>
Needs:  Pillow, numpy, scipy
Optional: put a cartoon portrait of Professor Shady in assets/characters/shady_face.png before running.
"""
import sys, os, io, json, base64
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

SRC = sys.argv[1] if len(sys.argv) > 1 else '/mnt/user-data/uploads'
P = 'Gemini_Generated_Image_'
FILES = {
    'bg_atom':    'mt8wnqmt8wnqmt8w', 'bg_islands': 'b2txfyb2txfyb2tx', 'bg_nebula': '4j46qm4j46qm4j46',
    'bg_bridges': 'p71tufp71tufp71t', 'bg_rift':    'biiessbiiessbiie', 'bg_cave':   '296xjo296xjo296x',
    'sheet_boys': 'bxlnnbbxlnnbbxln', 'sheet_girls': 'lkvojclkvojclkvo', 'sheet_icons': '31443r31443r3144',
}
def load(key):
    for ext in ('.jfif', '.jpg', '.jpeg', '.png'):
        f = os.path.join(SRC, P + FILES[key] + ext)
        if os.path.exists(f): return Image.open(f).convert('RGB')
    raise SystemExit('missing source image for ' + key)

for d in ('assets/backgrounds', 'assets/characters', 'assets/objects'):
    os.makedirs(d, exist_ok=True)
assets = {'bg': {}, 'obj': {}, 'char': {}}

def data_uri(im, fmt, **kw):
    b = io.BytesIO(); im.save(b, fmt, **kw)
    mime = {'PNG': 'image/png', 'JPEG': 'image/jpeg', 'WEBP': 'image/webp'}[fmt]
    return 'data:%s;base64,%s' % (mime, base64.b64encode(b.getvalue()).decode())

def trim(rgba, pad=3):
    a = np.asarray(rgba)[..., 3]
    ys, xs = np.where(a > 20)
    if len(ys) == 0: return rgba
    x0, x1, y0, y1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, rgba.width), max(ys.min() - pad, 0), min(ys.max() + pad + 1, rgba.height)
    return rgba.crop((x0, y0, x1, y1))

def fit(im, maxh=None, maxw=None):
    s = 1.0
    if maxh and im.height > maxh: s = min(s, maxh / im.height)
    if maxw and im.width > maxw: s = min(s, maxw / im.width)
    return im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS) if s < 1 else im

def keep_main(mask, dil=5, keep_near=None):
    """keep the biggest connected foreground blob (blobs merged by a small dilation)."""
    lab, n = ndi.label(ndi.binary_dilation(mask, iterations=dil))
    if n == 0: return mask
    sizes = ndi.sum(mask, lab, range(1, n + 1))
    keep = [i + 1 for i, s in enumerate(sizes) if s >= max(sizes) * 0.12]
    return mask & np.isin(lab, keep)

def cutout(rgb, is_bg, dil=5):
    """is_bg: boolean array of background-coloured pixels. Flood from the border, keep main object."""
    lab, n = ndi.label(is_bg)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outside = np.isin(lab, list(border))
    fg = ~outside
    fg = ndi.binary_opening(fg, iterations=1)
    fg = keep_main(fg, dil)
    fg = ndi.binary_fill_holes(fg) if False else fg
    alpha = ndi.gaussian_filter(fg.astype(float), 0.8)
    alpha = np.clip((alpha - 0.35) / 0.4, 0, 1)
    out = np.dstack([np.asarray(rgb), (alpha * 255).astype(np.uint8)])
    return Image.fromarray(out, 'RGBA')

# ---------------------------------------------------------------- backgrounds
for k in ('bg_atom', 'bg_islands', 'bg_nebula', 'bg_bridges', 'bg_rift', 'bg_cave'):
    im = load(k)
    im.save('assets/backgrounds/%s.jpg' % k, quality=92)
    small = im.resize((1280, int(1280 * im.height / im.width)), Image.LANCZOS)
    assets['bg'][k[3:]] = data_uri(small, 'JPEG', quality=80, optimize=True)

# ---------------------------------------------------------------- icons (checkerboard backdrop)
icons = load('sheet_icons'); A = np.asarray(icons).astype(int)
mx, mn = A.max(2), A.min(2)
CHECK = ((mx - mn) < 24) & (mx > 120) & (mx < 210)
COLS = [105, 292, 485, 700, 897, 1090, 1272]
ROWS = [90, 240, 390, 535, 680]
NAMES = [
    ['star', 'crystal_blue', 'crystal_purple', 'atom_orb', 'chest', 'coin_star', 'coin_atom'],
    ['potion_blue', 'potion_glow', 'crystal_rainbow', 'atom_model', 'molecule', 'element_au', 'tube_rack'],
    ['flask_purple', 'microscope', 'beaker', 'book', 'asteroid_dark', 'asteroid_ring', 'rock'],
    ['barrier', 'spikes_purple', 'spikes_red', 'robot', 'slime', 'orb_electric', 'portal'],
    ['flag', 'lock', 'unlock', 'trophy', 'skull', 'heart', 'mystery'],
]
ROW5X = [90, 430, 545, 700, 910, 1090, 1272]
HW, HH = 92, 78
for r, row in enumerate(NAMES):
    for c, name in enumerate(row):
        cx = ROW5X[c] if r == 4 else COLS[c]; cy = ROWS[r]
        x0, x1, y0, y1 = max(cx - HW, 0), min(cx + HW, 1376), max(cy - HH, 0), min(cy + HH, 768)
        if name in ('lock', 'unlock'): x0, x1 = (cx - 62, cx + 62)
        win = icons.crop((x0, y0, x1, y1)); isbg = CHECK[y0:y1, x0:x1]
        im = trim(cutout(win, isbg, dil=6))
        im = fit(im, 256, 256)
        im.save('assets/objects/%s.png' % name)
        assets['obj'][name] = data_uri(im, 'PNG', optimize=True)

# ---------------------------------------------------------------- characters (white backdrop)
def split_sheet(sheet, bands):
    A = np.asarray(sheet).astype(int)
    nonwhite = A.min(2) < 236
    frames = []
    for (y0, y1) in bands:
        band = nonwhite[y0:y1]
        cols = band.sum(0) > 0
        spans, start = [], None
        for x, v in enumerate(cols):
            if v and start is None: start = x
            if not v and start is not None:
                if x - start > 12: spans.append([start, x])
                start = None
        if start is not None: spans.append([start, len(cols)])
        # merge spans that are only a few px apart
        merged = []
        for s in spans:
            if merged and s[0] - merged[-1][1] < 14: merged[-1][1] = s[1]
            else: merged.append(s)
        row = []
        for (x0, x1) in merged:
            cell = sheet.crop((x0 - 4, y0, x1 + 4, y1)); isbg = (np.asarray(cell).astype(int).min(2) >= 236)
            lab, n = ndi.label(ndi.binary_dilation(~isbg, iterations=3))
            parts = []
            for i, s in enumerate(ndi.find_objects(lab)):
                if (lab[s] == i + 1).sum() > 2500: parts.append(s)
            parts.sort(key=lambda s: s[0].start)
            for s in parts:
                sub = cell.crop((s[1].start, s[0].start, s[1].stop, s[0].stop))
                sb = np.asarray(sub).astype(int).min(2) >= 236
                row.append(trim(cutout(sub, sb, dil=3)))
        frames.append(row)
    return frames

def band_edges(sheet):
    nonwhite = (np.asarray(sheet).astype(int).min(2) < 236).sum(1)
    h = sheet.height; return [(0, h // 3), (h // 3, 2 * h // 3), (2 * h // 3, h)]

CH = [('orange', 'sheet_boys', 0), ('shadow', 'sheet_boys', 1), ('lightning', 'sheet_boys', 2),
      ('pink', 'sheet_girls', 0), ('cosmic', 'sheet_girls', 1), ('crystal', 'sheet_girls', 2)]
sheets = {}
for key in ('sheet_boys', 'sheet_girls'):
    sh = load(key); sheets[key] = split_sheet(sh, band_edges(sh))
POSES = ['tpose', 'side', 'back', 'idle', 'walk', 'run', 'jump', 'land', 'victory']
report = {}
for name, key, row in CH:
    fr = sheets[key][row]; report[name] = len(fr)
    out = {}
    if name == 'pink' and len(fr) == 9:          # the two stacked head crops were detected as one blob
        both = fr.pop(); h2 = both.height // 2
        fr += [trim(both.crop((0, 0, both.width, h2))), trim(both.crop((0, h2, both.width, both.height)))]
    for i, im in enumerate(fr):
        pose = POSES[i] if i < len(POSES) else 'extra%d' % i
        if len(fr) == 10 and i >= 8: pose = ['face_smile', 'face_serious'][i - 8]   # girls: two head crops in last column
        im = fit(im, 300)
        im.save('assets/characters/%s_%s.png' % (name, pose))
        out[pose] = data_uri(im, 'WEBP', quality=82, method=6)
    # head portrait for the HUD (top part of the front-facing frame)
    idle = Image.open('assets/characters/%s_idle.png' % name)
    head = idle.crop((0, 0, idle.width, int(idle.width * 1.0)))
    head = fit(head, 160); head.save('assets/characters/%s_head.png' % name)
    out['head'] = data_uri(head, 'WEBP', quality=84, method=6)
    assets['char'][name] = out
print('frames per character:', report)

# optional portrait for the boss
sf = 'assets/characters/shady_face.png'
assets['shadyFace'] = data_uri(fit(Image.open(sf).convert('RGBA'), 512), 'PNG', optimize=True) if os.path.exists(sf) else None

with open('assets.js', 'w') as f:
    f.write('/* Generated by build_assets.py - (c) 2026 Shady Shalaby - All Rights Reserved. */\nwindow.ASSETS = ')
    json.dump(assets, f); f.write(';\n')
print('assets.js', os.path.getsize('assets.js') // 1024, 'KB')
