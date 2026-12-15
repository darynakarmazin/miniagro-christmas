"""Pack the header fix as its own OpenCart OCMOD: dist/miniagro-header-fix.ocmod.zip

At window widths 1440-1499 px the site's header doesn't fit in one row: s.css tightens the header
spacing only up to 1439 px. This modification adds the same spacing for 1440-1499 px: a small CSS
file in the theme's stylesheet folder, linked before </head> (the ocStore 2.3 installer needs an
upload/ folder, so the rules travel as a file). It is independent of the New Year decor, so it stays
after the holidays; remove it once the site's own s.css has the fix.

Usage: python3 -I tools/build_header_fix.py [version]
"""
import os
import sys
import time
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist")
CSS_PATH = "catalog/view/theme/default/stylesheet/miniagro-header-fix.css"

# the rules of s.css "@media (max-width: 1439px)" that concern the header
CSS = """/* miniagro header fix: header in one row at 1440-1499 px (s.css tightens it only up to 1439 px) */
@media screen and (min-width: 1440px) and (max-width: 1499px) {
  .hte, .hti, .htp, .hts { margin-right: 17px; }
  .hm a { margin: 0 12px; }
  .haccount, .hcheckout, .hcompare, .hsearch { padding: 0 10px; }
}
"""


def install_xml(version: str) -> str:
    tag = f'<link href="{CSS_PATH}?v={version}" rel="stylesheet">\n'
    files = ""
    for path in ("catalog/view/theme/*/template/common/header.twig",
                 "catalog/view/theme/*/template/common/header.tpl"):
        files += f"""  <file path="{path}" error="skip">
    <operation error="skip">
      <search><![CDATA[</head>]]></search>
      <add position="before"><![CDATA[{tag}]]></add>
    </operation>
  </file>
"""
    return f"""<?xml version="1.0" encoding="utf-8"?>
<modification>
  <name>miniagro header fix</name>
  <code>miniagro_header_fix</code>
  <version>{version}</version>
  <author>miniagro.ua</author>
  <link>https://miniagro.ua/</link>
{files}</modification>
"""


def main() -> None:
    version = sys.argv[1] if len(sys.argv) > 1 else time.strftime("%Y%m%d")
    os.makedirs(DIST, exist_ok=True)
    out = os.path.join(DIST, "miniagro-header-fix.ocmod.zip")
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("install.xml", install_xml(version))
        z.writestr(f"upload/{CSS_PATH}", CSS)
    print("written", os.path.relpath(out, ROOT), "version", version)


if __name__ == "__main__":
    main()
