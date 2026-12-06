# Polish forbidden strings

- Source: `docs/brand/copy-rules.md`, "Never use — CI-scanned", and `scripts/forbidden-copy.json`
- Language: Polish (`pl`)

E11.10-11 adds these terms to `scripts/forbidden-copy.json`, one `{ "term", "replacement" }` entry per Polish term, so the forbidden-copy scan refuses them in the Polish copy and content. The English terms stay on the list and are scanned in Polish files too.

Rule 3 of the list applies: adding a term is a copy decision, removing one is a brand decision.

**How the terms are written.** The scan matches a whole word or phrase, ignoring case: `\b<term>\b`, without Unicode mode. In that pattern a Polish letter (ą, ć, ę, ł, ń, ó, ś, ź, ż) counts as the end of a word. That changes how a term is spelled:

- **A word that ends in a Polish letter is listed without it.** `zhakowan` refuses "zhakowaną", and `szarą stref` refuses "szarą strefę" and "szarą strefą".
- **A word that begins with a Polish letter is listed from its second letter.** `miesznie tani` refuses "śmiesznie tani".
- **Every other ending is listed as its own term,** because a plain letter after the term stops the match. `zhakowan` does not refuse "zhakowany", so "zhakowany", "zhakowana" and the other endings are each listed.
- **A Polish letter inside a term is fine.** `wyciekłe` refuses "wyciekłe".
- **Some short terms work only because of this rule.** `zesp` refuses "zespół" and nothing else: in "zespole" a plain letter follows. `zespo` refuses "zespołu", "zespołem", "zespoły" and "zespołów". `ekip` refuses "ekipą" and "ekipę". `dru` refuses "drużyna" and its forms, but not "druk" or "drugi". `obej` refuses "obejść" and "obejście", but not "obejmuje".

Every term below was checked against the scan's own pattern. Each one matches the words it is written for. None matches any file the scan reads today, or any Polish text in `docs/translations/pl/`.

