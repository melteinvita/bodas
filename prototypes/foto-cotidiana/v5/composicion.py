import re
from pathlib import Path

def refine(s, original, mode):
    # Keep the leaf study only at the venue. Recover the actual night photograph.
    night = re.search(r'<figure class="night-photo">.*?</figure>', original, re.S)[0]
    s = re.sub(r'<figure class="night-photo">.*?</figure>', lambda _: night, s, count=1, flags=re.S)
    s = s.replace("background:#e8dfce url('papel-original.webp') center/cover","background:#eee3cf")
    if mode == 'essence':
        s = re.sub(r'<img[^>]+class="hero-photo"[^>]+>', '<span class="hero-photo" hidden></span>', s, count=1)
    s = re.sub(r'(<section class="gift"[^>]+>)<img[^>]+>', r'\1', s)
    s = s.replace(' poster="papel-original.webp"', '')
    s = re.sub(r'<img[^>]+class="toast-still"[^>]+>', '''<svg class="brindis-art" aria-hidden="true" viewBox="0 0 220 140" fill="none" stroke="currentColor" stroke-width="1.6"><g transform="rotate(18 90 60)"><path d="M66 14h34l-2 41q-2 17-15 17T68 55Zm17 58v43m-17 0h34M69 45q9-4 27 1"/></g><g transform="rotate(-18 128 60)"><path d="M112 20h34l-2 37q-2 17-15 17t-15-17Zm17 54v41m-17 0h34M115 49q10-3 27 0"/></g><path d="m105 8 4 7m7-11-2 9m12-5-7 8"/></svg>''', s)
    s = re.sub(r'(<div aria-hidden="true" class="reply-photo">)<img[^>]+>', r'\1', s)
    postcard = '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><rect width="1080" height="1350" fill="#723b3b"/><g stroke="#e1c49b" stroke-width="2" fill="none"><rect x="44" y="44" width="992" height="1262"/><circle cx="540" cy="370" r="180"/><circle cx="540" cy="370" r="168"/></g><path fill="none" stroke="#e1c49b" stroke-width="4" d="M630 295c-130-135-290 133-140 158 54 9 100-31 137-80"/></svg>'
    import base64
    uri='data:image/svg+xml;base64,'+base64.b64encode(postcard.encode()).decode()
    s=s.replace('<div class="keepsake-art"><img alt="" src="papel-original.webp"', '<div class="keepsake-art"><img alt="" src="'+uri+'"')
    css="""#sec-gifts{background:#eee4d2;color:#583b32;min-height:48svh}#sec-gifts:before{inset:23% 7% auto;height:1px;background:#b39d82}#sec-gifts h2{color:#712f30}#brindis{background:#442b30;color:#fff4df;isolation:isolate}#brindis:before,#brindis:after{background:none}#brindis video{display:none}.brindis-art{position:absolute;top:14%;right:5%;width:48%;max-height:34%;color:#e6c6a0}.reply-photo{background:repeating-linear-gradient(0deg,#e9dbc2 0 22px,#c9bba1 23px,#e9dbc2 24px)}.reply-photo .print-mark{background:#fff8e9;color:#583b32;padding:12px}.core-count{font:italic 20px Georgia;color:#712f30;margin-top:12px}"""
    s=s.replace('</head>','<style>'+css+'</style></head>')
    return s
