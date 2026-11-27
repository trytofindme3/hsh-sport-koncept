# HSH Sport – neoficiální koncept redesignu

Neoficiální koncept úvodní stránky a stránky produktu e-shopu [hshsport.cz](https://www.hshsport.cz).
Autor: Olzhas Ashimov. Nejde o skutečný obchod: stránky mají `noindex`, `robots.txt` zakazuje indexaci
a nahoře je stále viditelný pruh „Neoficiální koncept redesignu“.

## Co je v konceptu

- `index.html` – úvod: hlavička s hledáním a košíkem, hero Suunto Race, kategorie, doporučené produkty,
  servis, O nás, další e-shopy skupiny, patička
- `suunto-race.html` – produkt: galerie, cena, varianty (barva × balení), košík, parametry,
  srovnání s Race S, doprava a servis

Texty, ceny, ceník dopravy a fotografie produktů jsou převzaty z hshsport.cz (listopad 2026),
jen pro účely ukázky. Hero na úvodu je záměrně kreslený v SVG.

## Směr „Přístroj“

Všechno, co HSH prodává, něco měří: sportovní hodinky, buzoly, šachové hodiny, stopky. Web proto
působí jako katalog přesných přístrojů: světle šedý, klidný, čísla v hlavní roli.

- Barvy: neutrální šedá škála, jediný akcent je červená z loga (`#E00000`, kontrast 5:1 s bílou)
- Písmo: jedna rodina Archivo, zúžená šířka pro nadpisy, běžná pro text, tabulkové číslice
- Jediný výrazný moment: hodinky Race nakreslené v SVG na tmavé „scéně“
- Signatura: stupnice s dílky jako na lunetě hodinek, jen tam, kde se něco měří

## Struktura

```
index.html, suunto-race.html
css/base.css      tokeny, hlavička, patička, tlačítka (všechny stránky)
css/home.css      jen úvod
css/product.css   jen produkt
js/main.js        menu, košík, karusel, upozornění
js/product.js     varianty, galerie, množství, lepicí lišta na mobilu
assets/           logo, favicon, zdroj SVG ikon (sprite.svg.html)
assets/foto/      fotografie produktů ve WebP
docs/puvodni/     snímky původního webu pro srovnání
docs/koncept/     snímky konceptu (desktop 1440 px, mobil 375 px) a video před a po
unslop-story/     zdroj videa: stará hlavička a hero se krok za krokem mění v nové
```

Bez frameworků a bez sestavování: stačí otevřít `index.html` v prohlížeči.

## Navrhované URL

Místo `view.php?Page=Prehled&Menu=7914&` čitelné adresy, např. `/sportovni-hodinky/suunto/race`.
