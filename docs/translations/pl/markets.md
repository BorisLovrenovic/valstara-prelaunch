# Polish market names

- Source: `config/markets.json` (English blob `8801905d6939828a262887f7a0cf86529b8ff07a`)
- Language: Polish (`pl`)

One row per market in `config/markets.json`, in source order. E11.10-06a added the place these names go (the market's `names`), and E11.10-11 puts them in as `names.pl`: the Polish column becomes `name`, and the last column becomes `name_in_sentence` only where it is filled.

**The last column is empty for every market, on purpose.** Inside a sentence, a Polish country name changes its ending with its role: "w Polsce", "we Francji", "w Stanach Zjednoczonych", "Niemcy są …", "Polska jest …". No single sentence form would fit every template. The Polish price-page templates add these forms themselves, through `inMarket` and `marketSubject` in `copy/prices.md`. They look the name up in `polishMarkets`, which knows each name in the Polish column below. A sentence form such as "Polsce" would not be found there, and the templates would then write "w Polsce" wrong.

**Netherlands is "Holandia".** The official Polish short name is "Niderlandy", but Polish readers and Polish searches say "Holandia" ("Netflix cena Holandia"), and Polish shops and news sites use it. The English page says "Netherlands", not "the Kingdom of the Netherlands", so the everyday name matches it.

| Code | English | Polish | Polish in a sentence |
|---|---|---|---|
| GB | United Kingdom | Wielka Brytania | |
| DE | Germany | Niemcy | |
| ES | Spain | Hiszpania | |
| FR | France | Francja | |
| IT | Italy | Włochy | |
| PL | Poland | Polska | |
| RO | Romania | Rumunia | |
| SE | Sweden | Szwecja | |
| NO | Norway | Norwegia | |
| DK | Denmark | Dania | |
| FI | Finland | Finlandia | |
| CH | Switzerland | Szwajcaria | |
| NL | Netherlands | Holandia | |
| HR | Croatia | Chorwacja | |
| IE | Ireland | Irlandia | |
| AT | Austria | Austria | |
| PT | Portugal | Portugalia | |
| CA | Canada | Kanada | |
| US | United States | Stany Zjednoczone | |
| AU | Australia | Australia | |
