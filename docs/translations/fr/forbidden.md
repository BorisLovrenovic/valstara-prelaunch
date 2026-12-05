# French forbidden strings

- Source: `docs/brand/copy-rules.md`, "Never use — CI-scanned", and `scripts/forbidden-copy.json`
- Language: French (`fr`)

E11.10-09 adds these terms to `scripts/forbidden-copy.json`, one `{ "term", "replacement" }` entry per French term, so the forbidden-copy scan refuses them in the French copy and content. The English terms stay on the list and are scanned in French files too.

Rule 3 of the list applies: adding a term is a copy decision, removing one is a brand decision.

**How the terms are written.** The scan matches a whole word or phrase, ignoring case: `\b<term>\b`, without Unicode mode. In that pattern an accented letter counts as the end of a word. So a French word that ends in an accented letter is listed without that letter: `pirat` refuses piraté, piratée, piratés and piratées. It does not refuse "pirate" or "piratage", because the next letter there is a plain one. A word that begins with an accented letter is listed without it: `quipe` refuses équipe, and `quipes` refuses équipes. Every term below was checked against the scan's own pattern. Each one matches the words it is written for, and none matches any file the scan reads today. The masculine singular "volé" is the one form the scan cannot catch without also catching the common word "vol" (flight, theft). The French text was checked by hand for it, and the feminine and plural forms are on the list.

| English entry | French terms (never use) | Use instead |
|---|---|---|
| cracked | crack · craqu | provenant de |
| hacked | hack · pirat | provenant de |
| leaked | fuit · divulgu | fournisseur vérifié |
| black market | marché noir · marchés noirs | prix régionaux |
| grey market | marché gris · marchés gris · marché parallèle · marchés parallèles | prix régionaux |
| underground | clandestin · clandestine · clandestins · clandestines | prix promotionnels |
| no refunds | sans remboursement · aucun remboursement · non remboursable · non remboursables | garantie |
| all sales final | vente définitive · ventes définitives · vente ferme · ventes fermes · ni reprise ni échange · ni repris ni | remplacement |
| dirt cheap | prix cass · prix brad · prix sacrifi | sous le prix officiel |
| insane deal | affaire de folie · offre de folie · promo de folie · affaire en or | sous le prix officiel |
| unbeatable | imbattable · imbattables · défiant toute concurrence | sous le prix officiel |
| shared account | compte partag · comptes partag · partage de compte · partage de comptes | compte |
| stolen | volée · volés · volées | licence |
| bypass | contourner · contourne · contournent · contournement · contourn | clé |
| instant delivery | livraison instantanée · livraison immédiate · livré instantanément · livré immédiatement · livrée instantanément · livrée immédiatement | livré sous 24 heures |
| immediate access | accès immédiat · accès instantan | livré sous 24 heures |
| digital products | produits numériques · produit numérique · produits digitaux · produit digital | biens numériques |
| passive income | revenu passif · revenus passifs | commission |
| financial freedom | liberté financière | commission |
| unlimited | illimit · sans limite · sans limites | commission |
| team | quipe · quipes | partenaires |
| downline | downlines | clients parrainés |

Every French text in `docs/translations/fr/` was scanned with the same rule against these terms and the English list, with no hit.
