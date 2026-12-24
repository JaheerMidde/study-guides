"""Appendix B measurement script, adapted to this repo's prerendered markup.

Usage: python3 -I scripts/measure.py guides [track/id ...]

Counts both the repo's legacy classes and the new contract classes, so the
same numbers can be compared before and after a guide is migrated.
With ids after the folder it prints one row per page instead of the summary.
"""
import sys, re, glob, os, statistics, html

root = sys.argv[1]
only = sys.argv[2:]


def section(s, n):
    m = re.search(r'<section id="s%d">(.*?)</section>\s*(?=<section id="s%d">|<div class="notes-section">)' % (n, n + 1), s, re.S)
    return m.group(1) if m else ''


def measure(f):
    s = open(f, encoding='utf-8').read()
    m = re.search(r'<main[^>]*>(.*)</main>', s, re.S)
    body = m.group(1) if m else s
    # Prose only: the article minus the TOC, SVG, code, scripts, styles and the demo stage.
    art = re.search(r'<article[^>]*>(.*)</article>', body, re.S)
    t = art.group(1) if art else body
    t = re.sub(r'<div class="notes-section">.*', ' ', t, flags=re.S)
    for tag in ('svg', 'pre', 'script', 'style', 'template'):
        t = re.sub(r'<%s\b.*?</%s>' % (tag, tag), ' ', t, flags=re.S)
    t = re.sub(r'<ol class="stepper-captions">.*?</ol>', ' ', t, flags=re.S)  # no-JS repeat of the captions
    t = html.unescape(re.sub(r'<[^>]+>', ' ', t))
    s6 = section(s, 6)
    return dict(
        words=len(t.split()),
        # A diagram is any figure the page labels as one; inline SVG ones are counted separately.
        diagrams=len(re.findall(r'<figure class="[^"]*\bdiagram\b', s)),
        svg_figs=len(re.findall(r'<figure class="diagram"', s)),
        svg=len(re.findall(r'<svg\b', body)) - len(re.findall(r'<svg[^>]*aria-label="Dependency map', body)),
        steppers=len(re.findall(r'<div class="svg-stepper" data-stepper|<figure class="card stepper"', s)),
        demos=len(re.findall(r'class="demo"', s)),
        glossary=len(re.findall(r'<dt>', s)),
        walk=len(re.findall(r'class="walk"', s)) or len(re.findall(r'class="block code"', s6)),
        wrongright=len(re.findall(r'<span class="wrong"', s)) or len(re.findall(r'class="myth callout', s)),
        quiz=len(re.findall(r'<details class="quiz"', s)),
        followups=len(re.findall(r'<details class="qa"', s)) or len(re.findall(r'<details>', section(s, 8))),
        takeaways=len(re.findall(r'<li>', (re.search(r'class="[^"]*\bkeys\b[^"]*">(.*?)</(?:div|ul)>', section(s, 10), re.S) or [None, ''])[1] if re.search(r'class="[^"]*\bkeys\b', section(s, 10)) else '')),
        emdash=t.count('\u2014'),
        kb=os.path.getsize(f) // 1024,
    )


files = sorted(glob.glob(os.path.join(root, '*/*.html')))
files = [f for f in files if not f.endswith('index.html')]
if only:
    files = [f for f in files if any(f.endswith(o + '.html') for o in only)]
rows = [(os.path.relpath(f, root)[:-5], measure(f)) for f in files]

if only:
    keys = list(rows[0][1])
    print('page'.ljust(42) + ''.join(k[:9].rjust(10) for k in keys))
    for name, r in rows:
        print(name.ljust(42) + ''.join(str(r[k]).rjust(10) for k in keys))
    sys.exit(0)

print('pages', len(rows))
for k in rows[0][1]:
    v = sorted(r[k] for _, r in rows)
    print(f'{k:11s} min {v[0]:>6} p25 {v[len(v)//4]:>6} med {int(statistics.median(v)):>6} '
          f'p75 {v[3*len(v)//4]:>6} max {v[-1]:>6}  pages>0 {sum(1 for x in v if x)}')
