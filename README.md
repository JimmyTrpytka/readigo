# Readigo

Dobrodružná hra na čtení pro děti zhruba 5–8 let. Je určená hlavně šestiletému začínajícímu čtenáři, který už zvládne slabiky a krátká slova a potřebuje získat jistotu ve větách a krátkých textech. Dítě se učí spolu se svým mazlíčkem: plní mise na mapě, sbírá mince, stará se o mazlíčka v domečku a hledá ztracené stránky kouzelné knihy.

> **Prototyp.** Obsah ani postup nejsou pedagogicky validované. Hra nenahrazuje učitele ani odborné vyšetření.

## Spuštění

```bash
npm install
npm run dev          # vývoj: http://localhost:5173
npm run build        # produkční build do dist/ (PWA + service worker)
npm run preview      # náhled buildu (offline režim funguje jen tady, ne v dev)
```

Kontroly:

```bash
npm run lint              # ESLint (TypeScript + React hooks)
npm run typecheck         # tsc
npm test                  # unit testy (Vitest)
npm run test:e2e          # E2E (Playwright: tablet 1180×820 + telefon 390×844)
npm run content:validate  # kontrola výukového obsahu
npm run audio:missing     # seznam chybějících nahrávek (--csv = podklad pro mluvčího)
```

## Co funguje (stav po etapě A + B, část C a D)

**Vertikální průchod (etapa B):** profil (rodič) → metoda výuky → mazlíček → mapa → mise → mince → obchod → domeček → obnovení po reloadu. Vše je pokryté E2E testem.

- **Profily:** více profilů v jednom zařízení. Každý má vlastní postup, inventář, mazlíčka a dovednosti. Ukládá se jen přezdívka a volitelná věková skupina, žádné datum narození.
- **Metody výuky** (`src/domain/methods`): analyticko-syntetická (slabiková, výchozí) a genetická (velká tiskací písmena, skládání slov z hlásek, malá písmena až v Údolí vět). Metoda určuje pořadí světů, typy úloh, velikost písmen a dělení na slabiky. Při změně metody zůstane zachovaný pokrok v dovednostech.
- **6 světů:** Písmenková louka, Les slabik, Kamínková cesta (první slova), Ostrov slov, Údolí vět, Království příběhů. Každý svět má 6–8 misí a na konci velkou misi (celkem 44). Rodič může zvládnuté světy odemknout ručně. Postup ze starší verze s kratšími světy se při načtení převede (`migrateProgress`): splněná tehdejší velká mise znamená hotový svět.
- **Bonusové ostrovy** (nepovinné, neblokují postup): CH a X po Kamínkové cestě, tvrdé Y a DĚ/TĚ/NĚ po Ostrově slov, DI/TI/NI po Údolí vět. Každá bonusová mise má 5 úloh „najdi všechna slova s písmenkem“.
- **12 typů úloh:**
  - skládání ze slabik (KO–LO) a z písmen; přetažením, klepnutím i klávesnicí
  - slovo → obrázek, obrázek → slovo (podobná slova jako rozlišovače), chybějící slabika
  - písmeno podle slova, velké ↔ malé písmeno
  - věta → obrázek, doplnění slova do věty, řazení slov ve větě (víc správných pořadí)
  - otázky k příběhu (doslovné i jednoduché odvození)
  - **mazlíček se splete:** mazlíček přečte slovo, dítě posoudí, jestli správně, a případně ho opraví
- **Adaptivita** (`src/domain/adaptive`):
  - Sleduje se správnost napoprvé, nápovědy a pokusy, nikdy rychlost.
  - Mix úloh v misi je 60 % aktuální učivo, 25 % slabší položky a 15 % opakování.
  - Zvládnutí vyžaduje 3 úspěchy napoprvé ve 2 různých typech úloh a ve 2 různých dnech.
  - Po chybě přijde stejná položka později v jiné podobě.
  - Rodič může obtížnost ručně posunout (lehčí / těžší) nebo označit slovo jako zvládnuté.
