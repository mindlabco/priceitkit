"""Writes the shared grouped menu, head scripts and footer into every page.
Run from the repo root: python3 _build/nav.py"""
import re, glob, html

GROUPS = [
 ('build', '#3cc47d', {'en':'Build it','fr':'Construire','es':'Crear','hi':'बनाएँ','zh':'构建'}),
 ('break', '#f0438a', {'en':'Break it','fr':'Tester','es':'Probar','hi':'परखें','zh':'测试'}),
 ('price', '#ff8a3d', {'en':'Price it','fr':'Chiffrer','es':'Calcular','hi':'कीमत','zh':'定价'}),
]
I = {  # small line icons, 24x24
 'picker':'<path d="M4 6h16M4 12h11M4 18h7"/><circle cx="19" cy="17" r="3"/>',
 'knowledge':'<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 8h5"/>',
 'charity':'<path d="M12 21s-7-4.3-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.7-7 10-7 10z"/>',
 'card':'<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.5" cy="11" r="2"/><path d="M14 10h4M14 14h3"/>',
 'health':'<path d="M3 12h4l2-5 4 10 3-7 2 2h3"/>',
 'instr':'<path d="M5 4h10l4 4v12H5z"/><path d="M9 12l2 2 4-4"/>',
 'clash':'<path d="M7 7l10 10M17 7 7 17"/><circle cx="12" cy="12" r="9"/>',
 'test':'<path d="M9 3h6M10 3v6L5 19a1 1 0 0 0 1 2h12a1 1 0 0 0 1-2l-5-10V3"/>',
 'licence':'<circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 11l2 2 4-4"/>',
 'agent':'<path d="M5 3h14v18l-2.3-1.5L14.3 21 12 19.5 9.7 21l-2.4-1.5L5 21z"/><path d="M9 8h6M9 12h6"/>',
 'worth':'<path d="M12 4v16M6 20h12M4 8h16"/><path d="M4 8l-2 5h4zM20 8l-2 5h4z"/>',
 'burn':'<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
 'tracker':'<path d="M4 18l5-5 4 3 7-9"/>',
 'golive':'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
 'topicw':'<path d="M4 6h16M4 10h10"/><path d="M4 14h7"/><path d="M14 20l1-4 5-5 3 3-5 5z"/>',
 'case':'<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
}
TOOLS = {
 'build':[('/picker/','picker','Use cases','Which agent to build first',0),
          ('/knowledge/','knowledge','Knowledge picker','Where your agent should read from',1),
          ('/charity/','charity','Charity kit','A free helper agent for a charity',0),
          ('/agent-card/','card','Agent card','Show who runs your agent',0),
          ('/topic-writer/','topicw','Topic descriptions','Clear descriptions that don\'t overlap',1)],
 'break':[('/health/','health','Health check','Check an exported agent',0),
          ('/instructions/','instr',"Instructions checker","Score your agent's instructions",1),
          ('/clashes/','clash','Trigger clashes','Find topics that compete',1),
          ('/testpack/','test','Test pack','Test questions with answers',0),
          ('/go-live/','golive','Go-live checklist','Ready to launch? Sign it off',1)],
 'price':[('/copilot/','licence','Copilot licence','Free Chat or the paid licence?',0),
          ('/agent/','agent','Agent cost','Monthly cost of one agent',0),
          ('/worth/','worth','Worth it?','Time saved against the cost',0),
          ('/burn/','burn','Credit burn','When your credits run out',1),
          ('/case/','case','Business case','A short case to get it approved',1),
          ('/tracker/','tracker','Tracker','Did it deliver after launch?',0),
          ('/copilot/report.html','worth','Spend report','What teams like yours spend',0)],
}
NAMES = {
 'fr':{'/copilot/':'Licence Copilot','/agent/':"Coût d'un agent",'/health/':'Bilan de santé','/charity/':'Kit caritatif','/agent-card/':'Fiche agent','/picker/':'Cas d’usage','/worth/':'Rentable ?','/tracker/':'Suivi','/testpack/':'Pack de tests','/knowledge/':'Choix des sources','/instructions/':'Vérif. des instructions','/clashes/':'Conflits de déclencheurs','/burn/':'Consommation de crédits'},
 'es':{'/copilot/':'Licencia de Copilot','/agent/':'Costo de un agente','/health/':'Chequeo','/charity/':'Kit para ONG','/agent-card/':'Ficha del agente','/picker/':'Casos de uso','/worth/':'¿Vale la pena?','/tracker/':'Seguimiento','/testpack/':'Pack de pruebas','/knowledge/':'Fuentes de conocimiento','/instructions/':'Revisar instrucciones','/clashes/':'Choques de frases','/burn/':'Consumo de créditos'},
 'hi':{'/copilot/':'Copilot लाइसेंस','/agent/':'एजेंट की लागत','/health/':'हेल्थ चेक','/charity/':'चैरिटी किट','/agent-card/':'एजेंट कार्ड','/picker/':'उपयोग के मामले','/worth/':'फ़ायदेमंद?','/tracker/':'ट्रैकर','/testpack/':'टेस्ट पैक','/knowledge/':'ज्ञान स्रोत','/instructions/':'निर्देश जाँच','/clashes/':'ट्रिगर टकराव','/burn/':'क्रेडिट खपत'},
 'zh':{'/copilot/':'Copilot 许可证','/agent/':'智能体成本','/health/':'健康检查','/charity/':'公益工具包','/agent-card/':'智能体名片','/picker/':'用例','/worth/':'值得吗？','/tracker/':'跟踪','/testpack/':'测试包','/knowledge/':'知识来源','/instructions/':'指令检查','/clashes/':'触发词冲突','/burn/':'额度消耗'},
}
UI = {'en':('Share','PDF','Menu','Dark mode','More contrast','Price my agent','New'),
      'fr':('Partager','PDF','Menu','Mode sombre','Plus de contraste','Chiffrer mon agent','Nouveau'),
      'es':('Compartir','PDF','Menú','Modo oscuro','Más contraste','Calcular mi agente','Nuevo'),
      'hi':('शेयर','PDF','मेन्यू','डार्क मोड','ज़्यादा कंट्रास्ट','मेरे एजेंट की कीमत','नया'),
      'zh':('分享','PDF','菜单','深色模式','更高对比度','为我的智能体定价','新')}
