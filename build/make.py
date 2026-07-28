#!/usr/bin/env python3
"""Assembles concept pages from parts/<slug>.part (CSS / HTML / JS blocks)
into concepts/<slug>.html using one shared chrome template."""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PARTS = os.path.join(ROOT, 'build', 'parts')
OUT   = os.path.join(ROOT, 'concepts')

TPL = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{num} · {name} — Hu Tao Carousel Lab</title>
<meta name="description" content="{blurb}">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><text y='26' font-size='26'>🏮</text></svg>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;800&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/theme.css">
<style>
{css}
</style>
</head>
<body>
<header class="c-head">
  <div class="c-eyebrow">Concept {num} — {kicker}</div>
  <h1 class="c-title">{name}</h1>
  <p class="c-sub">{blurb}</p>
  <div class="tagrow">{tags}</div>
</header>

<main>
{html}
</main>

<script src="../assets/data.js"></script>
<script src="../assets/lab.js"></script>
<script>
{js}
</script>
</body>
</html>
"""

def split(text):
    """Part file format: ---meta / ---css / ---html / ---js sections."""
    secs, cur = {}, None
    for line in text.splitlines():
        m = re.match(r'^---(\w+)\s*$', line)
        if m:
            cur = m.group(1); secs[cur] = []
        elif cur:
            secs[cur].append(line)
    return {k: '\n'.join(v).strip('\n') for k, v in secs.items()}

def build(path):
    slug = os.path.basename(path).replace('.part', '')
    s = split(open(path, encoding='utf-8').read())
    meta = dict(
        line.split('=', 1) for line in s.get('meta', '').splitlines() if '=' in line
    )
    tags = ''.join(f'<span class="tag">{t.strip()}</span>'
                   for t in meta.get('tags', '').split(','))
    fields = dict(num=meta.get('num', ''), name=meta.get('name', slug),
                  kicker=meta.get('kicker', ''), blurb=meta.get('blurb', ''),
                  tags=tags, css=s.get('css', ''), html=s.get('html', ''),
                  js=s.get('js', ''))
    out = TPL
    for k, v in fields.items():           # literal replace: CSS/JS braces are safe
        out = out.replace('{' + k + '}', v)
    dest = os.path.join(OUT, slug + '.html')
    os.makedirs(OUT, exist_ok=True)
    open(dest, 'w', encoding='utf-8').write(out)
    return dest

if __name__ == '__main__':
    files = sorted(f for f in os.listdir(PARTS) if f.endswith('.part'))
    for f in files:
        print('built', build(os.path.join(PARTS, f)))
    print(len(files), 'pages')
