import threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):

    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=Path(__file__).resolve().parents[1]))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome')
    for profile in ('iPhone 13', 'Pixel 7'):
        for route in ['v4.1/index.html', 'v5/moment.html', 'v5/essence.html']:
            opts = dict(pw.devices[profile])
            opts.pop('default_browser_type', None)
            ctx = browser.new_context(**opts)
            page = ctx.new_page()
            err = []
            page.on('pageerror', lambda e: err.append(str(e)))
            page.goto(f'http://127.0.0.1:{server.server_port}/{route}')
            page.locator('#open').tap()
            page.wait_for_function("!document.querySelector('#mail').open")
            for dims in [dict(width=opts['viewport']['height'], height=opts['viewport']['width']), opts['viewport']]:
                page.set_viewport_size(dims)
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (profile, route, dims)
            page.locator('.open-reply').tap()
            page.locator('#rsvp-name').fill('Invitada QA')
            page.locator('#rsvp-consent').check()
            page.locator('#rsvp-submit').tap()
            assert 'guardad' in page.locator('#reply-status').inner_text().lower()
            page.reload()
            assert page.locator('#mail').evaluate('el=>el.open')
            assert not err, err
            print(profile, route, 'OK', flush=True)
            ctx.close()
    browser.close()
server.shutdown()
