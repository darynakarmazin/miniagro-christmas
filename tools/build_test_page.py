"""Build a local test copy of the miniagro.ua homepage.

Takes the saved HTML snapshot, rewrites relative asset URLs to https://miniagro.ua/
(so styles, scripts and images still load from the live site) and, optionally,
injects our holiday decor files from ./xmas/.

Usage:
  python3 -I tools/build_test_page.py               -> index.html (with decor, if xmas/ files exist)
  python3 -I tools/build_test_page.py --no-decor    -> original.html (clean copy for comparison)
"""
import os
import re
import sys

ORIGIN = "https://miniagro.ua"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SNAPSHOT = os.path.join(ROOT, "source", "home.snapshot.html")


def absolutize(url: str) -> str:
    if re.match(r"^(?:[a-z]+:|//|#|data:)", url, re.I) or url == "":
        return url
    if url.startswith("/"):
        return ORIGIN + url
    return ORIGIN + "/" + url


def rewrite(html: str) -> str:
    # src / href / data-src / action / poster attributes
    html = re.sub(
        r'(\s(?:src|href|data-src|action|poster)=)(["\'])(.*?)\2',
        lambda m: m.group(1) + m.group(2) + absolutize(m.group(3)) + m.group(2),
        html,
    )
    # url(...) inside inline <style> and style="" attributes
    html = re.sub(
        r'url\((["\']?)([^)"\']+)\1\)',
        lambda m: "url(" + m.group(1) + absolutize(m.group(2)) + m.group(1) + ")",
        html,
    )
    return html


def main() -> None:
    with_decor = "--no-decor" not in sys.argv
    with open(SNAPSHOT, encoding="utf-8") as f:
        html = rewrite(f.read())

    banner = "<!-- LOCAL TEST COPY of miniagro.ua homepage. Assets load from the live site. -->\n"

    # TEST-ONLY: the live site's web fonts are blocked cross-origin (no CORS headers),
    # so load the same fonts from public CDNs to keep the header layout identical.
    fonts = (
        "<!-- test-only: keep this copy out of search engines (duplicate of miniagro.ua) -->\n"
        '<meta name="robots" content="noindex, nofollow">\n'
        "<!-- test-only fonts (not for production) -->\n"
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@300..800&display=swap">\n'
        '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/font-awesome@4.7.0/css/font-awesome.min.css">\n'
    )
    html = html.replace("</head>", fonts + "</head>", 1)
    if with_decor:
        css = '<link rel="stylesheet" href="xmas/xmas.css">\n' if os.path.exists(os.path.join(ROOT, "xmas", "xmas.css")) else ""
        js = '<script src="xmas/xmas.js" defer></script>\n' if os.path.exists(os.path.join(ROOT, "xmas", "xmas.js")) else ""
        html = html.replace("</head>", css + "</head>", 1) if "</head>" in html else css + html
        html = html.replace("</body>", js + "</body>", 1) if "</body>" in html else html + js
        out = "index.html"
    else:
        out = "original.html"

    with open(os.path.join(ROOT, out), "w", encoding="utf-8") as f:
        f.write(banner + html)
    print("written", out)


if __name__ == "__main__":
    main()
