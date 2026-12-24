"""Crop 1:1 instrument close-up regions from baseline/after Edge screenshots and report pixel diffs.

Usage:
  python tools/asset-opt/zoom_compare.py --before-dir <baseline-shots> --after-dir <after-shots> --out-dir <after-shots>
Writes zoom-<instrument>-before.png / zoom-<instrument>-after.png (1:1 crop, no resampling) and prints
MAE / p99 / max absolute channel difference for each instrument crop.
"""
import argparse
import os
from pathlib import Path

import numpy as np
from PIL import Image

# instrument: (lab, screenshot file, crop box x0,y0,x1,y1 in 1600x1000 viewport)
REGIONS = {
    'trainer':   ('lab01', 'trainer-closeup.png',      (140, 420, 700, 800)),
    'scope':     ('lab01', 'scope-closeup.png',        (620, 270, 1080, 620)),
    'gen':       ('lab01', 'gen-closeup.png',          (360, 340, 960, 640)),
    'dmm':       ('lab01', 'multimeter-closeup.png',   (420, 380, 790, 780)),
    'millivolt': ('lab01', 'millivolt-closeup.png',    (110, 250, 760, 700)),
    'psu':       ('lab09', 'psu-closeup.png',          (280, 180, 920, 650)),
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--before-dir', required=True)
    ap.add_argument('--after-dir', required=True)
    ap.add_argument('--out-dir', required=True)
    args = ap.parse_args()
    before_dir, after_dir, out_dir = Path(args.before_dir), Path(args.after_dir), Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    print(f'{"instrument":11s} {"crop":>17s} {"MAE/255":>9s} {"p99":>7s} {"max":>5s}')
    for name, (lab, file, box) in REGIONS.items():
        pb = before_dir / lab / file
        pa = after_dir / lab / file
        ib = Image.open(pb).convert('RGB')
        ia = Image.open(pa).convert('RGB')
        assert ib.size == ia.size, (name, ib.size, ia.size)
        cb = ib.crop(box)
        ca = ia.crop(box)
        cb.save(out_dir / f'zoom-{name}-before.png')
        ca.save(out_dir / f'zoom-{name}-after.png')
        db = np.asarray(cb, dtype=np.float32)
        da = np.asarray(ca, dtype=np.float32)
        d = np.abs(db - da)
        # 99th percentile of per-pixel max-channel absolute difference
        p99 = float(np.percentile(d.max(axis=2), 99))
        print(f'{name:11s} {str(box):>17s} {d.mean():9.3f} {p99:7.2f} {d.max():5.1f}')
        # Also full-frame MAE for reference (not used as pass gate)
        fb = np.asarray(ib, dtype=np.float32)
        fa = np.asarray(ia, dtype=np.float32)
        fd = np.abs(fb - fa)
        print(f'{"":11s} full-frame  MAE={fd.mean():.3f} p99_pixel={np.percentile(fd.max(axis=2),99):.2f} max={fd.max():.1f}')
        # save a side-by-side 2x nearest neighbor image for easy visual inspection
        scale = 2
        w, h = cb.size
        side = Image.new('RGB', (w * scale * 2 + 8, h * scale))
        side.paste(cb.resize((w * scale, h * scale), Image.Resampling.NEAREST), (0, 0))
        side.paste(ca.resize((w * scale, h * scale), Image.Resampling.NEAREST), (w * scale + 8, 0))
        side.save(out_dir / f'zoom-{name}-side-by-side.png')


if __name__ == '__main__':
    main()
