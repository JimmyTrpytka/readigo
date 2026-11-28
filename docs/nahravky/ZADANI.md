# Zadání: namluvení hry Readigo (Higgsfield)

Cíl: nahradit strojový hlas zařízení přirozeným českým hlasem, který dítěti čte pokyny, slova, slabiky, věty a příběhy. Hra je na nahrávky připravená: když najde soubor se správným názvem, přehraje ho, jinak použije hlas zařízení.

Kompletní seznam nahrávek je v souboru [`seznam-nahravek.csv`](seznam-nahravek.csv): 265 řádků, otevře se v Excelu i Google Tabulkách. Seznam se dá kdykoli vytvořit znovu příkazem `npm run audio:missing -- --brief`.

## 0. První vlna: jen pokyny k úlohám

Pro začátek stačí 13 pokynů, které dítěti říkají, co má v úloze udělat ([`prvni-vlna-pokyny.csv`](prvni-vlna-pokyny.csv), asi 2 kredity). Zní u každé úlohy, takže je dítě slyší nejčastěji. Všechno ostatní zatím čte hlas zařízení a půjde doplnit kdykoli později.

**Zvolený hlas:** Liza (Higgsfield, Text to Speech V2, engine ElevenLabs). Hotové a zapojené nahrávky: `instr.build_syllables`, `instr.word_to_picture`, `instr.picture_to_word`. Zapojení dalších souborů: `scripts/audio-import.sh cs <klíč>=<soubor.mp3> …`. Skript ořízne ticho, srovná hlasitost a zapíše soubor do `index.json`.

**Druhá vlna:** pochvaly a hlášky ([`druha-vlna-pochvaly.csv`](druha-vlna-pochvaly.csv), 14 frází, stejný hlas Liza). Pochvaly po správné odpovědi se střídají náhodně a v bublině parťáka je vždy stejný text, jaký zazní.

## 1. Jaký hlas hledáme

- **Jeden hlas pro celou hru.** Dítě si na něj zvykne jako na průvodce.
- Žena nebo muž kolem 30–40 let. Laskavý, klidný a usměvavý, jako dobrá paní učitelka v první třídě.
- **Ne kreslený, ne přehrávaný, ne šeptaný.** Žádné reklamní nadšení.
- **Pomalejší tempo** než běžná řeč, výslovnost zřetelná, ale přirozená. Slova se nesmí slabikovat.
- **Čistá česká výslovnost:** ř, ě, ů a dlouhé samohlásky (á, í, ú), přízvuk na první slabice, žádný cizí přízvuk.

## 2. Nastavení v Higgsfieldu

| Co | Nastavení |
|---|---|
| Model | **Text to Speech V2** |
| Engine (variant) | **ElevenLabs**: nejlépe zvládá češtinu. Pro srovnání můžete zkusit i MiniMax. |
| Hlas | Vybrat podle zkoušky v kroku 3. Hotové hlasy jsou anglické, česky ale mluví. |
| Text (prompt) | **Jen přesný text ze sloupce „co namluvit“.** Žádné pokyny typu „řekni vesele“, model by je přečetl nahlas. |
| Formát | MP3 |

**Tip pro nejpřirozenější češtinu:** Higgsfield umí naklonovat hlas ze zhruba minutové nahrávky („Create voice“). Když nahrajete skutečného českého mluvčího (třeba sebe nebo známou s hezkým hlasem, **vždy s jejím souhlasem**) a hru namluvíte tímto hlasem, zní to výrazně přirozeněji než hotové anglické hlasy.

## 3. Postup

1. **Zkouška hlasů (cca 2 kredity).** Vyberte 3 hlasy a s každým vygenerujte těchto 5 řádků:
   - `Přečti větu a vyber obrázek, který k ní patří.`
   - `Výborně!`
   - `hvězda`
   - `hvěz` (jedna slabika)
   - `Sova Ema. Sova Ema bydlí v lese. Ve dne spí. V noci létá a hledá myšky.`

   Poslechněte si je (ideálně i s dítětem) a vyberte jeden hlas.
