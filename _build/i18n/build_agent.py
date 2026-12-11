"""Builds agent/fr.html and agent/es.html from agent/index.html. Run from repo root after editing Agent Bill."""
import re, sys, importlib
sys.path.insert(0, '_build/i18n')
HEAD = {
 'fr': ('Agent Bill : combien coûtera votre agent Copilot Studio ?', 'Répondez à quelques questions simples et obtenez le coût mensuel de votre agent Copilot Studio, et la façon la moins chère de le payer. Gratuit.',
        'À propos', 'Confidentialité', 'Accessibilité', 'Code source',
        'Microsoft, Copilot et Copilot Studio sont des marques de commerce du groupe de sociétés Microsoft. YouTube est une marque de commerce de Google LLC. Price It Kit est un projet communautaire indépendant.', '/copilot/fr.html'),
 'es': ('Agent Bill: ¿cuánto costará tu agente de Copilot Studio?', 'Responde unas preguntas sencillas y obtén el coste mensual de tu agente de Copilot Studio y la forma más barata de pagarlo. Gratis.',
        'Acerca de', 'Privacidad', 'Accesibilidad', 'Código fuente',
        'Microsoft, Copilot y Copilot Studio son marcas comerciales del grupo de empresas Microsoft. YouTube es una marca comercial de Google LLC. Price It Kit es un proyecto comunitario independiente.', '/copilot/es.html'),
}
src = open('agent/index.html', encoding='utf-8').read()
alts = '<link rel="alternate" hreflang="en" href="https://priceitkit.com/agent/">\n<link rel="alternate" hreflang="fr" href="https://priceitkit.com/agent/fr">\n<link rel="alternate" hreflang="es" href="https://priceitkit.com/agent/es">\n<link rel="alternate" hreflang="x-default" href="https://priceitkit.com/agent/">\n'
if 'hreflang="fr"' not in src:
    src = src.replace('</head>', alts + '</head>', 1)
    open('agent/index.html', 'w', encoding='utf-8').write(src)
SW = '<p class="pk-langs" style="margin:8px 0 0;font-size:14px">{}</p>'
def switch(cur):
    L = [('en', '/agent/', 'English'), ('fr', '/agent/fr', 'Français'), ('es', '/agent/es', 'Español')]
    return SW.format(' · '.join(f'<b>{n}</b>' if c == cur else f'<a href="{h}" hreflang="{c}" lang="{c}">{n}</a>' for c, h, n in L))
if 'pk-langs' not in src:
    src = re.sub(r'(<h1[^>]*>What will your Copilot Studio agent cost\?</h1>)', lambda m: m.group(1) + switch('en'), src, count=1)
    open('agent/index.html', 'w', encoding='utf-8').write(src)
for lang, (title, desc, ab, pr, ac, sc, tm, cop) in HEAD.items():
    T = importlib.import_module('agent_' + lang).T
    s = src
    missing = []
    for a in sorted(T, key=len, reverse=True):
        if a in s:
            s = s.replace(a, T[a])
        else:
            missing.append(a)
    s = s.replace('<html lang="en"', f'<html lang="{lang}"', 1)
    s = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', s, count=1, flags=re.S)
    s = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', s, count=1)
    s = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{title}">', s, count=1)
    s = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{desc}">', s, count=1)
    s = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="https://priceitkit.com/agent/{lang}">', s, count=1)
    s = s.replace(switch('en'), switch(lang))
    s = s.replace('>About</a>', f'>{ab}</a>').replace('>Privacy</a>', f'>{pr}</a>').replace('>Accessibility</a>', f'>{ac}</a>').replace('>Source code</a>', f'>{sc}</a>')
    s = re.sub(r'(<p class="pk-tm"[^>]*>)[^<]*', lambda m: m.group(1) + tm, s, count=1)
    s = s.replace('href="/copilot/"', f'href="{cop}"')
    open(f'agent/{lang}.html', 'w', encoding='utf-8').write(s)
    left = [w for w in re.findall(r'>([^<>{}$]*[A-Za-z]{4,}[^<>{}$]*)<', re.sub(r'<script.*?</script>|<style.*?</style>|<nav.*?</nav>', '', s, flags=re.S)) if re.search(r'\b(the|and|your|with|for|you|per|month)\b', w)]
    print(lang, 'not found:', len(missing), missing[:8], '| english left:', left[:6])
