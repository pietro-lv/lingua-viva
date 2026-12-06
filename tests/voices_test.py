"""Stimmenauswahl: Duplikate entfernen, bei «Automatisch» männliche Stimme bevorzugen (simulierte Stimmenliste, kein echtes Gerät).
Aufruf: python3 tests/voices_test.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import serve, launch
URL, _srv = serve()
VOICES = """(list) => { const V = list.map(([name, lang, uri, local]) => ({name, lang, voiceURI: uri, localService: local, default: false}));
  speechSynthesis.getVoices = () => V; }"""
async def pick(b, lang, voices, chosen=''):
    pg = await (await b.new_context()).new_page()
    await pg.goto(URL); await pg.wait_for_function('window.LV_TEST && LV_TEST.ready')
    await pg.evaluate(VOICES, voices)
    r = await pg.evaluate("([l, c]) => { S.settings.lang = l; S.settings.voices = c ? {[l]: c} : {}; S.settings.voice = ''; Speech.pick(); return {list: Speech.list.map(v => v.name + '|' + v.voiceURI), voice: Speech.voice && Speech.voice.name}; }", [lang, chosen])
    await pg.close(); return r
async def main():
    fails = []
    async with async_playwright() as p:
        b = await launch(p)
        es = [('Paulina', 'es-MX', 'com.apple.voice.compact.es-MX.Paulina', True), ('Paulina', 'es-MX', 'com.apple.voice.enhanced.es-MX.Paulina', True),
              ('Mónica', 'es-ES', 'com.apple.voice.compact.es-ES.Monica', True), ('Juan', 'es-MX', 'com.apple.voice.compact.es-MX.Juan', True)]
        r = await pick(b, 'es', es)
        if sum(x.startswith('Paulina') for x in r['list']) != 1: fails.append(f'Paulina nicht einmal: {r["list"]}')
        if 'enhanced' not in ''.join(x for x in r['list'] if x.startswith('Paulina')): fails.append('Doppelte Stimme: nicht die beste Qualität behalten')
        if r['voice'] != 'Juan': fails.append(f'Automatisch wählt nicht die männliche Stimme: {r["voice"]}')
        r = await pick(b, 'es', es[:3])
        if r['voice'] != 'Paulina': fails.append(f'Ohne männliche Stimme: bisherige Wahl (Paulina) erwartet, war {r["voice"]}')
        r = await pick(b, 'es', es, 'com.apple.voice.compact.es-ES.Monica')
        if r['voice'] != 'Mónica': fails.append(f'Gewählte Stimme wird übergangen: {r["voice"]}')
        en = [('Samantha', 'en-US', 'x.Samantha', True), ('Daniel', 'en-GB', 'x.Daniel', True), ('Aaron', 'en-US', 'x.Aaron', True)]
        r = await pick(b, 'en', en)
        if r['voice'] not in ('Aaron', 'Daniel'): fails.append(f'Englisch: männliche Stimme erwartet, war {r["voice"]}')
        await b.close()
    print('FEHLER:', fails); sys.exit(1 if fails else 0)
asyncio.run(main())
