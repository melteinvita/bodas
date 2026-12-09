import threading
from functools import partial
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright, expect
root = Path(__file__).resolve().parents[1]

class Handler(SimpleHTTPRequestHandler):

    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome')
    for route in ['v4.1/index.html', 'v5/moment.html', 'v5/essence.html']:
        p = b.new_page(viewport={'width': 390, 'height': 844})
        p.goto(f'http://127.0.0.1:{server.server_port}/{route}')
        p.locator('#skip-intro').click()
        p.locator('.open-reply').click()
        p.locator('#rsvp-name').fill('Invitada QA')
        p.locator('#rsvp-consent').check()
        p.locator('#rsvp-submit').click()
        p.locator('#mc-open-panel').click()
        p.locator('[data-tab=tables]').click()
        seat = p.locator('#mc-panel-content select').last
        for table in ['t1', 't2']:
            seat.select_option(table)
            expect(seat).to_have_value(table)
        p.locator('#mc-panel-close').click()
        p.locator('#mc-stage').select_option('day')
        p.locator('#mc-day input[type=file]').set_input_files(root / 'img/foto-demostracion.webp')
        p.locator('#mc-day input[type=checkbox]').check()
        p.get_by_role('button', name='Guardar Polaroid').click()
        expect(p.locator('#mc-day')).to_contain_text('1 /')
        photo = p.locator('#mc-day .mc-gallery img')
        expect(photo).to_have_count(0)
        p.locator('#mc-open-panel').click()
        p.locator('[data-tab=photos]').click()
        approve = p.get_by_label('Aprobar', exact=True)
        approve.check()
        expect(photo).to_have_count(1)
        p.reload()
        p.locator('#skip-intro').click()
        p.locator('#mc-stage').select_option('day')
        expect(photo).to_have_count(1)
        p.locator('#mc-open-panel').click()
        p.locator('[data-tab=tables]').click()
        expect(seat).to_have_value('t2')
        p.locator('[data-tab=photos]').click()
        approve.uncheck()
        expect(photo).to_have_count(0)
        print(route, 'PASS', flush=True)
        p.close()
server.shutdown()
server.server_close()
