# German forbidden strings

- Source: `docs/brand/copy-rules.md`, "Never use — CI-scanned", and `scripts/forbidden-copy.json`
- Language: German (`de`)

E11.10-07 adds these terms to `scripts/forbidden-copy.json`, one `{ "term", "replacement" }` entry per German term, so the forbidden-copy scan refuses them in the German copy and content. The scan matches a whole word or phrase, ignoring case (`\b<term>\b`), so German endings are listed one by one. The English terms stay on the list and are scanned in German files too, which already covers German "Team" and "Downline".

Rule 3 of the list applies: adding a term is a copy decision, removing one is a brand decision.

| English entry | German terms (never use) | Use instead |
|---|---|---|
| cracked | gecrackt · gecrackte · gecrackten · gecrackter · gecracktes | bezogen |
| hacked | gehackt · gehackte · gehackten · gehackter · gehacktes | bezogen |
| leaked | geleakt · geleakte · geleakten · geleakter · geleaktes | geprüfter Lieferant |
| black market | Schwarzmarkt · Schwarzmarkts · Schwarzmarktes · Schwarzhandel | regionale Preise |
| grey market | Graumarkt · Graumarkts · Graumarktes · Grauimport · Grauimporte | regionale Preise |
| underground | Untergrund · Untergrundmarkt | Aktionspreise |
| no refunds | keine Rückerstattung · keine Rückerstattungen · keine Erstattung · keine Erstattungen | Gewährleistung |
| all sales final | alle Verkäufe sind endgültig · kein Umtausch · vom Umtausch ausgeschlossen · Umtausch ausgeschlossen | Ersatz |
| dirt cheap | spottbillig · Spottpreis · Spottpreise · Schleuderpreis · Schleuderpreise | unter dem Listenpreis |
| insane deal | Wahnsinnsangebot · Wahnsinnsdeal · Hammerangebot · Hammerdeal · irres Angebot | unter dem Listenpreis |
| unbeatable | unschlagbar · unschlagbare · unschlagbaren · unschlagbarer · unschlagbares | unter dem Listenpreis |
| shared account | geteiltes Konto · geteilte Konten · geteilter Account · geteilte Accounts · Account-Sharing · Kontoteilung | Konto |
| stolen | gestohlen · gestohlene · gestohlenen · gestohlener · gestohlenes | Lizenz |
| bypass | umgehen · umgeht · umgangen · Umgehung | Schlüssel |
| instant delivery | Sofortlieferung · sofortige Lieferung · sofort geliefert · Lieferung sofort | innerhalb von 24 Stunden geliefert |
| immediate access | sofortiger Zugang · sofortigen Zugang · Sofortzugang · sofortiger Zugriff · Sofortzugriff | innerhalb von 24 Stunden geliefert |
| digital products | digitale Produkte · digitalen Produkte · digitaler Produkte · digitalen Produkten · Digitalprodukte | digitale Waren |
| passive income | passives Einkommen · passiven Einkommens · passivem Einkommen | Provision |
| financial freedom | finanzielle Freiheit · finanziellen Freiheit | Provision |
| unlimited | unbegrenzt · unbegrenzte · unbegrenzten · unbegrenzter · unbegrenztes · unlimitiert · grenzenlos | Provision |
| team | Teams | Partner |
| downline | Downlines | geworbene Kunden |

Every German text in `docs/translations/de/` was scanned with the same rule against these terms and the English list, with no hit.
