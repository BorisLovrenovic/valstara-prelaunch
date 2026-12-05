# French market names

- Source: `config/markets.json` (English blob `b468dc09b820b95ca985e81e724e060a37e99960`)
- Language: French (`fr`)

One row per market in `config/markets.json`, in source order. E11.10-06a added the place these names go (the market's `names`), and E11.10-09 puts them in as `names.fr`: the French column becomes `name`, and the last column becomes `name_in_sentence` only where it is filled.

**The last column is empty for every market, on purpose.** Inside a sentence, French needs a preposition and an article that change with the country: "en France", "au Canada", "aux Pays-Bas", "La Suisse est …", "Les États-Unis sont …". The French price-page templates add these themselves, through `inMarket` and `marketSubject` in `copy/prices.md`. They look the name up in `frenchMarkets`, which knows each French name in the French column below. A sentence form such as "la Suisse" would not be found there, and the templates would then write "en la Suisse".

| Code | English | French | French in a sentence |
|---|---|---|---|
| GB | United Kingdom | Royaume-Uni | |
| DE | Germany | Allemagne | |
| ES | Spain | Espagne | |
| FR | France | France | |
| IT | Italy | Italie | |
| PL | Poland | Pologne | |
| RO | Romania | Roumanie | |
| SE | Sweden | Suède | |
| NO | Norway | Norvège | |
| DK | Denmark | Danemark | |
| FI | Finland | Finlande | |
| CH | Switzerland | Suisse | |
| NL | Netherlands | Pays-Bas | |
| HR | Croatia | Croatie | |
| IE | Ireland | Irlande | |
| AT | Austria | Autriche | |
| PT | Portugal | Portugal | |
| CA | Canada | Canada | |
| US | United States | États-Unis | |
| AU | Australia | Australie | |