- **Velká / malá písmena:** v misi je přepínač Abc → ABC → abc. Volba se pamatuje v profilu a jde nastavit i v rodičovské sekci.
- **Parťák v misi** (`src/ui/pet/Buddy.tsx`): na iPadu na šířku má vlastní větší pruh vlevo (na menších displejích sedí v rohu). Pozdraví dítě jménem, občas si povídá („Už jen 2 úlohy a máme to!“), po správné odpovědi přidá malou poznámku k tématu (`petComments`), přemýšlí s dítětem, když dlouho váhá, a pod ním se plní společná energie (srdíčko za každou úlohu, na konci společná oslava). Mazlíček ve svém oblečení mluví v bublině, při správné odpovědi se směje a vyletí z něj srdíčka, po 3 správných za sebou tancuje, při chybě povzbudí (nikdy nesmutní), po ťuknutí se zasměje.
- **Ukončení mise:** potvrzovací okno s tlačítky „Hrát dál“ a „Ano, skončit“.
- **Postup ve větách a příbězích jako ve slabikáři:** úroveň 1 = tři slova bez diakritiky („To je pes.“, „Tady je kolo.“), úroveň 2 = krátké věty s „má/vidí/nese“ a prvními čárkami a háčky („Máma má kolo.“), úroveň 3–4 = delší věty s diakritikou. Svět vět má úrovně misí 1, 1, 2, 3, 4, svět příběhů 1, 2, 3, 4, 4. Nejlehčí příběhy mají dvě krátké věty.
- **Věta k obrázku:** každá věta má varianty s rozhodujícím slovem na začátku, uprostřed a na konci (`pictureVariants`, např. „Sova sedí na stromě.“ / „Malá sova sedí na stromě.“ / „Na stromě sedí sova.“). Hra je v misi střídá a rozlišovací obrázky se do věty hodí taky, takže dítě nemůže číst jen první nebo poslední slovo. Hlídá to validace obsahu i test.
- **Denní výprava** (`src/domain/progress/daily.ts`): krátké pravidelné čtení je účinnější než dlouhá dávka. Denně jdou začít jen 3 nové mise (rodič nastaví 2/3/5/bez limitu), další nová mise ukáže na mapě „zítra“. Opakování, bonusové ostrovy, péče o zvířátko a obchod jsou bez omezení. Po splnění výpravy se otevře truhla (2 dobroty), každý den se splněnou výpravou dá razítko do týdenního kalendáře a za 5 razítek v týdnu je velký dárek (oblečení).
- **Je to pravda?** (`sentence-truth`): obrázek a věta, dítě odpoví ano/ne. Autorské výroky („Pes má křídla.“) a nejlehčí „To je sova.“ k vlastnímu nebo jinému obrázku (`src/content/cs/games.ts`).
- **Přečti a udělej** (`read-do`): pokyn „Dej medvídka na postel.“, dítě ťukne na věc a pak na místo v pokojíku.
- **Rýmy** (`rhyme`): „Co se rýmuje se slovem PES?“ – jen skutečná slova, každé slovo v jediné skupině rýmů (hlídá validace).
- **Nálepky:** za každé téma a písmenko v „Najdi všechna slova“ nálepka do alba.
- **Najdi všechna slova** (`word-hunt`, obsah `src/content/cs/hunts.ts`): mřížka 8–10 slov, dítě najde 3–5 slov k tématu (fotbal, zvířata, jídlo, oblečení, doprava, tělo, les, doma, vesmír) nebo s písmenkem. Nahoře je vidět, kolik slov má najít a kolik zbývá. Nalezené slovo se přečte nahlas. Úloha je v Ostrově slov, v Údolí vět a v bonusových misích.
- **Pochvaly se neusekávají:** další úloha začne až po dohrání pochvaly (nejdéle 3 s navíc).
- **Chyby bez trestu:** první chyba vede k laskavé výzvě, druhá k ukázání řešení. Mince se nikdy neberou.
- **Ekonomika:**
  - Každá mise má pevnou odměnu, kterou dítě vidí předem na mapě. Běžná mise dává 20 mincí v prvním světě a v každém dalším o 3 víc (20, 23, 26, 29, 32, 35). Velká mise na konci světa dává 1,5×.
  - Opakování splněné mise dává polovinu. Délka mise nastavená rodičem odměnu mění úměrně (krátká ×0,75, dlouhá ×1,25).
  - Odměna nezávisí na chybách ani na úlohách navíc po chybě. Vlastní slovníček dává pevně 10 mincí.
  - Na konci mise je krátké vysvětlení, proč dítě dostalo tolik mincí (`src/domain/economy/rewards.ts`).
  - Denní strop mincí nastavuje rodič (150 / 300 / 500 / bez limitu, výchozí 300). Po jeho dosažení dítě místo mincí vidí hvězdičky a vlídné vysvětlení. Na výsledku mise vidí, kolik mincí dnes už získalo.
  - Nákup je atomický (transakce IndexedDB) a zůstatek nikdy neklesne pod nulu.
