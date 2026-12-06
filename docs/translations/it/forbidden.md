# Italian forbidden strings

- Source: `docs/brand/copy-rules.md`, "Never use — CI-scanned", and `scripts/forbidden-copy.json`
- Language: Italian (`it`)

E11.10-15 adds these terms to `scripts/forbidden-copy.json`, one `{ "term", "replacement" }` entry per Italian term, so the forbidden-copy scan refuses them in the Italian copy and content. The English terms stay on the list and are scanned in Italian files too. That matters most for `team`: Italian uses the English loanword, and the English entry already refuses it.

Rule 3 of the list applies: adding a term is a copy decision, removing one is a brand decision.

**How the terms are written.** The scan matches a whole word or phrase, ignoring case: `\b<term>\b`, without Unicode mode. In that pattern an accented letter (à, è, é, ì, ò, ù) counts as the end of a word, and a plain letter after the term stops the match. So:

- **Every ending is listed as its own term.** `rubato` does not refuse "rubata", so "rubata", "rubati" and "rubate" are listed too.
- **An accented letter inside a phrase is fine.** `libertà finanziaria` refuses "libertà finanziaria". No term ends in an accented letter.
- **An apostrophe is fine.** `consegna all'istante` refuses "consegna all'istante".

Every term below was checked against the scan's own pattern. Each one matches the words it is written for. None matches any file the scan reads today, any term already on the list, or any Italian text in `docs/translations/it/`. The Italian feminine plural "clandestine" is not listed here, because the French entry `clandestine` already refuses it.

| English entry | Italian terms (never use) | Use instead |
|---|---|---|
| cracked | craccato · craccata · craccati · craccate · crackato · crackata · crackati · crackate · piratato · piratata · piratati · piratate · versione pirata | proveniente da |
| hacked | hackerato · hackerata · hackerati · hackerate · account violato · account violati · account bucato · account bucati | proveniente da |
| leaked | trapelato · trapelata · trapelati · trapelate · account trapelato · credenziali trapelate · credenziali rubate | fornitore verificato |
| black market | mercato nero · borsa nera | prezzi regionali |
| grey market | mercato grigio · mercato parallelo · importazione parallela · import parallelo | prezzi regionali |
| underground | sottobanco · clandestino · clandestina · clandestini · mercato sotterraneo | prezzi promozionali |
| no refunds | nessun rimborso · niente rimborsi · non rimborsabile · non rimborsabili · senza rimborso · rimborso escluso | garanzia |
| all sales final | vendita definitiva · vendite definitive · tutte le vendite sono definitive · nessun reso · niente resi · resi non accettati | sostituzione |
| dirt cheap | prezzo stracciato · prezzi stracciati · praticamente regalato · praticamente regalati · quattro soldi · due soldi · supereconomico · supereconomica · supereconomici · supereconomiche · super economico · super economici · prezzi bassissimi | sotto il prezzo di listino |
| insane deal | affare pazzesco · affari pazzeschi · offerta pazzesca · offerte pazzesche · prezzo pazzesco · prezzi pazzeschi · affarone · affaroni · occasione incredibile · offerta incredibile | sotto il prezzo di listino |
| unbeatable | imbattibile · imbattibili | sotto il prezzo di listino |
| shared account | account condiviso · account condivisi · condivisione dell'account · condivisione account · abbonamento condiviso · abbonamenti condivisi | account |
| stolen | rubato · rubata · rubati · rubate · refurtiva | licenza |
| bypass | aggirare · aggirato · aggirata · aggirati · aggiramento · bypassare · bypassato · bypassata | chiave |
| instant delivery | consegna immediata · consegne immediate · consegna istantanea · consegna lampo · consegna all'istante · consegna in pochi secondi · consegna in tempo reale · consegnato subito · consegnata subito · consegniamo subito · ricevi subito | consegna entro 24 ore |
| immediate access | accesso immediato · accesso istantaneo · accesso subito · accedi subito · subito disponibile · subito disponibili | consegna entro 24 ore |
| digital products | prodotti digitali · prodotto digitale | beni digitali |
| passive income | reddito passivo · redditi passivi · entrate passive · guadagno passivo · guadagni passivi · rendita passiva | commissione |
| financial freedom | libertà finanziaria · libertà economica · indipendenza finanziaria · indipendenza economica | commissione |
| unlimited | illimitato · illimitata · illimitati · illimitate · senza limiti · guadagni infiniti | commissione |
| team | squadra · squadre | partner |
| downline | struttura piramidale · schema piramidale · vendita piramidale · marketing multilivello · multilivello | clienti invitati |

**Words close to the list that the Italian uses on purpose.** "Rimborso" (refund) is part of the guarantee's own promise ("Risolto, sostituito o rimborsato."), so only the "no refund" phrases are listed. "Subito" alone is not listed: it also means "right away" in ordinary sentences ("ti scriviamo subito"). Only the delivery and access phrases are listed. "Immediato" alone is not listed either, for the same reason. "Prezzo di listino" is the Italian for both "retail price" and "list price" (`README.md`). "Il più economico" names the cheapest country in the price comparison table, as the English "Cheapest" does, so "economico" alone is not listed; "supereconomico" and "super economico" are.
