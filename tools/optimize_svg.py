"""Minify the Openclipart fir-branch SVG: drop metadata/editor namespaces, round coordinates.

Usage: python3 -I tools/optimize_svg.py source/fir-branch-openclipart-173819.svg xmas/img/fir-branch.svg [--no-cones]
"""
import re
import sys
import xml.etree.ElementTree as ET

SVG_NS = "http://www.w3.org/2000/svg"
ET.register_namespace("", SVG_NS)

NUM = re.compile(r"-?(?:\d+\.\d*|\.\d+|\d+)(?:e-?\d+)?")


def round_num(m: re.Match) -> str:
    v = round(float(m.group(0)), 1)
    s = f"{v:.1f}".rstrip("0").rstrip(".")
    # keep the sign of "-0": in path data the minus also separates numbers
    if m.group(0).startswith("-") and not s.startswith("-"):
        s = "-" + s
    return s or "0"


def compact_path(d: str) -> str:
    d = NUM.sub(round_num, d)
    d = re.sub(r"\s+", " ", d)
    d = re.sub(r" ?([a-zA-Z]) ?", r"\1", d)
    d = re.sub(r" -", "-", d)
    d = re.sub(r",-", "-", d)
    return d.strip()


def main(src: str, dst: str) -> None:
    tree = ET.parse(src)
    root = tree.getroot()
    keep = {"viewBox"}
    for attr in list(root.attrib):
        if attr not in keep:
            del root.attrib[attr]

    drop_cones = "--no-cones" in sys.argv

    def walk(el):
        for child in list(el):
            tag = child.tag.split("}")[-1]
            if drop_cones and child.attrib.get("id") == "cones":
                el.remove(child)
                continue
            if not child.tag.startswith("{" + SVG_NS) or tag in ("metadata", "title", "desc"):
                el.remove(child)
                continue
            for attr in list(child.attrib):
                if "}" in attr or attr in ("id",):
                    del child.attrib[attr]
            if "d" in child.attrib:
                child.attrib["d"] = compact_path(child.attrib["d"])
            walk(child)

    walk(root)
    out = ET.tostring(root, encoding="unicode")
    out = re.sub(r">\s+<", "><", out)
    with open(dst, "w", encoding="utf-8") as f:
        f.write("<!-- Fir branch with cones, Openclipart #173819, CC0 / Public Domain -->\n" + out)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