- **Obchod:** záložky i skupiny oblečků mají obrázky, aby se vyznaly i děti, které ještě nečtou. 52 předmětů v 6 kategoriích za 5–100 mincí. Oblečky jsou rozdělené podle místa: hlava, obličej, krk, tělo, záda (kresby druhé vlny v `src/art/wearables.tsx`, na mazlíčkovi i v obchodě ze stejné kresby). Jídlo se spotřebovává, ostatní věci má dítě natrvalo.
- **Další zvířátka:** v obchodě jsou za 150–300 mincí (každý druh jednou, `src/domain/pet/collection.ts`). Všechna bydlí v domečku, ťuknutím na kamaráda se z něj stane parťák, který chodí na mise.
- **Domeček:**
  - Péče o mazlíčka: krmení, hraní, pohlazení, oblékání a zařizování pokojíku (koberec je pod celým mazlíčkem).
  - Velké mise odemykají větší domeček, zahradu, vyrůstání mazlíčka a jeho nové kousky (třpyt, tanec, záře, duha).
  - Mazlíček nikdy netrpí: jeho radost má spodní hranici.
- **Kouzelná kniha:** příběhová linka o 6 kapitolách. Každou odemkne velká mise jednoho světa.
- **Album slov:** slovo, které dítě přečte samo napoprvé, se objeví jako karta. Po zvládnutí dostane karta zlatý rámeček.
- **Čtení s rodičem:** dítě čte nahlas a rodič na konci podrží tlačítko „Přečetl/a“. Mikrofon se nepoužívá.
- **Balíme na výlet:** čtení v rámci péče. Dítě přečte lísteček a vybere věci do batohu.
- **Rodičovská sekce** (za lokálním PINem):
  - profily, metoda, úroveň, písmo, zájmy, zvuk, délka mise, připomínka přestávky a denní limit mincí
  - přehled: mise, správnost napoprvé, nápovědy, obtížná slova, čas výuky a čas hry (při nečinnosti se pozastaví, je jen orientační)
  - vlastní slovníček a trénink z něj
  - záloha a obnova přes JSON s validací, smazání všech dat
- **PWA:** manifest, ikony a service worker. Hra se dá nainstalovat na plochu a po prvním načtení funguje offline.

## Architektura

```
src/
  domain/      čistá logika bez Reactu a bez platformních API (testovaná)
    content/     typy a validace obsahu
    methods/     metody výuky (konfigurace)
    language/    jazykové moduly (grafémy, velikost písmen; slabiky jen z dat)
    mission/     generátor misí, engine (průběh, nápovědy, opakování po chybě)
    adaptive/    dovednosti, zvládnutí, plánovač 60/25/15
    economy/     odměny, denní strop, nákupy
    progress/    odemykání, milníky, dokončení mise
    pet/         péče o mazlíčka
    profile/     schéma profilu, domácnosti (family/school), skupin
    backup/      formát a validace zálohy (zod)
  content/     seed obsah (cs) + katalog obchodu
  platform/    úložiště (Dexie/IndexedDB) a zvuk (TTS, nahrávky, efekty)
  audio/       manifest audio klíčů
  app/         stav aplikace, router (hash), služby, feature flagy
  ui/          obrazovky, úlohy, mazlíček (SVG), ikony
  art/         ilustrace (vlastní SVG, jednotný styl – viz art/README.md)
  i18n/        texty rozhraní (cs, en – en je zatím částečný)
```

- **Oddělení vrstev:** UI volá doménu (čisté funkce) a platformu jen přes `app/services.ts`. Pro Capacitor (iOS/Android) se vymění jen platformní implementace (úložiště, zvuk). Build používá relativní cesty (`base: "./"`) a hash router, takže funguje i z `file://`.
- **Rodina a škola:** `Household.mode` (`family` | `school`), `Group` (třída) a `Profile.groupId` jsou připravené ve schématu. MVP používá jen rodinný režim, školní režim půjde přidat bez přepisu profilů.
- **Plná verze:** feature flag v `app/features.ts` (`Household.entitlement`). Bezplatná ukázka obsahuje první 2 světy. Výchozí hodnota je `full`. Platby nejsou implementované.
- **Jazyky:** jazyk rozhraní (`i18n/`), jazyk výuky (`ContentPack.lang`), dělení na slabiky (ručně v datech) a jazykový modul (`domain/language`) jsou oddělené. Angličtina má modul i částečné UI; obsahový balíček EN zatím chybí.

## Přidávání obsahu

Obsah je v `src/content/cs/` jako typovaná data:

- `words.ts`: `w(id, text, slabiky, úroveň, témata, podobná)`. Slabiky se zapisují **ručně**, test hlídá, že po spojení dají přesně slovo. Ilustrace má stejné `id` v `src/art/words.tsx`.
- `sentences.ts`: věta, obrázek, rozlišovací obrázky, doplňování (vynechává se slovo z obrázku, aby bylo zadání jednoznačné) a další přijatelná pořadí slov.
- `stories.ts`: příběhy (2–5 vět) s otázkami, kapitoly kouzelné knihy a texty pro čtení s rodičem.
- `letters.ts`: písmena, jejich názvy, opěrná slova a příznak nespolehlivé TTS hlásky.

