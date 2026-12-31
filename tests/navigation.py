"""Aus Projektwurzel: uv run --with playwright python tests/navigation.py (Chrome)."""
from pathlib import Path
from playwright.sync_api import sync_playwright

origin = 'http://127.0.0.1/'
root = Path(__file__).resolve().parents[1]

def local(route):
    url = route.request.url
    if url.startswith(origin):
        path = (root / (url[len(origin):] or 'index.html')).resolve()
        if root in path.parents and path.is_file():
            return route.fulfill(path=path)
    route.abort()

errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    for w, h in [(1440,900), (390,844), (320,568), (844,390)]:
        page = browser.new_page(viewport={'width':w,'height':h}, is_mobile=w<900, has_touch=w<900)
        page.route('**/*', local)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script("localStorage.setItem('tagesplaner:mode','local')")
        page.set_default_timeout(3500)
        page.clock.set_fixed_time('2029-04-10T12:00:00Z')
        page.goto(origin)
        page.wait_for_selector('#planBox')
        def check(label, ok):
            if not ok: errors.append((w,label))
        hit = 'e=>{const r=e.getBoundingClientRect();return r.left>=0 && r.right<=innerWidth && e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}'
        print(w, page.evaluate('() => [innerWidth,document.documentElement.scrollWidth,document.querySelector(".zonenav").getBoundingClientRect().y,document.body.scrollHeight]'))
        check('Bereiche oben', page.locator('.zonenav').bounding_box()['y'] < 200)
        page.click('#timerMenu summary')
        page.locator('[data-min]').first.click()
        check('Timer nicht schwebend', page.eval_on_selector('#timerPill', "e=>getComputedStyle(e).position!=='fixed'"))
        page.evaluate('scrollTo(0,document.body.scrollHeight)')
        check('Timer erreichbar', page.locator('#timerPill').is_visible() and page.locator('[data-tp=stop]').evaluate(hit))
        check('Letztes Feld frei', page.locator('#dayView :is(button,input,textarea):visible').last.evaluate(hit))
        check('Kein horizontaler Überlauf', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
        for b in page.locator('.tabs button,.zonenav a').all():
            check(b.inner_text(), b.evaluate(hit))
        for b in page.locator('.zonenav a').all():
            b.click()
            y = page.locator(b.get_attribute('href')).bounding_box()['y']
            check(b.inner_text()+' Ziel', page.locator('.zonenav').bounding_box()['y']+page.locator('.zonenav').bounding_box()['height']-1 <= y < h)
        for b in page.locator('.tabs button').all():
            b.click()
            check('Tageslinks nur im Tag', page.locator('.zonenav').is_visible() == (b.get_attribute('id') == 'tabDay'))
            check(b.inner_text()+' Start', page.evaluate('scrollY===0') and b.get_attribute('aria-selected')=='true')
        page.click('#tabReview')
        tracked = page.locator('.rv-tiles .rv-tile').nth(1)
        check('Vormonat bis Tag 10', '0 / 10' in tracked.locator(':scope > small').inner_text())
        if w == 390:
            for date, note in [('2029-01-01', 'Alpha'), ('2029-12-31', 'Beta')]:
                page.clock.set_fixed_time(date+'T12:00:00Z')
                page.reload()
                page.click('[data-rk=week]')
                field = page.locator('[data-rq]').first
                check('Notiz getrennt', not field.input_value())
                field.fill(note)
                page.click('[data-rv=prev]')
                page.click('[data-rv=next]')
                check('Notiz gespeichert', field.input_value() == note)
            for key, note in [('2029-W01','Alpha'), ('2030-W01','Beta')]:
                value = page.evaluate("k=>localStorage.getItem('tagesplaner:meta:review-week-'+k)", key)
                check(key, value and note in value)
        page.close()
    browser.close()
assert not errors, errors
