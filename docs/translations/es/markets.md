# Spanish market names

- Source: `config/markets.json` (English blob `9326f8cf695550437199e78ff39f2ab01a425289`)
- Language: Spanish (`es`)

One row per market in `config/markets.json`, in source order. E11.10-06a added the place these names go (the market's `names`), and E11.10-17 puts them in as `names.es`: the Spanish column becomes `name`, and the last column becomes `name_in_sentence` only where it is filled.

**The last column is empty for every market, on purpose.** Inside a sentence, Spanish puts "en" before every country and an article before a few: "en España", "en Estados Unidos", "en el Reino Unido", "en los Países Bajos", "El Reino Unido es …", "Los Países Bajos son …". The Spanish price-page templates add these themselves, through `inMarket` and `marketSubject` in `copy/prices.md`. They look the name up in `spanishMarkets`, which knows each Spanish name in the Spanish column below. A sentence form such as "el Reino Unido" would not be found there, and the templates would then write "en el el Reino Unido".

**United States is "Estados Unidos"** and **United Kingdom is "Reino Unido"**, the names Spanish news sites, public agencies and searches use. "EE. UU." is a common abbreviation, but a table of countries reads better with the full names. "Estados Unidos" takes no article in a sentence ("en Estados Unidos"), the form most Spanish media use.

**Netherlands is "Países Bajos",** the official name and the one Spanish public agencies use. "Holanda" names only part of the country.

**Romania is "Rumanía",** the form used in Spain. "Rumania", without the accent, is the Latin American form.

**Sorting.** Lists sorted by name use the Spanish collator. With these names, "Alemania" comes first and "Suiza" last.

| Code | English | Spanish | Spanish in a sentence |
|---|---|---|---|
| GB | United Kingdom | Reino Unido | |
| DE | Germany | Alemania | |
| ES | Spain | España | |
| FR | France | Francia | |
| IT | Italy | Italia | |
| PL | Poland | Polonia | |
| RO | Romania | Rumanía | |
| SE | Sweden | Suecia | |
| NO | Norway | Noruega | |
| DK | Denmark | Dinamarca | |
| FI | Finland | Finlandia | |
| CH | Switzerland | Suiza | |
| NL | Netherlands | Países Bajos | |
| HR | Croatia | Croacia | |
| IE | Ireland | Irlanda | |
| AT | Austria | Austria | |
| PT | Portugal | Portugal | |
| CA | Canada | Canadá | |
| US | United States | Estados Unidos | |
| AU | Australia | Australia | |
