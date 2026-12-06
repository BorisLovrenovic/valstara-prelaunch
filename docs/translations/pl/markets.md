# Polish market names

- Source: `config/markets.json` (English blob `8481a7f87bc1b1b006e70044d40f8bb3397f6624`)
- Language: Polish (`pl`)

One row per market in `config/markets.json`, in source order. E11.10-06a added the place these names go (the market's `names`), and E11.10-11 puts them in as `names.pl`: the Polish column becomes `name`, and the last column becomes `name_in_sentence` only where it is filled.

**The last column is empty for every market, on purpose.** Inside a sentence, a Polish country name changes its ending with its role: "w Polsce", "we Francji", "w Stanach Zjednoczonych", "Niemcy są …", "Polska jest …". No single sentence form would fit every template. The Polish price-page templates add the forms themselves. `inMarket` in `copy/prices.md` adds "w" or "we" and the right ending ("w Polsce", "we Francji"). The rank sentence uses the plain name and "to" ("Niemcy to 2. najdroższy …"), so it needs no other form. `inMarket` looks the name up in `polishMarkets`, which knows each name in the Polish column below. A sentence form such as "Polsce" would not be found there, and `inMarket` would then write "w Polsce" wrong.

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
