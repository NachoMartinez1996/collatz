from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
import json
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(args=['--no-sandbox'])
  ctx=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
  page=ctx.new_page()
  page.goto(f'http://127.0.0.1:{server.server_port}/')
  # Controles PWA comunes: pie fijo, menú independiente, foco y ajuste móvil/escritorio.
  for width in (390, 1000):
   page.set_viewport_size({'width':width,'height':844})
   dock=page.locator('#pwa-dock')
   expect(dock).to_be_visible()
   assert dock.evaluate('(e)=>getComputedStyle(e).position') == 'fixed'
   assert dock.evaluate('(e)=>Math.abs(e.getBoundingClientRect().bottom-innerHeight)<2')
   assert dock.evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
   assert dock.evaluate("(e)=>parseFloat(getComputedStyle(document.body).paddingBottom)>=e.getBoundingClientRect().height")
   expect(dock.locator('#pwa-share-open')).to_be_visible()
   expect(dock.locator('#pwa-check')).to_be_visible()
   expect(page.locator('#pwa-settings-menu')).not_to_be_visible()
   page.click('#pwa-settings-open')
   expect(page.locator('#pwa-settings-menu')).to_be_visible()
   expect(page.locator('#pwa-settings-menu [data-appearance-choice=light]')).to_be_visible()
   expect(page.locator('#pwa-settings-menu #pwa-offline-readiness')).to_be_visible()
   page.click('#pwa-settings-close')
   expect(page.locator('#pwa-settings-open')).to_be_focused()
   page.click('#pwa-share-open')
   expect(page.locator('#pwa-share-dialog')).to_be_visible()
   page.click('#pwa-share-close')
   expect(page.locator('#pwa-share-dialog')).not_to_be_visible()
  page.set_viewport_size({'width':390,'height':844})

  def journal():
   page.locator('#areaNav button[data-area=journal]').click()
   page.locator('#noteTitle').wait_for()
  journal()
  page.locator('#noteTitle').fill('Nota ficticia')
  page.locator('#noteText').fill('Contenido de prueba')
  page.reload()
  journal()
  expect(page.locator('#noteTitle')).to_have_value('Nota ficticia')
  expect(page.locator('#noteText')).to_have_value('Contenido de prueba')
  page.locator('#noteForm button[type=submit], #noteForm button:not([type])').first.click()
  expect(page.locator('#noteFeedback')).to_have_text('Nota guardada.')
  with page.expect_download() as info:
   page.locator('#exportNotes').click()
  backup=json.loads(info.value.path().read_text())
  assert backup[0]['title']=='Nota ficticia'
  page.locator('#noteTitle').fill('Borrador independiente')
  page.locator('#noteText').fill('No debe desaparecer')
  def upload(obj):
   page.locator('#importNotes').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps(obj).encode()})
  upload([{'title':'Incompleta'}])
  expect(page.locator('#noteFeedback')).to_contain_text('No se pudo importar')
  upload(backup)
  expect(page.locator('#noteFeedback')).to_contain_text('0 notas nuevas')
  extra=dict(backup[0],title='Nota importada')
  upload([extra])
  expect(page.locator('#noteFeedback')).to_contain_text('1 notas nuevas')
  expect(page.locator('#noteTitle')).to_have_value('Borrador independiente')
  page.reload()
  journal()
  expect(page.locator('#noteTitle')).to_have_value('Borrador independiente')
  expect(page.locator('#notesOut')).to_contain_text('Nota importada')
  page.locator('#discardDraft').click()
  page.locator('#collatz-confirm button[value=cancel]').click()
  expect(page.locator('#noteTitle')).to_have_value('Borrador independiente')
  page.locator('#discardDraft').click()
  page.locator('#collatz-confirm button[value=accept]').click()
  expect(page.locator('#noteTitle')).to_have_value('')
  expect(page.locator('#notesOut')).to_contain_text('Nota ficticia')
  browser.close()
finally:
 server.shutdown()
print('OK: CollatzLab, borradores, copia, fusión y cancelación.')
