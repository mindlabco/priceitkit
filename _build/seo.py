"""Adds search labels (JSON-LD), app manifest and theme colour to every page.
Run from the repo root after nav.py and page.py: python3 _build/seo.py"""
import glob, html, json, re

AUTHOR = {"@type": "Person", "name": "Paras Dodhia", "url": "https://blog.dodhia.co"}
TOOLS = {'/copilot/', '/agent/', '/worth/', '/burn/', '/tracker/', '/picker/', '/knowledge/', '/charity/',
         '/agent-card/', '/health/', '/instructions/', '/clashes/', '/testpack/', '/go-live/', '/case/', '/topic-writer/'}
HEAD = ('<link rel="manifest" href="/manifest.webmanifest">\n<link rel="alternate" type="application/rss+xml" title="Price It Kit: what\'s new" href="/feed.xml">\n<meta name="theme-color" content="#111318" media="(prefers-color-scheme: light)">\n'
        '<meta name="theme-color" content="#111318" media="(prefers-color-scheme: dark)">\n<link rel="apple-touch-icon" href="/img/app/icon-180.png">\n')

def text(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s))).strip()

def ld_for(path, s):
    title = text((re.search(r'<title>(.*?)</title>', s, re.S) or [None, ''])[1])
    desc = (re.search(r'<meta name="description" content="([^"]*)"', s) or [None, ''])[1]
    url = 'https://priceitkit.com' + path
    out = []
    if path == '/':
        out.append({"@context": "https://schema.org", "@type": "WebSite", "name": "Price It Kit", "url": url,
                    "description": html.unescape(desc), "inLanguage": "en", "author": AUTHOR})
    elif path in TOOLS or re.match(r'/copilot/(fr|es|hi|zh)', path) or re.match(r'/agent/(fr|es)', path):
        out.append({"@context": "https://schema.org", "@type": "WebApplication", "name": title.split(':')[0].strip(), "url": url,
                    "description": html.unescape(desc), "applicationCategory": "BusinessApplication",
                    "operatingSystem": "Any (runs in a web browser)", "isAccessibleForFree": True,
                    "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "author": AUTHOR})
    elif path.startswith('/guides/') and path != '/guides/':
        out.append({"@context": "https://schema.org", "@type": "Article", "headline": title.split(':')[0].strip(), "url": url,
                    "description": html.unescape(desc), "author": AUTHOR, "dateModified": "2026-12-11"})
    # FAQ from the page's own questions and answers (only what is visible on the page)
    qa = re.findall(r'<details>\s*<summary>(.*?)</summary>\s*<p>(.*?)</p>\s*</details>', s, re.S)
    if len(qa) >= 2:
        out.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": text(q), "acceptedAnswer": {"@type": "Answer", "text": text(a)}} for q, a in qa]})
    return out

for f in sorted(set(glob.glob('*/index.html') + ['index.html'] + glob.glob('copilot/??.html') + glob.glob('agent/??.html') + glob.glob('guides/*/index.html'))):
    s = open(f, encoding='utf-8').read()
    if '<nav class="pk-nav"' not in s and not f.startswith('guides'):
        continue
    path = '/' if f == 'index.html' else '/' + f.replace('index.html', '').replace('.html', '')
    s = re.sub(r'<script type="application/ld\+json" (?:id="pk-ld"|data-pk="ld")>.*?</script>\n?', '', s, flags=re.S)
    ld = ld_for(path, s)
    block = ''.join(f'<script type="application/ld+json" data-pk="ld">{json.dumps(x, ensure_ascii=False).replace("</", "<\\/")}</script>\n' for x in ld)
    if 'application/rss+xml' not in s:
        s = s.replace('</head>', '<link rel="alternate" type="application/rss+xml" title="Price It Kit: what\'s new" href="/feed.xml">\n</head>', 1)
    if 'rel="manifest"' not in s:
        s = s.replace('</head>', HEAD + '</head>', 1)
    s = s.replace('</head>', block + '</head>', 1)
    open(f, 'w', encoding='utf-8').write(s)
    print(f, len(ld))
