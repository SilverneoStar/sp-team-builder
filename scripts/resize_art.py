"""Make smaller copies of the portraits and Motive art, one per display size.

Browsers shrink a big picture in one quick step, which leaves jagged edges.
These copies are shrunk carefully (Lanczos, light sharpen) and src/components/Pic.jsx
picks the one that matches the size on screen.

Run after adding or changing art:  python3 scripts/resize_art.py
Widths here must match src/lib/artSizes.js.
"""
import os
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent / 'public'
SETS = {'characters': (48, 66, 98, 112, 143, 185, 194, 228, 294, 400, 600), 'motives': (228, 268, 300, 400, 540, 800)}

made = 0
for folder, widths in SETS.items():
    for src in sorted((ROOT / folder).glob('*.jpg')):
        im = Image.open(src).convert('RGB')
        for w in widths:
            out = ROOT / folder / str(w) / src.name
            if out.exists() and out.stat().st_mtime >= src.stat().st_mtime:
                continue
            out.parent.mkdir(exist_ok=True)
            small = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS, reducing_gap=None)
            small = small.filter(ImageFilter.UnsharpMask(radius=0.6, percent=60, threshold=2))
            portrait = folder == 'characters'
            small.save(out, quality=92 if portrait else 88, subsampling=0 if portrait else 1, optimize=True, progressive=True)
            made += 1
print(made, 'copies written')
