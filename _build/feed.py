"""Builds feed.xml (RSS) from whats-new/changelog.json. Run after adding an entry: python3 _build/feed.py"""
import json, html, datetime
items = json.load(open('whats-new/changelog.json'))['items']
def rfc(d):
    return datetime.datetime.strptime(d, '%Y-%m-%d').replace(hour=12).strftime('%a, %d %b %Y %H:%M:%S +0000')
out = ['<?xml version="1.0" encoding="UTF-8"?>', '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>',
       '<title>Price It Kit: what\'s new</title><link>https://priceitkit.com/whats-new/</link>',
       '<atom:link href="https://priceitkit.com/feed.xml" rel="self" type="application/rss+xml"/>',
       '<description>New free tools and changes on Price It Kit.</description><language>en</language>']
for i, it in enumerate(items):
    link = 'https://priceitkit.com' + it['link']
    out.append(f"<item><title>{html.escape(it['title'])}</title><link>{html.escape(link)}</link>"
               f"<guid isPermaLink=\"false\">pk-{it['date']}-{i}-{sum(map(ord, it["title"]))}</guid><pubDate>{rfc(it['date'])}</pubDate>"
               f"<description>{html.escape(it['text'])}</description></item>")
out.append('</channel></rss>')
open('feed.xml', 'w').write('\n'.join(out) + '\n')
print(len(items), 'items')