SV = lambda p: f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{p}</svg>'
ICON_SHARE = SV('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>')
ICON_PDF = SV('<path d="M6 9V3h12v6M6 18H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-2"/><path d="M6 14h12v7H6z"/>')
ICON_MOON = SV('<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>')
ICON_CON = SV('<circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>')
ICON_MENU = SV('<path d="M4 7h16M4 12h16M4 17h16"/>')

def nav(current, lang='en'):
    sh, pdf, menu, dark, con, cta, new = UI[lang]
    out = ['<nav class="pk-nav" aria-label="Site">',
           ('<a class="pk-home" href="/"' + (' aria-current="page"' if current == '/' else '') + '><span class="pk-dot"></span>Price It Kit</a>'),
           '<div class="pk-menu" id="pk-menu">']
    for gid, col, gname in GROUPS:
        out.append(f'<div class="pk-g" style="--gc:{col}"><button class="pk-gb" type="button" aria-expanded="false" aria-controls="pk-p-{gid}"><i></i>{gname[lang]}</button><div class="pk-panel" id="pk-p-{gid}">')
        for href, ic, name, desc, isnew in TOOLS[gid]:
            nm = NAMES.get(lang, {}).get(href, name)
            ac = ' aria-current="page"' if href == current else ''
            tag = f'<span class="pk-new">{new}</span>' if isnew else ''
            small = f'<small>{html.escape(desc)}</small>' if lang == 'en' else ''
            out.append(f'<a href="{href}"{ac}><span class="pk-ic">{SV(I[ic])}</span><b>{html.escape(nm)}{tag}</b>{small}</a>')
        out.append('</div></div>')
    lab = {'en':'Lab','fr':'Labo','es':'Lab','hi':'लैब','zh':'实验室'}[lang]
    vids = {'en':'Videos','fr':'Vidéos','es':'Vídeos','hi':'वीडियो','zh':'视频'}[lang]
    out.append('<a class="pk-gb pk-lab" href="/videos/"' + (' aria-current="page"' if current == '/videos/' else '') + '><i style="background:#ff8a3d"></i>' + vids + '</a>')
    gd = {'en':'Guides','fr':'Guides','es':'Guías','hi':'गाइड','zh':'指南'}[lang]
    out.append('<a class="pk-gb pk-lab" href="/guides/"' + (' aria-current="page"' if current.startswith('/guides/') else '') + '><i style="background:#f0438a"></i>' + gd + '</a>')
    out.append('<a class="pk-gb pk-lab" href="/lab/"' + (' aria-current="page"' if current == '/lab/' else '') + '><i style="background:#3cc47d"></i>' + lab + '</a>')
    blog = {'en':'Blog','fr':'Blog','es':'Blog','hi':'ब्लॉग','zh':'博客'}[lang]
    out.append('<a class="pk-gb pk-lab pk-blog" href="https://blog.dodhia.co/?utm_source=priceitkit&amp;utm_medium=nav" title="The Signal blog (opens blog.dodhia.co)"><i style="background:#3cc47d"></i>' + blog + ' <span aria-hidden="true">↗</span></a>')
    out.append(f'<div class="pk-disp"><button type="button" data-act="theme" aria-pressed="false">{dark}</button><button type="button" data-act="contrast" aria-pressed="false">{con}</button></div>')
    out.append('</div>')
    out.append(f'<div class="pk-tools"><button class="pk-tb" type="button" data-act="share" aria-label="{sh}" title="{sh}">{ICON_SHARE}<span class="pk-lbl">{sh}</span></button>'
               f'<button class="pk-tb" type="button" data-act="pdf" aria-label="{pdf}" title="{pdf}">{ICON_PDF}<span class="pk-lbl">{pdf}</span></button>'
               f'<button class="pk-tb" type="button" data-act="theme" aria-pressed="false" aria-label="{dark}" title="{dark}">{ICON_MOON}</button>'
               f'<button class="pk-tb" type="button" data-act="contrast" aria-pressed="false" aria-label="{con}" title="{con}">{ICON_CON}</button>'
               f'<a class="pk-cta" href="/agent/">{cta}</a>'
               f'<button class="pk-tb pk-burger" type="button" aria-expanded="false" aria-controls="pk-menu">{ICON_MENU}<span>{menu}</span></button></div>')
    out.append('</nav>')
    return ''.join(out)

