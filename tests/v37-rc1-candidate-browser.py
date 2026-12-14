"""Intercepted browser smoke test. All network is blocked or served from generated files; no Firebase calls."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import mimetypes
root=Path(__file__).resolve().parents[1]/'v37-rc1-full-stage'/'public'
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(service_workers='block');p.set_default_timeout(6000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 def route(r):
  u=urlparse(r.request.url)
  if u.hostname not in ['127.0.0.1']:return r.abort()
  f=root/(u.path.lstrip('/') or 'index.html')
  if not f.is_file():return r.abort()
  return r.fulfill(body=f.read_bytes(),content_type='application/javascript' if f.suffix in ['.js','.mjs'] else (mimetypes.guess_type(f.name)[0] or 'application/octet-stream'))
 p.route('**/*',route)
 p.goto('http://127.0.0.1:5000/?emulator=1#app=library',wait_until='domcontentloaded');p.locator('#v37LibCard').wait_for(state='attached');p.frame_locator('#v37LibraryFrame').locator('#devNotice').wait_for(state='visible');assert p.evaluate('BSWA37CloudEnabled()');assert p.frame_locator('#v37LibraryFrame').locator('#library-data').text_content()=='[]';assert p.frame_locator('#v37LibraryFrame').locator('#devNotice').text_content();assert p.evaluate('typeof BSWA37Library.go')=='function';print('PASS candidate direct library route, cloud bridge and empty seed on explicit demo route',flush=True)
 p.goto('http://127.0.0.1:5000/#app=library',wait_until='domcontentloaded');assert not p.evaluate('BSWA37CloudEnabled()');assert p.locator('#v37LibCard').count()==0;assert p.evaluate('typeof window.BSWA37Library')=='undefined';assert not errors,errors;print('PASS non-emulator local route rejected; no uncaught page errors',flush=True);b.close()
