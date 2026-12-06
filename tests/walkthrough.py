import asyncio, os, sys
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import serve, launch
URL, _srv = serve()
T = os.environ.get('LV_SHOTS', '/tmp/') 
async def main():
  async with async_playwright() as p:
    b=await launch(p)
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,service_workers='block'); pg=await ctx.new_page()
    errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m:errs.append('console: '+m.text) if m.type=='error' else None)
    await pg.goto(URL); await pg.wait_for_timeout(1200)
    await pg.screenshot(path=T+'a-home.png', full_page=True)
    await pg.click('nav.tabs >> text=Kurse'); await pg.screenshot(path=T+'b-courses.png')
    await pg.click('main .unit >> nth=0')
    await pg.screenshot(path=T+'c-intro.png', full_page=True)
    for i in range(4): 
      if i==2: await pg.screenshot(path=T+'d-words.png', full_page=True)
      await pg.click('button.btn.wide[data-act=next]')
    nxt=lambda: pg.click('text=Weiter')
    await pg.click('.picopt >> nth=2'); await pg.screenshot(path=T+'e-pic.png'); await pg.click('text=Prüfen'); await pg.screenshot(path=T+'f-pic-ok.png'); await nxt()
    await pg.click('.opt >> nth=0'); await pg.click('text=Prüfen'); await nxt()
    for es,de in [['buenos días','guten Morgen'],['hasta luego','bis später'],['mucho gusto','freut mich'],['buenas noches','gute Nacht'],['adiós','auf Wiedersehen']]:
      await pg.click(f'.match .col:first-child button:has-text("{es}")'); await pg.click(f'.match .col:last-child button:has-text("{de}")')
    await nxt()
    await pg.click('.picopt >> nth=1'); await pg.click('text=Prüfen'); await nxt()
    await pg.click('.opt >> nth=1'); await pg.click('text=Prüfen'); await nxt()
    await pg.fill('#ans','tardes'); await pg.click('text=Prüfen'); await nxt()
    for w in ['Soy','Pietro.','¿Y','tú?']: await pg.click(f'.tok.pool button:text-is("{w}")')
    await pg.click('text=Prüfen'); await nxt()
    await pg.fill('#ans','¿Cómo estás?'); await pg.click('text=Prüfen'); await nxt()
    await pg.screenshot(path=T+'g-pic-audio.png'); await pg.click('.picopt >> nth=0'); await pg.click('text=Prüfen'); await pg.screenshot(path=T+'h-pic-wrong.png'); await nxt()
    await pg.click('.opt >> nth=1'); await pg.click('text=Prüfen'); await nxt()
    await pg.fill('#ans','soy'); await pg.click('text=Prüfen'); await nxt()
    await pg.fill('#ans','freut mich'); await pg.click('text=Prüfen'); await nxt()
    await pg.fill('#ans','buenos dias como esta usted'); await pg.click('text=Prüfen'); await nxt()
    await pg.fill('#ans','adiós'); await pg.click('text=Prüfen'); await nxt()
    print('summary:', (await pg.inner_text('main'))[:120].replace('\n',' | '))
    await pg.click('text=Fertig')
    # verbs
    await pg.click('nav.tabs >> text=Üben'); await pg.click('main >> text=Konjugation')
    await pg.select_option('#vsel','decir'); await pg.click('button.chip[data-act=tense][data-t=ind]')
    await pg.screenshot(path=T+'i-verbs.png', full_page=True)
    await pg.click('button.chip[data-act=selT][data-t=subj]')
    await pg.click('text=10 Aufgaben starten')
    for k in range(10):
      txt=await pg.inner_text('main h2'); 
      ans=await pg.evaluate("""()=>{const h=document.querySelector('main h2').textContent;const v=h.split('·')[1].trim();const per=h.split('·')[0].trim();const tag=document.querySelector('main .card .tag').textContent;return {v,per,tag}}""")
      form=await pg.evaluate("""(a)=>{const {CONJ,VB}=window.LV_TEST;const P=['yo','tú','él, ella, usted','nosotros','ellos, ellas, ustedes'];const I=['','tú','usted','nosotros','ustedes'];const tm={'Presente':'pres','Presente de subjuntivo':'subj','Pretérito indefinido':'ind'};const t=tm[a.tag];const i=t==='impv'?I.indexOf(a.per):P.indexOf(a.per);return CONJ(VB[a.v])[t][i]}""",ans)
      if k==3: form=form.replace('é','e').replace('í','i').replace('á','a')+''
      await pg.fill('#dans',form); await pg.click('text=Prüfen')
      if k==3: await pg.screenshot(path=T+'j-drill.png', full_page=True)
      await pg.click('text=Weiter')
    print('drill:', (await pg.inner_text('main'))[:100].replace('\n',' | '))
    await pg.set_viewport_size({'width':1180,'height':820}); await pg.click('aside >> text=Sprachkurse'); await pg.wait_for_timeout(300); await pg.screenshot(path=T+'k-ipad-courses.png')
    await pg.emulate_media(color_scheme='dark'); await pg.click('aside >> text=Startseite'); await pg.screenshot(path=T+'l-ipad-dark.png')
    print('ERRORS:', errs); await b.close()
    sys.exit(1 if errs else 0)
asyncio.run(main())