2. **Namluvení po skupinách** v pořadí podle sloupce „skupina“: pokyny → slova → slabiky → věty → příběhy → kouzelná kniha → písmena.
3. **Poslech a kontrola** (viz bod 5). Špatné řádky vygenerujte znovu.
4. **Pojmenování souborů:** každý soubor musí mít **přesně** název ze sloupce „soubor“, např. `word.hvezda.mp3`. Tečky jsou v názvu správně.
5. **Předání:** všechny soubory pošlete mně. Ořežu ticho na začátku a na konci, srovnám hlasitost, zapojím je do hry a vyzkouším.

## 4. Pravidla pro jednotlivé skupiny

| Skupina | Počet | Jak má znít |
|---|---|---|
| 1 pokyny | 24 | Laskavě, jako když učitelka vysvětluje úkol. Pochvaly („Výborně!“, „Paráda!“) s radostí, ale ne křičet. |
| 2 slova | 40 | Jedno slovo, zřetelně, přirozená intonace jako oznamovací věta. |
| 3 slabiky | 56 | **Jen ta slabika**, plynule (ko, ne k-o). Nesmí znít jako jiné slovo. U AI pozor, krátké slabiky někdy zkomolí, každou poslechnout. |
| 4 věty | 30 | Přirozeně a o něco pomaleji. |
| 5 příběhy | 18 | Vyprávěcím tónem. Po názvu krátká pauza (v textu je za názvem tečka). Otázky k příběhu s otázkovou intonací. |
| 6 kouzelná kniha | 6 | Pohádkově, s napětím, ale klidně. |
| 7 názvy písmen | 30 | Název písmene: „em“, „á“, „cé“… |
| 8 hlásky | 30 | **Viz bod 6, 23 z nich musí namluvit člověk.** |
| 9 hláska + slovo | 30 | „m, jako malina“: na začátku **hláska**, ne název písmene („mmm“, ne „em“). AI to často pokazí, každou poslechnout. Když nevyjde, nahraje je člověk. |

Při zkoušce vychází jedna věta asi na 0,15 kreditu. Celá hra je odhadem 40–60 kreditů, příběhy jsou delší a stojí víc.

## 5. Kontrola při poslechu

- [ ] Je slyšet přesně napsaný text, nic navíc ani nic nechybí?
- [ ] Správně ř, ě, ů, ch a dlouhé samohlásky?
- [ ] Přízvuk na první slabice, žádný anglický přízvuk?
- [ ] Všechny nahrávky mají stejný hlas, podobnou hlasitost a tempo?
- [ ] Na konci nahrávky není divný zvuk, nádech ani useknutí?

## 6. Hlásky: tohle musí nahrát člověk

Při učení čtení se dítě učí **hlásky** (jak písmeno zní), ne názvy písmen. Hláska „m“ zní „mmm“, ne „em“. Umělé hlasy to spolehlivě neumí. Přidávají samohlásku („me“, „mə“) nebo čtou název písmene. Proto je ve sloupci „kdo“ u 23 hlásek napsáno **člověk**:

m, l, s, p, t, v, k, d, n, r, b, j, z, h, c, č, š, ž, ř, ch, f, g, ě

Stačí mobil:

- Tichá místnost bez ozvěny (třeba ložnice se závěsy), telefon asi 20 cm od úst.
- Každou hlásku řekněte **dvakrát** s pauzou. Vyberu lepší.
- **Protahované hlásky** (m, l, s, v, n, r, z, h, f, š, ž, ř, ch, j) držte asi půl vteřiny: „mmmm“, „ssss“.
- **Krátké hlásky** (p, t, k, d, b, g, c, č) jen krátce ťukněte, **bez samohlásky**: „p“, ne „pé“ ani „pə“.
- „ě“ namluvte jako „je“.
- Klidně všechno do jednoho souboru, v pořadí ze seznamu. Rozstříhám to.

## 7. Co udělám já, až dostanu soubory

- Ořežu ticho, srovnám hlasitost a převedu na stejný formát.
- Uložím je do `public/audio/cs/` a zapíšu do `index.json`.
- Spustím `npm run audio:missing`, který ukáže, co ještě chybí.
- Vyzkouším je ve hře a pošlu vám novou verzi.

Generování můžu udělat i já přímo přes Higgsfield. Stačí, když vyberete hlas a schválíte útratu kreditů. Soubory se pak pojmenují samy.