if __name__ == '__main__':
    pages = sorted(set(glob.glob('*/index.html') + ['index.html'] + glob.glob('copilot/??.html') + glob.glob('agent/??.html')))
    for f in pages:
        if f.startswith('_'): continue
        s = open(f, encoding='utf-8').read()
        if '<nav class="pk-nav"' not in s:
            print('skip (no nav)', f); continue
        lang = 'en'
        m = re.match(r'(?:copilot|agent)/(fr|es|hi|zh)\.html', f)
        if m: lang = m.group(1)
        cur = '/' if f == 'index.html' else '/' + f.split('/')[0] + '/'
        s = re.sub(r'<nav class="pk-nav".*?</nav>', lambda _: nav(cur, lang), s, count=1, flags=re.S)
        if '/share.js' not in s:
            s = s.replace('<link rel="stylesheet" href="/nav.css">', '<link rel="stylesheet" href="/nav.css">\n<script src="/share.js"></script>\n<script src="/site.js" defer></script>', 1)
        if '/share.js' not in s:
            s = s.replace('</head>', '<link rel="stylesheet" href="/nav.css">\n<script src="/share.js"></script>\n<script src="/site.js" defer></script>\n</head>', 1)
        open(f, 'w', encoding='utf-8').write(s)
        print('ok', f, lang)
