"""Builds the newer tool pages from _build/tools/<slug>.html (body) and <slug>.js.
Run from the repo root: python3 _build/page.py"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from nav import nav

META = {
 'instructions': ('Instructions Checker: score your Copilot Studio agent instructions', 'Paste your Copilot Studio agent instructions and get a score, plain fixes and a cleaner skeleton. Free, runs in your browser.'),
 'clashes': ('Trigger Clash Finder: find Copilot Studio topics that compete', 'Paste trigger phrases or drop an agent export and see which topics compete for the same questions. Free, runs in your browser.'),
 'burn': ('Credit Burn Reader: when will your Copilot Credits run out?', 'Upload your Copilot Credits usage export and see the burn rate, the top agents and the day your credits run out. Free, runs in your browser.'),
 'lab': ('The Lab: new Price It Kit tools and your ideas', 'See which free Copilot tools launch next, suggest a new tool, or ask for a change to one you use.'),
 'impact': ('Impact: how many people Price It Kit has helped', 'Live, anonymous counts of visits, shared results, saved PDFs and ideas sent for the free Price It Kit tools.'),
 'videos': ('Videos: Copilot Studio builds, broken and priced', 'Watch real Copilot Studio builds tested until they break and priced to the cent, plus a daily Microsoft 365 Copilot tip.'),
 'knowledge': ('Knowledge Source Picker: where should your Copilot Studio agent read from?', 'Answer six questions and get the best knowledge source for your Copilot Studio agent, with the limits and set-up steps. Free.'),
}
FAV = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23111318'/%3E%3Cpath d='M9 22l5-5 4 4 6-8' stroke='%233DDC84' stroke-width='3' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='24' cy='13' r='3' fill='%23FF7A1A'/%3E%3C/svg%3E"
FOOT = '''<footer class="f"><div class="wrap">
 <p><b style="color:var(--ink)">BUILD IT. <span style="color:var(--or)">BREAK IT.</span> <span style="color:var(--gr)">PRICE IT.</span></b></p>
 <p>An independent community tool, not affiliated with Microsoft. Limits and prices come from Microsoft's published pages and can change; check them before you rely on them. Made by Paras Dodhia · <a href="https://blog.dodhia.co">The Signal</a>.</p>
 <p><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="https://github.com/mindlabco/priceitkit">Source code</a></p>
 <p class="pk-tm" style="font-size:12px;opacity:.8;margin-top:6px">Microsoft, Copilot and Copilot Studio are trademarks of the Microsoft group of companies. YouTube is a trademark of Google LLC. Price It Kit is an independent community project.</p>
</div></footer>'''

def build(slug):
    title, desc = META[slug]
    body = open(f'_build/tools/{slug}.html', encoding='utf-8').read()
    js = open(f'_build/tools/{slug}.js', encoding='utf-8').read()
    extra = '<script src="/health/jszip.min.js" defer></script>\n' if slug == 'clashes' else ''
    page = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://priceitkit.com/og/{slug}.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://priceitkit.com/{slug}/">
<link rel="icon" href="{FAV}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;650;700;800;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/tool.css">
<link rel="stylesheet" href="/nav.css">
<script src="/share.js"></script>
<script src="/site.js" defer></script>
{extra}</head>
<body>
{nav('/'+slug+'/')}
<main>
{body}
</main>
{FOOT}
<script>
{js}
</script>
</body>
</html>
'''
    os.makedirs(slug, exist_ok=True)
    open(f'{slug}/index.html', 'w', encoding='utf-8').write(page)
    print('built', slug, len(page))

if __name__ == '__main__':
    for s in (sys.argv[1:] or META):
        build(s)