Po úpravě spusťte `npm run content:validate` a `npm test`. Kontroluje se:

- unikátní ID
- odpověď je mezi možnostmi a možnosti se neopakují
- existence obrázků
- slabiky
- alternativní pořadí slov

Formát unese rozšíření na 100 slov, 60 vět a 15 příběhů bez úprav kódu.

Vlastní slova přidává rodič v aplikaci (Pro rodiče → Slovníček). Mohou být i bez obrázku, pak se zobrazují jen textově.

## Zvuk a nahrávky

Zadání pro namluvení (Higgsfield / mluvčí) je v [`docs/nahravky/ZADANI.md`](docs/nahravky/ZADANI.md), seznam všech nahrávek v `docs/nahravky/seznam-nahravek.csv` (`npm run audio:missing -- --brief`).

Veškerý zvuk se volá klíčem, například `word.kolo`, `syllable.ko`, `instr.build_syllables` nebo `letter.m.sound`. Úplný seznam klíčů je v `src/audio/manifest.ts`.

1. Když existuje nahrávka `public/audio/cs/<klíč>.mp3` a je uvedená v `public/audio/cs/index.json`, přehraje se nahrávka.
2. Jinak se použije systémový český hlas (Web Speech API), pokud je k dispozici.
3. **Izolované hlásky** (`letter.*.sound` u souhlásek) systémový hlas vyslovuje chybně, třeba „em“ místo „m“. Jsou proto označené `ttsOk: false` a bez nahrávky se nikdy nepřehrají jako vzor. Místo nich zazní opěrné slovo („m, jako malina“).
4. Když hlas chybí, pokyn je napsaný, úloha má obrazovou podobu a rodič v nastavení uvidí návod, jak doinstalovat český hlas.

`npm run audio:missing` vypíše, co je potřeba nahrát, a nutné nahrávky uvede zvlášť. S přepínačem `--csv` vznikne podklad pro ElevenLabs nebo mluvčího. Hudba a zvukové efekty se syntetizují ve WebAudio (bez souborů) a dají se vypnout zvlášť.

## Omezení a co zbývá

- **Test na skutečném iPadu** (dotyk, Safari, hlas, instalace na plochu) ještě neproběhl. Testy běží jen v Chromiu s emulací tabletu a telefonu.
- **Písma:** Andika (čtení) a Nunito (rozhraní), obě s licencí SIL OFL 1.1 a jen latinka + rozšířená latinka s přesným `unicode-range` (`src/styles/fonts.css`). Fredoka byla nahrazena, protože nemá znaky ě č ř ů ň ď ť.
- **Psací písmo** je vypnuté, protože zatím nemáme ověřený a licenčně použitelný český školní font. Ve výběru písma je označené jako nedostupné.
- **Editor obsahu** (slova, věty, příběhy a mise, import a export JSON, obnova výchozího obsahu) zatím není hotový. Vlastní slova už rodič přidat může.
- **Vstupní sada úloh** pro doporučení úrovně zatím chybí, rodič volí úroveň ručně.
- **Angličtina:** UI je přeložené jen částečně a obsahový balíček EN chybí.
- **Nahrávky:** zatím žádné. Běží systémový TTS a izolované hlásky se nahrazují opěrným slovem.
- Svět Písmenková louka má jen základ: hlásky bez nahrávek a bez dlouhých samohlásek Á, É, Í…
- **Capacitor** není přidaný, architektura je na něj jen připravená.
- **Školní režim** je připravený ve schématu, ale v UI není.

## Testy

Testy prošly při posledním běhu, výsledky jsou v popisu commitu:

- Unit testy (Vitest) pokrývají:
  - validaci obsahu
  - zvládnutí a plánovač
  - generátor misí pro všechny uzly obou metod
  - engine (chyba, nápověda, ukázání řešení, opakování)
  - odměny a denní strop (i nastavitelný rodičem)
  - nákup a prohození dalších zvířátek
  - šatník: každý kousek má místo, obrázek a název, oblékání všech pěti míst
  - nákup (i souběžné klepnutí)
  - péči o mazlíčka
  - ukládání a reload
  - zálohy (platné i poškozené)
  - audio manifest a i18n
- E2E testy (Playwright) běží na tabletu i telefonu a pokrývají:
  - vertikální průchod
  - chybu, nápovědu a ukázání řešení (včetně bubliny parťáka)
  - více profilů a PIN
  - offline režim
  - přepínač velkých a malých písmen a okno pro ukončení mise
  - rodičovský přehled a export zálohy
