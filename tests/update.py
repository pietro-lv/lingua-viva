# Update-Test: alte Version (git HEAD~1) unter http://127.0.0.1:8766 mit Cache-Control max-age=600 bereitstellen, dann neue Dateien einspielen und pruefen, ob die App die neue Versionsnummer zeigt.
import asyncio, shutil, subprocess
from playwright.async_api import async_playwright
S='/tmp/swtest/site'; R='/home/claude/lingua-viva'
async def ver(pg):
    await pg.click('nav.tabs >> text=Mehr'); t=await pg.inner_text('main'); return [l for l in t.split('\n') if 'Prototyp' in l][0]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-proxy-server']); ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await ctx.new_page(); pg.set_default_timeout(15000)
    await pg.goto('http://127.0.0.1:8766/'); await pg.evaluate("navigator.serviceWorker.ready.then(()=>1)"); await pg.wait_for_timeout(800)
    await pg.goto('http://127.0.0.1:8766/'); await pg.wait_for_timeout(600)
    print('vorher:', await ver(pg))
    for f in ['index.html','sw.js']: shutil.copy(f'{R}/{f}', f'{S}/{f}')
    await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())"); await pg.wait_for_timeout(2500)
    await pg.click('text=Jetzt aktualisieren'); await pg.wait_for_timeout(2000)
    print('nachher:', await ver(pg))
    await b.close()
asyncio.run(main())
