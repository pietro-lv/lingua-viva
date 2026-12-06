import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    ctx=await b.new_context(viewport={'width':390,'height':844})
    pg=await ctx.new_page(); pg.set_default_timeout(15000); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    await pg.goto('http://127.0.0.1:8765/'); print('loaded',flush=True)
    st=await pg.evaluate("Promise.race([navigator.serviceWorker.ready.then(r=>r.active&&r.active.state), new Promise(r=>setTimeout(()=>r('timeout'),8000))])"); print('sw',st,flush=True)
    await pg.wait_for_timeout(1000); await pg.goto('http://127.0.0.1:8765/'); await pg.wait_for_timeout(800)
    print('controlled', await pg.evaluate("!!navigator.serviceWorker.controller"),flush=True)
    await ctx.set_offline(True)
    await pg.goto('http://127.0.0.1:8765/'); await pg.wait_for_timeout(800)
    print('offline main:',(await pg.inner_text('main'))[:60].replace('\n',' | '),flush=True)
    print('errors',errs); await b.close()
asyncio.run(main())