| English entry | Polish terms (never use) | Use instead |
|---|---|---|
| cracked | crack · cracki · cracka · crackiem · scrackowan · scrackowany · scrackowana · scrackowane · scrackowanych · scrackowanego · scrackowanej · scrackowanym · scrackowanymi · scrackowanemu · crackowany · crackowana · crackowane · crackowanych · crackowanego · crackowanej · crackowanym · crackowanymi · crackowanemu | pochodzący od |
| hacked | hack · zhakowan · zhakowany · zhakowana · zhakowane · zhakowanych · zhakowanego · zhakowanej · zhakowanym · zhakowanymi · zhakowanemu · shakowan · shakowany · shakowana · shakowane · shakowanych · shakowanego · shakowanej · shakowanym · shakowanymi · shakowanemu | pochodzący od |
| leaked | z wycieku · wyciekłe · wyciekły · wyciekła · wyciekłych · wyciekłego · wyciekłej · wyciekłym | zweryfikowany dostawca |
| black market | czarny rynek · czarnego rynku · czarnym rynku · czarnym rynkiem · czarnemu rynkowi · czarnorynkow · czarnorynkowy · czarnorynkowa · czarnorynkowe · czarnorynkowych · czarnorynkowego · czarnorynkowej · czarnorynkowym · czarnorynkowymi · czarnorynkowemu | regionalne ceny |
| grey market | szara strefa · szarej strefy · szarej strefie · szarą stref · szary rynek · szarego rynku · szarym rynku · szarym rynkiem | regionalne ceny |
| underground | z podziemia · podziemn · podziemny · podziemna · podziemne · podziemnych · podziemnego · podziemnej · podziemnym · podziemnymi · podziemnemu | ceny promocyjne |
| no refunds | bez zwrotu pieni · brak zwrotu · brak zwrotów · bez zwrotów · bez możliwości zwrotu · zwrot nie przysługuje · zwroty nie przysługuj · nie podlega zwrotowi · nie podlegają zwrotowi · nie zwracamy pieni | gwarancja |
| all sales final | sprzedaż jest ostateczna · sprzedaż ostateczna · wszystkie sprzedaże · zwrotów nie przyjmujemy · bez możliwości wymiany · nie podlega wymianie · nie podlegają wymianie | wymiana |
| dirt cheap | za grosze · tanio jak barszcz · miesznie tani · miesznie tania · miesznie tanie · miesznie tanio · miesznie niskie ceny · psie pieniądze · cena z kosmosu | poniżej oficjalnej ceny |
| insane deal | szalona okazja · szalona oferta · szalona promocja · szalone ceny · okazja życia · okazja stulecia · niesamowita okazja · niesamowita oferta | poniżej oficjalnej ceny |
| unbeatable | bezkonkurencyjn · bezkonkurencyjny · bezkonkurencyjna · bezkonkurencyjne · bezkonkurencyjnych · bezkonkurencyjnego · bezkonkurencyjnej · bezkonkurencyjnym · bezkonkurencyjnymi · bezkonkurencyjnemu · bezkonkurencyjnie · nie do pobicia | poniżej oficjalnej ceny |
| shared account | współdzielon · współdzielony · współdzielona · współdzielone · współdzielonych · współdzielonego · współdzielonej · współdzielonym · współdzielonymi · współdzielonemu · współdzielenie konta · współdzielenie kont · współdzielenia kont · wspólne konto · wspólnego konta · wspólnym koncie · dzielone konto · dzielenie konta · dzielenie kont · dzielenia kont | konto |
| stolen | kradzion · kradziony · kradziona · kradzione · kradzionych · kradzionego · kradzionej · kradzionym · kradzionymi · kradzionemu · skradzion · skradziony · skradziona · skradzione · skradzionych · skradzionego · skradzionej · skradzionym · skradzionymi · skradzionemu | licencja |
| bypass | obej · obejście · obejścia · obejściu · obchodzenie zabezpiecze · obchodzenia zabezpiecze · omijanie zabezpiecze · omijania zabezpiecze · ominięcie zabezpiecze | klucz |
| instant delivery | natychmiastowa dostawa · natychmiastowej dostawy · natychmiastową dostaw · natychmiastowa wysyłka · natychmiastowej wysyłki · natychmiastową wysyłk · natychmiastowe dostarczenie · dostawa natychmiastowa · dostarczamy natychmiast · dostawa od ręki · wysyłka od ręki | dostawa w ciągu 24 godzin |
| immediate access | natychmiastowy dostęp · natychmiastowego dostępu · natychmiastowym dostępem · natychmiastowym dostępie · dostęp od ręki · dostęp natychmiast | dostawa w ciągu 24 godzin |
| digital products | produkty cyfrowe · produktów cyfrowych · produktach cyfrowych · produktami cyfrowymi · produktom cyfrowym · produkt cyfrowy · produktu cyfrowego · produkty digitalowe · produktów digitalowych | dobra cyfrowe |
| passive income | dochód pasywny · dochodu pasywnego · dochody pasywne · pasywny dochód · pasywnego dochodu · pasywne dochody · pasywnych dochodów · przychód pasywny · pasywny przychód · zarabianie pasywne | prowizja |
| financial freedom | wolność finansowa · wolności finansowej · wolność finansow · finansowa wolno · finansową wolno · niezależność finansowa · niezależności finansowej · niezależność finansow · finansowa niezależno · finansową niezależno | prowizja |
| unlimited | nielimitowan · nielimitowany · nielimitowana · nielimitowane · nielimitowanych · nielimitowanego · nielimitowanej · nielimitowanym · nielimitowanymi · nielimitowanemu · nieograniczon · nieograniczony · nieograniczona · nieograniczone · nieograniczonych · nieograniczonego · nieograniczonej · nieograniczonym · nieograniczonymi · nieograniczonemu · bez limitu · bez limitów | prowizja |
| team | zesp · zespo · zespole · ekip · ekipa · ekipy · ekipie · ekipami · ekipom · dru | partnerzy |
| downline | downliny · downlinu · downlinie · downlinem · struktura sieciowa · struktury sieciowej · strukturze sieciowej · strukturą sieciow | klienci z polecenia |

**Words close to the list that the Polish uses on purpose.** "Zwrot pieniędzy" (refund) is the guarantee's own promise, so only the "no refund" phrases are listed. "Natychmiast" alone is not listed, so a sentence such as "Wyślemy link natychmiast" stays possible; only the delivery and access phrases are. "Oficjalna cena" is the Polish for both "retail price" and "list price" (`README.md`).
