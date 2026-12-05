# German market names

- Source: `config/markets.json` (English blob `bc3495b55fdedbdc5507339138374a9685bf1a6d`)
- Language: German (`de`)

One row per market in `config/markets.json`, in source order. E11.10-06a adds the place these names go (the market's `names.de`), and E11.10-07 puts them in: the German column becomes `name`, and the last column becomes `name_in_sentence` only where it is filled.

**The last column is empty for every market, on purpose.** German needs an article and a case ending inside a sentence ("in der Schweiz", "im Vereinigten Königreich", "Die USA liegen …"). The German price-page templates add these themselves, through `inMarket` and `marketSubject` in `copy/prices.md`. They look the name up in `germanMarkets`, which knows each German name in the German column below. A sentence form such as "die Schweiz" would not be found there, and the templates would then write "in die Schweiz". The one sentence that prints the name without a template, the monthly report's most and least expensive markets, is written to read correctly with the plain name ("Am teuersten: Schweiz (…)").

| Code | English | German | German in a sentence |
|---|---|---|---|
| GB | United Kingdom | Vereinigtes Königreich | |
| DE | Germany | Deutschland | |
| ES | Spain | Spanien | |
| FR | France | Frankreich | |
| IT | Italy | Italien | |
| PL | Poland | Polen | |
| RO | Romania | Rumänien | |
| SE | Sweden | Schweden | |
| NO | Norway | Norwegen | |
| DK | Denmark | Dänemark | |
| FI | Finland | Finnland | |
| CH | Switzerland | Schweiz | |
| NL | Netherlands | Niederlande | |
| HR | Croatia | Kroatien | |
| IE | Ireland | Irland | |
| AT | Austria | Österreich | |
| PT | Portugal | Portugal | |
| CA | Canada | Kanada | |
| US | United States | USA | |
| AU | Australia | Australien | |
