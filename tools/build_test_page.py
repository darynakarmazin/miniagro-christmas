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


# The demo must not count in the store's analytics: Google Tag Manager, Google Ads (gtag) and
# Binotel call tracking are cut out (anything containing one of these markers), and so is
# the Facebook page widget.
TRACKERS = ("googletagmanager.com", "gtag('config'", "binotel.com")


def strip_trackers(html: str) -> str:
    def drop(m):
        return "" if any(t in m.group(0) for t in TRACKERS) else m.group(0)

    html = re.sub(r"<script\b[^>]*>.*?</script>", drop, html, flags=re.S | re.I)
    html = re.sub(r"<noscript>.*?</noscript>", drop, html, flags=re.S | re.I)
    html = re.sub(r"<link\b[^>]*>", drop, html, flags=re.I)
    # The site's c.js puts a Facebook page widget into #f_fcb_iframe. Without the id it finds
    # nothing; the empty block keeps the size s.css gives that id, so the footer's layout stays.
    fb = '<div id="f_fcb_iframe" class="l-visible"></div>'
    assert html.count(fb) == 1
    html = html.replace(fb, '<div class="l-visible" style="margin:30px auto 0;max-width:300px;width:100%;height:155px"></div>', 1)
    # phone links still call gtag('event', ...) on click: a no-op that sends nothing
    stub = "<!-- test-only: analytics removed, gtag() does nothing -->\n<script>window.dataLayer = []; function gtag() {}</script>\n"
    return html.replace("</head>", stub + "</head>", 1)


def main() -> None:
    with_decor = "--no-decor" not in sys.argv
    with open(SNAPSHOT, encoding="utf-8") as f:
        html = strip_trackers(rewrite(f.read()))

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
        # The page has <base href="https://miniagro.ua/">, so a plain relative "xmas/..." would
        # point at the live site. Build the URLs from this page's own location instead.
        loader = (
            "<script>(function(){var b=location.href.replace(/[^/]*([?#].*)?$/,'')+'xmas/',v='?v='+Date.now();"
            "var l=document.createElement('link');l.rel='stylesheet';l.href=b+'xmas.css'+v;document.head.appendChild(l);"
            "var s=document.createElement('script');s.src=b+'xmas.js'+v;document.head.appendChild(s);})();</script>\n"
        )
        html = html.replace("</head>", loader + "</head>", 1)
        out = "index.html"
    else:
        out = "original.html"

    with open(os.path.join(ROOT, out), "w", encoding="utf-8") as f:
        f.write(banner + html)
    print("written", out)


if __name__ == "__main__":
    main()
