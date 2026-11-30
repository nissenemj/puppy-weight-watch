"""Extract the nine age-specific centiles from Salt et al. (2017), Figs 7–11.

Run with NumPy and Pillow. Pass a directory containing the original PLOS TIFFs
named 007.tif through 011.tif. Redirect stdout to salt2017-reference.json.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

WEEK_TICKS = (12, *range(15, 101, 5), 104)
Y_AXIS_TICKS = (
    tuple(range(8)),
    tuple(range(0, 13, 2)),
    (0, 5, 10, 15),
    (0, 10, 20, 30),
    (0, 10, 20, 30, 40),
)


def runs(mask):
    indices = np.flatnonzero(mask)
    return np.split(indices, np.flatnonzero(np.diff(indices) > 1) + 1) if indices.size else []


def centers(mask):
    return np.array([run.mean() for run in runs(mask)])


def read_panel(ink, blue, y_ticks, x):
    # Fit pixel coordinates to labelled axes. The rightmost tick is week 104.
    zero_row = round(centers(ink[:, x + 50 : x + 1200].sum(axis=1) > 950).item())
    x_ticks = centers(ink[zero_row + 9 : zero_row + 23, x - 3 : x + 1660].sum(axis=0) > 9) + x - 3
    y_pixels = centers(ink[: zero_row + 4, x - 22 : x - 9].sum(axis=1) > 11)[::-1]
    x_scale = np.polyfit(WEEK_TICKS, x_ticks, 1)
    y_scale = np.polyfit(y_pixels, y_ticks, 1)
    if max(abs(np.polyval(x_scale, WEEK_TICKS) - x_ticks)) > 0.6:
        raise ValueError("Inconsistent age axis")
    if max(abs(np.polyval(y_scale, y_pixels) - y_ticks)) > 0.01:
        raise ValueError("Inconsistent weight axis")

    # Sample both adjacent columns at each integer week. Curve pixels can
    # head outside the bounding tick by a fraction of a pixel at either end.
    rows = []
    for week in range(WEEK_TICKS[0], WEEK_TICKS[-1] + 1):
        at = np.clip(np.polyval(x_scale, week), np.ceil(x_ticks[0]), np.floor(x_ticks[-1]))
        left, right = int(np.floor(at)), int(np.ceil(at))
        low = centers(blue[:, left])[::-1]
        high = centers(blue[:, right])[::-1]
        if len(low) != 9 or len(high) != 9:
            raise ValueError(f"Expected nine distinct centile lines at week {week}")
        weights = np.polyval(y_scale, low + (high - low) * (at - left))
        rounded = np.round(weights, 2)
        if rounded[0] <= 0 or not np.all(np.diff(rounded) > 0):
            raise ValueError(f"Invalid centile order at week {week}")
        rows.append(rounded.tolist())
    return rows


def read_figure(filename, y_ticks):
    pixels = np.asarray(Image.open(filename).convert("RGB"))
    ink = pixels.max(axis=2) < 65
    blue = (pixels[:, :, 2] > 150) & (pixels[:, :, 0] < 110) & (pixels[:, :, 1] < 110)
    axes = centers(ink[200:-400].sum(axis=0) > 2000)
    if len(axes) != 2:
        raise ValueError(f"Expected two panels in {filename}")
    # The headings printed on all five figures say (a) Female, (b) Male.
    return [read_panel(ink, blue, y_ticks, round(axis)) for axis in axes]


def main(directory):
    figures = [read_figure(directory / f"{i:03}.tif", y) for i, y in enumerate(Y_AXIS_TICKS, 7)]
    print("{")
    for index, sex in enumerate(("female", "male")):
        print(f'  "{sex}": [')
        for category, panels in enumerate(figures):
            print("    [")
            print(",\n".join("      " + json.dumps(row) for row in panels[index]))
            print("    ]" + ("," if category < len(figures) - 1 else ""))
        print("  ]" + ("," if index == 0 else ""))
    print("}")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
