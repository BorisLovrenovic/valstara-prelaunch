# Italian market names

- Source: `config/markets.json` (English blob `74e3b7ec2c85e02a961c9100039249dde52f48a2`)
- Language: Italian (`it`)

One row per market in `config/markets.json`, in source order. E11.10-06a added the place these names go (the market's `names`), and E11.10-15 puts them in as `names.it`: the Italian column becomes `name`, and the last column becomes `name_in_sentence` only where it is filled.

**The last column is empty for every market, on purpose.** Inside a sentence, Italian needs a preposition, and often an article, that change with the country: "in Italia", "in Canada", "nel Regno Unito", "nei Paesi Bassi", "negli Stati Uniti", "La Svizzera è …", "Gli Stati Uniti sono …". The Italian price-page templates add these themselves, through `inMarket` and `marketSubject` in `copy/prices.md`. They look the name up in `italianMarkets`, which knows each Italian name in the Italian column below. A sentence form such as "il Regno Unito" would not be found there, and the templates would then write "in il Regno Unito".

**United States is "Stati Uniti"** and **United Kingdom is "Regno Unito"**, the names Italian news sites, public agencies and searches use. "USA" and "UK" are common in speech, but a table of countries reads better with the full names.

**Netherlands is "Paesi Bassi",** the standard Italian name, used by Italian public agencies and most news sites. "Olanda" names only part of the country.

**Sorting.** Lists sorted by name use the Italian collator. Italian alphabetical order has no extra letters, so "Australia" comes first and "Svizzera" last.

| Code | English | Italian | Italian in a sentence |
|---|---|---|---|
| GB | United Kingdom | Regno Unito | |
| DE | Germany | Germania | |
| ES | Spain | Spagna | |
| FR | France | Francia | |
| IT | Italy | Italia | |
| PL | Poland | Polonia | |
| RO | Romania | Romania | |
| SE | Sweden | Svezia | |
| NO | Norway | Norvegia | |
| DK | Denmark | Danimarca | |
| FI | Finland | Finlandia | |
| CH | Switzerland | Svizzera | |
| NL | Netherlands | Paesi Bassi | |
| HR | Croatia | Croazia | |
| IE | Ireland | Irlanda | |
| AT | Austria | Austria | |
| PT | Portugal | Portogallo | |
| CA | Canada | Canada | |
| US | United States | Stati Uniti | |
| AU | Australia | Australia | |
