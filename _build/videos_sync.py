"""Keeps videos/videos.json and img/yt/<id>.jpg in step with the YouTube channel.
Runs in GitHub Actions (.github/workflows/videos-sync.yml). Reads the channel's public RSS feed
(latest 15 videos) and keeps every video it has seen before. Thumbnails are YouTube's own images,
saved unaltered, so visitors don't contact YouTube until they press play."""
import json, os, re, urllib.request, xml.etree.ElementTree as ET

CHANNEL = 'UCFiRpU5xbnfX-CkaYZa9eqw'
SEED = ['jZvSzJFJQwU']          # older videos that have dropped out of the feed
HIDE = set()                    # video ids never to show (for example one with company branding)
NS = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015', 'm': 'http://search.yahoo.com/mrss/'}
OUT = 'videos/videos.json'

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'priceitkit-videos-sync'})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read()

def kind(title, link):
    if '/shorts/' in link or '#Shorts' in title:
        return 'tip' if re.search(r'Copilot Tip \d+/365', title) else 'short'
    return 'episode'

def blurb(desc):
    # The first real sentence of the description, without links or "Subscribe..." lines.
    t = re.sub(r'[^.:!?\n]*:\s*https?://\S+', ' ', desc)
    t = re.sub(r'https?://\S+', ' ', t)
    t = re.sub(r'\s+', ' ', t).strip()
    for s in re.split(r'(?<=[.!?])\s+', t):
        if len(s) > 25 and not re.match(r'(All episodes|Subscribe|Free solution|Full build)', s):
            return s[:220]
    return ''

def webp(path):
    """Same picture in a lighter file format, for faster pages. Pixels are not changed."""
    out = path[:-4] + '.webp'
    if os.path.exists(out):
        return
    try:
        from PIL import Image
        Image.open(path).save(out, 'WEBP', quality=82, method=6)
    except Exception:
        pass

def thumb(vid, k):
    os.makedirs('img/yt', exist_ok=True)
    path = f'img/yt/{vid}.jpg'
    if os.path.exists(path):
        webp(path)
        return True
    names = ['oardefault', 'hqdefault'] if k in ('short', 'tip') else ['maxresdefault', 'hqdefault']
    for n in names:
        try:
            data = get(f'https://i.ytimg.com/vi/{vid}/{n}.jpg')
            if len(data) > 2000:
                open(path, 'wb').write(data)
                webp(path)
                return True
        except Exception:
            pass
    return False

def main():
    items = {}
    if os.path.exists(OUT):
        for v in json.load(open(OUT))['items']:
            items[v['id']] = v
    feed = ET.fromstring(get(f'https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL}'))
    for e in feed.findall('a:entry', NS):
        vid = e.find('yt:videoId', NS).text
        title = e.find('a:title', NS).text or ''
        link = e.find('a:link', NS).get('href')
        g = e.find('m:group', NS)
        desc = (g.find('m:description', NS).text or '') if g is not None else ''
        stats = g.find('m:community/m:statistics', NS) if g is not None else None
        v = items.get(vid, {})
        v.update({'id': vid, 'title': title, 'kind': kind(title, link), 'published': e.find('a:published', NS).text[:10],
                  'blurb': blurb(desc),
                  'views': int(stats.get('views')) if stats is not None else v.get('views', 0)})
        items[vid] = v
    for vid in SEED:
        if vid not in items:
            try:
                o = json.loads(get(f'https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={vid}&format=json'))
                items[vid] = {'id': vid, 'title': o['title'], 'kind': 'episode', 'published': '', 'blurb': '', 'views': 0}
            except Exception as ex:
                print('seed failed', vid, ex)
    out = []
    for vid, v in items.items():
        if vid in HIDE:
            continue
        v['thumb'] = thumb(vid, v['kind'])
        out.append(v)
    out.sort(key=lambda v: v.get('published') or '0000', reverse=True)
    os.makedirs('videos', exist_ok=True)
    json.dump({'channel': CHANNEL, 'items': out}, open(OUT, 'w'), indent=1, ensure_ascii=False)
    print(len(out), 'videos')

if __name__ == '__main__':
    main()
