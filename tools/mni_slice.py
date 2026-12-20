#!/usr/bin/env python3
"""Write the brain slice that the figures paint: src/assets/brain-slice.png
and src/lib/brain-slice.ts.

The slice is cut from the MNI ICBM 2009c template (nonlinear, symmetric),
an average of 152 adult brains with a map of each tissue:

    Copyright (C) 1993-2004 Louis Collins, McConnell Brain Imaging Centre,
    Montreal Neurological Institute, McGill University. Permission to use,
    copy, modify, and distribute this software and its documentation for
    any purpose and without fee is hereby granted, provided that the above
    copyright notice appear in all copies. The authors and McGill
    University make no representations about the suitability of this
    software for any purpose. It is provided "as is" without express or
    implied warranty.

Get mni_icbm152_nlin_sym_09c_nifti.zip from
https://packages.bic.mni.mcgill.ca/mni-models/icbm152/, unzip it, then

    python3 tools/mni_slice.py path/to/mni_icbm152_nlin_sym_09c

with numpy, nibabel and pillow installed. The template stays out of this
repository.

The PNG holds tissue fractions, not grey levels, so a figure can paint the
slice for any timing: its top half has grey matter in red, white matter in
green and CSF in blue; its bottom half has fat (the scalp) in red and oedema
in green. Each is
0 to 255 for 0 to 100 % of the pixel. Bone and air are what is left, and
give no signal.

The oedema is not in the template: it is added here, for chapter 5, as a
patch in the frontal white matter of the patient's left. Like the
vasogenic oedema around a tumour, it spreads through the white matter and
spares the cortex, so its map is the white matter's fraction times a soft,
irregular blob; that fraction of white matter becomes oedema. Figures that
do not show it paint it as white matter.

The slice is axial, 12 mm above the MNI origin: the frontal horns of the
lateral ventricles, the caudate, the putamen and the thalamus. It is in the
radiological view, as a scanner shows it: seen from the feet, front at the
top, the patient's right on the image's left. Two pixels per millimetre.
"""

import json
import sys
from pathlib import Path

import nibabel as nib
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PNG = ROOT / "src" / "assets" / "brain-slice.png"
TS = ROOT / "src" / "lib" / "brain-slice.ts"
Z = 12  # mm, MNI
SCALE = 2  # pixels per millimetre
NAME = "mni_icbm152_{}_tal_nlin_sym_09c{}.nii"

