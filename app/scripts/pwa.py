import json, sys
from pathlib import Path
from PIL import Image
out, icon = Path(sys.argv[1]), Image.open(sys.argv[2]).convert('RGB')
for n in (180, 192, 512):
    icon.resize((n, n), Image.LANCZOS).save(out / f'icon-{n}.png')
json.dump({
    'name': 'My PhD Journey', 'short_name': 'PhD Journey', 'lang': 'fr', 'start_url': '/app/', 'scope': '/app/',
    'display': 'standalone', 'background_color': '#0E0E13', 'theme_color': '#0E0E13',
    'icons': [{'src': f'/app/icon-{n}.png', 'sizes': f'{n}x{n}', 'type': 'image/png'} for n in (192, 512)],
}, open(out / 'manifest.json', 'w'), ensure_ascii=False)
head = ('<link rel="manifest" href="/app/manifest.json" />'
        '<link rel="apple-touch-icon" href="/app/icon-180.png" />'
        '<meta name="apple-mobile-web-app-capable" content="yes" />'
        '<meta name="mobile-web-app-capable" content="yes" />'
        '<meta name="apple-mobile-web-app-title" content="PhD Journey" />'
        '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />'
        '<meta name="theme-color" content="#0E0E13" />'
        '<style>html,body{background:#0E0E13}</style>')
for f in out.rglob('*.html'):
    s = f.read_text()
    s = s.replace('shrink-to-fit=no"', 'shrink-to-fit=no, viewport-fit=cover"').replace('</head>', head + '</head>', 1)
    s = s.replace('<html lang="en">', '<html lang="fr">')
    f.write_text(s)
print('pwa ok', sorted(p.name for p in out.iterdir())[:12])
