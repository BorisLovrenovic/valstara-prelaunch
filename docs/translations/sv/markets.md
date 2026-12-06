# Swedish market names

- Source: `config/markets.json` (English blob `6f48e4087acc18a74a280ddea51ce154d08cc467`)
- Language: Swedish (`sv`)

One row per market in `config/markets.json`, in source order. E11.10-06a added the place these names go (the market's `names`), and E11.10-13 puts them in as `names.sv`: the Swedish column becomes `name`, and the last column becomes `name_in_sentence` only where it is filled.

**The last column is empty for every market, on purpose.** A Swedish country name keeps the same form inside a sentence: "i Sverige", "i Storbritannien", "i USA", "Tyskland har …". English needs a second form only for "the United Kingdom" and "the United States"; Swedish uses no article before a country name, so the plain name fits every template in `copy/prices.md`.

**United States is "USA".** It is the name Swedish readers, news sites and searches use ("netflix pris usa"). "Förenta staterna" is the formal name and reads stiff on a price page.

**Netherlands is "Nederländerna",** the standard Swedish name, used by Swedish public agencies and most news sites. The English page says "Netherlands", and "Holland" names only part of the country.

**Sorting.** Lists sorted by name use the Swedish collator, which puts "Österrike" last, after "USA", as Swedish alphabetical order does (å, ä and ö come after z).

| Code | English | Swedish | Swedish in a sentence |
|---|---|---|---|
| GB | United Kingdom | Storbritannien | |
| DE | Germany | Tyskland | |
| ES | Spain | Spanien | |
| FR | France | Frankrike | |
| IT | Italy | Italien | |
| PL | Poland | Polen | |
| RO | Romania | Rumänien | |
| SE | Sweden | Sverige | |
| NO | Norway | Norge | |
| DK | Denmark | Danmark | |
| FI | Finland | Finland | |
| CH | Switzerland | Schweiz | |
| NL | Netherlands | Nederländerna | |
| HR | Croatia | Kroatien | |
| IE | Ireland | Irland | |
| AT | Austria | Österrike | |
| PT | Portugal | Portugal | |
| CA | Canada | Kanada | |
| US | United States | USA | |
| AU | Australia | Australien | |
