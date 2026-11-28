# Ilustrace (art)

Pravidla stylu – drž je u každé nové ilustrace, aby svět působil jednotně:

- SVG `viewBox="0 0 120 120"`, objekt vycentrovaný, okraj ~8 px.
- Měkké, zaoblené tvary. Obrys `ART.ink`, `strokeWidth={3}`, `strokeLinejoin="round"`, `strokeLinecap="round"`.
- Barvy jen z palety `ART` (`types.ts`), max. 3–4 barvy na objekt + jemné světlé odlesky (bílá s opacity 0.5).
- Pod objektem jemný stín: `<ellipse cx="60" cy="108" rx="34" ry="5" fill={ART.shadow} />`.
- Žádný text ani písmena v obrázku (dítě nesmí číst z obrázku).
- Žádná emoji, žádné externí soubory.