# Label anchors, in MNI millimetres. MNI's x grows towards the patient's
# right, which the radiological view puts on the image's left: the figure
# names these from the image's right, so on the patient's left side.
ANCHORS = {
    "caudate": (-14, 12),
    "putamen": (-27, 2),
    "thalamus": (-11, -16),
    "horn": (5, 14),
    "white": (-22, 30),
}
OEDEMA = (-27, 24)  # mm, MNI: centre of the patch
OEDEMA_R = 15  # mm, mean radius


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    d = Path(sys.argv[1])
    load = lambda kind, extra="": nib.load(d / NAME.format(kind, extra))
    t1img = load("t1")
    affine = t1img.affine
    k = int(round((np.linalg.inv(affine) @ [0, 0, Z, 1])[2]))
    take = lambda img: np.asarray(img.dataobj)[:, :, k].astype(float)
    t1, gm, wm, csf = take(t1img), take(load("gm")), take(load("wm")), take(load("csf"))
    mask = take(load("t1", "_mask")) > 0.5

    # Outside the brain: the bright ring of the scalp is fat, the dark one
    # inside it bone, the rest air.
    lo, hi = np.percentile(t1[mask], 5), np.percentile(t1[mask], 60)
    fat = np.where(mask, 0, np.clip((t1 - lo) / (hi - lo), 0, 1))
    total = gm + wm + csf
    over = np.maximum(total, 1)
    gm, wm, csf = gm / over, wm / over, csf / over

    # Voxel (i, j) to image: rows from the front; columns from the patient's
    # right, which has the largest x when the affine's x step is positive.
    flip = affine[0, 0] > 0
    to_img = lambda a: np.fliplr(np.flipud(a.T)) if flip else np.flipud(a.T)
    # The oedema: an irregular blob, soft at its edge, through the white matter.
    xs = affine[0, 3] + np.arange(t1.shape[0])[:, None]
    ys = affine[1, 3] + np.arange(t1.shape[1])[None, :]
    dx, dy = xs - OEDEMA[0], ys - OEDEMA[1]
    ang = np.arctan2(dy, dx)
    radius = OEDEMA_R * (1 + 0.22 * np.sin(3 * ang + 0.7) + 0.14 * np.cos(5 * ang + 2.1) + 0.08 * np.sin(8 * ang))
    blob = 1 / (1 + np.exp((np.hypot(dx, dy) - radius) / 2.2))
    oedema = wm * blob
    maps = [to_img(a) for a in (gm, wm, csf, fat, oedema)]

    # Crop to the head, with a margin.
    head = (maps[3] > 0.05) | (to_img(total) > 0.05)
    rows, cols = np.where(head)
    r0, r1 = rows.min() - 4, rows.max() + 5
    c0, c1 = cols.min() - 4, cols.max() + 5
    maps = [m[r0:r1, c0:c1] for m in maps]
    h, w = maps[0].shape

    up = lambda a: np.asarray(
        Image.fromarray((a * 255).round().astype(np.uint8)).resize((w * SCALE, h * SCALE), Image.BICUBIC)
    )
    top = np.dstack([up(maps[0]), up(maps[1]), up(maps[2])])
    bottom = np.dstack([up(maps[3]), np.minimum(up(maps[4]), top[..., 1]), np.zeros_like(top[..., 0])])
    PNG.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(np.vstack([top, bottom]).astype(np.uint8), "RGB").save(PNG, optimize=True)

    # MNI millimetres to image millimetres (origin at the crop's top left).
    i0, j0 = affine[0, 3], affine[1, 3]

    def where(x, y):
        i, j = x - i0, y - j0  # voxel indices, 1 mm voxels
        row = (t1.shape[1] - 1 - j) - r0
        col = ((t1.shape[0] - 1 - i) if flip else i) - c0
        return [round(float(col) + 0.5, 1), round(float(row) + 0.5, 1)]

    # Outer layers, on the image's left, found along one row from the edge:
    # the middle of the bright ring of scalp fat, then the middle of the dark
    # band of bone inside it, then the first millimetre of cortex.
    def layers(y_mm):
        row = int(round(where(0, y_mm)[1]))
        fat_row = maps[3][row]
        brain_row = maps[0][row] + maps[1][row] + maps[2][row]
        start = int(np.argmax(fat_row > 0.3))
        ring = start + int(np.argmax(fat_row[start : start + 10]))
        inside = ring + int(np.argmax(fat_row[ring:] < 0.15))
        brain = int(np.argmax(brain_row > 0.5))
        gm_edge = int(np.argmax(maps[0][row] > 0.5))
        return ring + 0.5, (inside + brain) / 2 + 0.5, gm_edge + 1.5, row + 0.5

    anchors = {name: where(*xy) for name, xy in ANCHORS.items()}
    anchors["oedema"] = where(*OEDEMA)
    ring, _, _, row = layers(40)
    anchors["scalp"] = [ring, row]
    _, bone, _, row = layers(20)
    anchors["skull"] = [bone, row]
    _, _, cortex, row = layers(-40)
    anchors["cortex"] = [cortex, row]

    meta = {"width": w, "height": h, "scale": SCALE, "z": Z, "anchors": anchors}
    TS.write_text(
        "// Generated by tools/mni_slice.py from the MNI ICBM 2009c template;\n"
        "// do not edit by hand. Image millimetres, radiological view.\n"
        "export const BRAIN_SLICE = " + json.dumps(meta, indent=2) + " as const;\n"
    )
    print(f"{PNG.name}: {w * SCALE}x{h * SCALE * 2} px, {PNG.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
