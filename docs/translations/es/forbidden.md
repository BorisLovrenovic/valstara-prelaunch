# Spanish forbidden strings

- Source: `docs/brand/copy-rules.md`, "Never use — CI-scanned", and `scripts/forbidden-copy.json`
- Language: Spanish (`es`)

E11.10-17 adds these terms to `scripts/forbidden-copy.json`, one `{ "term", "replacement" }` entry per Spanish term, so the forbidden-copy scan refuses them in the Spanish copy and content. The English terms stay on the list and are scanned in Spanish files too, as are the German, French, Polish, Swedish and Italian ones.

Rule 3 of the list applies: adding a term is a copy decision, removing one is a brand decision.

**How the terms are written.** The scan matches a whole word or phrase, ignoring case: `\b<term>\b`, without Unicode mode. In that pattern an accented letter (á, é, í, ó, ú, ü, ñ) counts as the end of a word, and a plain letter after the term stops the match. So:

- **Every ending is listed as its own term.** `robado` does not refuse "robada", so "robada", "robados" and "robadas" are listed too.
- **An accented letter inside a term is fine.** `baratísimo` refuses "baratísimo". No term starts or ends with an accented letter.
- **A phrase is listed where one word alone would refuse ordinary Spanish.** "Filtrar" also means "to filter", so only the leak phrases are listed ("cuenta filtrada", "credenciales filtradas"), never "filtrado" alone.

Every term below was checked against the scan's own pattern. Each one matches the words it is written for. None matches any file the scan reads today, any term already on the list, or any Spanish text in `docs/translations/es/`. "clandestino" and "clandestina" are not listed here, because the Italian entries `clandestino` and `clandestina` already refuse them; their plurals are listed.

| English entry | Spanish terms (never use) | Use instead |
|---|---|---|
| cracked | crackeado · crackeada · crackeados · crackeadas · pirateado · pirateada · pirateados · pirateadas · versión pirata · copia pirata · copias piratas | procedente de |
| hacked | hackeado · hackeada · hackeados · hackeadas · cuenta vulnerada · cuentas vulneradas | procedente de |
| leaked | cuenta filtrada · cuentas filtradas · credenciales filtradas · contraseña filtrada · contraseñas filtradas | proveedor verificado |
| black market | mercado negro · estraperlo | precios regionales |
| grey market | mercado gris · importación paralela · importaciones paralelas | precios regionales |
| underground | clandestinos · clandestinas · mercado sumergido | precios promocionales |
| no refunds | sin reembolso · sin reembolsos · no reembolsable · no reembolsables · no hay reembolsos · sin devoluciones · no se admiten devoluciones | garantía |
| all sales final | venta definitiva · ventas definitivas · todas las ventas son definitivas · no se aceptan devoluciones · sin cambios ni devoluciones | sustitución |
| dirt cheap | baratísimo · baratísima · baratísimos · baratísimas · superbarato · superbarata · superbaratos · superbaratas · súper barato · súper baratos · tirado de precio · tirados de precio · precio de risa · precios de risa | por debajo del precio oficial |
| insane deal | chollo · chollos · chollazo · chollazos · oferta increíble · ofertas increíbles · precio increíble · precios increíbles · oferta brutal · ofertas brutales · precio de locura · precios de locura | por debajo del precio oficial |
| unbeatable | imbatible · imbatibles · inmejorable · inmejorables | por debajo del precio oficial |
| shared account | cuenta compartida · cuentas compartidas · suscripción compartida · suscripciones compartidas · compartir cuenta | cuenta |
| stolen | robado · robada · robados · robadas | licencia |
| bypass | eludir · eludido · eludida · burlar · saltarse el bloqueo | clave |
| instant delivery | entrega inmediata · entregas inmediatas · entrega instantánea · entregas instantáneas · entrega al instante · entrega en segundos · entrega en tiempo real · lo recibes al momento · recíbelo al instante | entrega en 24 horas como máximo |
| immediate access | acceso inmediato · acceso instantáneo · acceso al instante · accede al instante · disponible al instante | entrega en 24 horas como máximo |
| digital products | productos digitales · producto digital | bienes digitales |
| passive income | ingresos pasivos · ingreso pasivo · renta pasiva · rentas pasivas · ganancias pasivas | comisión |
| financial freedom | libertad financiera · libertad económica · independencia financiera · independencia económica | comisión |
| unlimited | ilimitado · ilimitada · ilimitados · ilimitadas · sin límites · sin límite · ganancias infinitas | comisión |
| team | equipo · equipos | partners |
| downline | estructura piramidal · esquema piramidal · venta piramidal · marketing multinivel · multinivel | clientes invitados |

**Words close to the list that the Spanish uses on purpose.** "Reembolso" (refund) is part of the guarantee's own promise ("Resuelto, sustituido o reembolsado."), so only the "no refund" phrases are listed. "Barato" alone is not listed: "El más barato" names the cheapest country in the price comparison table, as the English "Cheapest" does; only the "dirt cheap" forms are. "Inmediato" and "al instante" alone are not listed either, because they also describe ordinary things ("te escribimos al instante" is not a delivery claim); only the delivery and access phrases are. "Precio oficial" is the Spanish for both "retail price" and "list price" (`README.md`).
