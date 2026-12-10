"""Pack the decor as an OpenCart OCMOD extension: dist/miniagro-xmas.ocmod.zip

Contents:
  install.xml                                  adds the CSS + JS tags before </head> of the header template
                                               (header.twig for OpenCart 3, header.tpl for OpenCart 2)
  upload/catalog/view/theme/default/xmas/...   xmas.js, xmas.css, img/*.svg

Usage: python3 -I tools/build_ocmod.py [version]      (version goes into ?v= for cache busting)
"""
import os
import sys
import time
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "xmas")
DIST = os.path.join(ROOT, "dist")
THEME_DIR = "catalog/view/theme/default/xmas"


def install_xml(version: str) -> str:
    tags = (
        f'<link href="{THEME_DIR}/xmas.css?v={version}" rel="stylesheet">\n'
        f'<script src="{THEME_DIR}/xmas.js?v={version}" defer></script>\n'
    )
    files = ""
    for path in ("catalog/view/theme/*/template/common/header.twig",
                 "catalog/view/theme/*/template/common/header.tpl"):
        files += f"""  <file path="{path}" error="skip">
    <operation error="skip">
      <search><![CDATA[</head>]]></search>
      <add position="before"><![CDATA[{tags}]]></add>
    </operation>
  </file>
"""
    return f"""<?xml version="1.0" encoding="utf-8"?>
<modification>
  <name>miniagro New Year decor</name>
  <code>miniagro_xmas</code>
  <version>{version}</version>
  <author>miniagro.ua</author>
  <link>https://miniagro.ua/</link>
{files}</modification>
"""


def main() -> None:
    version = sys.argv[1] if len(sys.argv) > 1 else time.strftime("%Y%m%d")
    os.makedirs(DIST, exist_ok=True)
    out = os.path.join(DIST, "miniagro-xmas.ocmod.zip")
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("install.xml", install_xml(version))
        for base, _dirs, names in os.walk(SRC):
            for name in sorted(names):
                if name.startswith("."):
                    continue
                full = os.path.join(base, name)
                rel = os.path.relpath(full, SRC).replace(os.sep, "/")
                z.write(full, f"upload/{THEME_DIR}/{rel}")
    print("written", os.path.relpath(out, ROOT), "version", version)


if __name__ == "__main__":
    main()
