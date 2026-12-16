"""Dựng lại app/fonts/Roboto-latin-vietnamese.woff2 từ file Roboto gốc của google/fonts.

Cách chạy (xem app/fonts/README.md):
    python3 -m venv .venv-font && .venv-font/bin/pip install fonttools==4.69.1 brotli==1.2.1
    .venv-font/bin/python app/fonts/build-roboto.py "Roboto[wdth,wght].ttf" app/fonts/Roboto-latin-vietnamese.woff2

Làm đúng như Google Fonts làm với bản phục vụ: cố định trục wdth = 100, giữ trục wght (100–900),
cắt theo các subset latin + latin-ext + vietnamese, giữ mọi OpenType feature và hinting.
"""

import io
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

# unicode-range của subset latin, latin-ext, vietnamese trong CSS css2 của Google Fonts (Roboto v51),
# cộng thêm khối toán tử (Roboto chỉ có vài ký tự như ≈ ≤ ≥ ≠, site có dùng).
RANGES = """
U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329,
U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD,
U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F,
U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF,
U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301,
U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB,
U+2200-22FF
"""


def codepoints(ranges: str) -> set[int]:
    result: set[int] = set()
    for part in ranges.replace("\n", " ").split(","):
        part = part.strip().removeprefix("U+")
        if not part:
            continue
        start, _, end = part.partition("-")
        result.update(range(int(start, 16), int(end or start, 16) + 1))
    return result


def main(src: str, out: str) -> None:
    font = instancer.instantiateVariableFont(TTFont(src, lazy=False, recalcTimestamp=False), {"wdth": 100})
    # Nạp lại sau khi instancing: subsetter cần bảng gvar đã giải nén đầy đủ.
    buf = io.BytesIO()
    font.save(buf)
    buf.seek(0)
    font = TTFont(buf, lazy=False, recalcTimestamp=False)

    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    options.notdef_outline = True
    options.hinting = True
    options.flavor = "woff2"

    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=codepoints(RANGES))
    subsetter.subset(font)
    font.flavor = "woff2"
    # Giữ head.modified của file gốc để chạy lại cho ra đúng từng byte.
    font.recalcTimestamp = False
    font.save(out)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
