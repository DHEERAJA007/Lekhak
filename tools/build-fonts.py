import io
import pathlib

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "fonts"
OUT = ROOT / "public" / "fonts"

FONTS = {
    "NotoSans": "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20B9,U+2190-2193,U+2212,U+25CC,U+FEFF,U+FFFD",
    "NotoSansTelugu": "U+0C00-0C7F,U+200C-200D,U+25CC,U+0964-0965",
    "NotoSansDevanagari": "U+0900-097F,U+A8E0-A8FF,U+1CD0-1CFF,U+200C-200D,U+25CC,U+20B9",
}

for name, ranges in FONTS.items():
    font = TTFont(SRC / f"{name}.ttf")
    if "fvar" in font:
        axes = {axis.axisTag for axis in font["fvar"].axes}
        limits = {"wght": (400, 700)}
        if "wdth" in axes:
            limits["wdth"] = 100
        font = instancer.instantiateVariableFont(font, limits)
        buffer = io.BytesIO()
        font.save(buffer)
        buffer.seek(0)
        font = TTFont(buffer)
    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.notdef_outline = True
    options.hinting = False
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=subset.parse_unicodes(ranges))
    subsetter.subset(font)
    font.flavor = "woff2"
    target = OUT / f"{name}.woff2"
    font.save(target)
    print(f"{target.name}: {target.stat().st_size // 1024} KB")
