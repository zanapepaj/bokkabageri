# Bokka Bageri – prøvebutikk

Denne utgaven kan testes uten kundedata. Bruk knappen «Fyll inn testdata». Prøvebutikken har ingen tilkobling til bestillingsarket, Vipps, SMS eller e-post. En oppfriskning fjerner alle ønsker.

## Prøv et annet utvalg

Åpne «Se bakeplanen», velg «Velg utvalg», huk av varene du ønsker og trykk «Vis menyen». Valget gjelder bare denne fanen og forsvinner ved ny innlasting. Ta en vare ut av vogna før du skjuler den. Ønsker som allerede er lagt i bakeplanen, blir stående. «Alt», «Brød» og «Søtt» endrer bare hva som vises i butikken.

Menyen viser ni varer med bilder. Bokkabrød koster 55 kr, valnøttbrød 60 kr og surdeigsbrød 50 kr. Ciabatta koster 12 kr per stykk eller 100 kr for ti. Brioche har prisforslag på 75 kr. Sjokoladecookie, pistasjsnurr og vaniljebolle kan vises fra bakeplanen. Bakefrister og mengder er eksempler. Kontroller ingredienser, allergener, priser og kapasitet før salg.

I `dist/meny.js` angir feltet `enabled` om varen vises fra start. Produkter med identisk `group` deler kapasitet. For nye varer med egen deig må du også legge til gruppen i `rules.batches`. Bytt ut illustrasjonen med et bilde ved å angi `photo`, `alt`, `focus` og eventuelt `cloth`. Legg inn en kontrollert ingrediensliste og allergener før en vare kan settes i salg.

## Filer

- `dist/index.html` og `dist/bokka.css` utgjør visningen. Bildene, DM Sans og Caveat finnes lokalt. Overskriftene bruker installert Fraunces når den finnes, ellers Georgia eller systemets antikvaskrift. Illustrasjonen av Bokka-boblene gjenbruker originalen fra bakeriets bildemappe.
- `dist/meny.js` styrer eksempelvarer, bilder, priser, levering, antall deiger, varsel og fridager. Godkjenn meny og allergener før en eventuell lansering. Brødets starter må avklares. Sjekk også om gul sone er gratis fra eller først over 150 kr. Demoen bruker fra 150 kr som i vilkårene.
- `dist/bakst.js` beregner priser og mulige dager i Europe/Oslo. «Kl. 12» er bare referansetid for fristberegning.
- `dist/prove.js` simulerer innsending og samler anonyme ønsker i minnet. Den skal ikke motta reelle ordre.
- `dist/butikk.js` viser menyen, vogna, datovalg, kontaktskjema, gjennomgang og bakeplanen.

Bruk `provebutikk` som arbeidsmappe. Start for eksempel `python3 -m http.server 8000 --directory dist` og åpne `http://localhost:8000/`. Dette påvirker ikke den eksisterende forsiden. Kjør `node --test tests/bakst.test.mjs` med Node 24. Ingen installasjon kreves. `?test=feil` simulerer en feil ved første innsending.

## Produktbilder

Ti KI-bearbeidede produktbilder basert på bakeriets egne fotografier ligger i menyen. Originalene er holdt utenfor prosjektet. Kontroller farger og konturer, særlig ved kanter som måtte fylles ut. Den andre siden av ciabattaen vises via feltet `inside` i `dist/meny.js`.

Velg `cloth` i menyen for å plassere frilagte bilder på en rutete vektorbakgrunn. Bruk `salvie` for grønt eller `fersken` for rosa. Bakgrunnene kan redigeres i `dist/assets/brand/`. Utelat feltet ved vanlige fotografier.

## Fra Instagram

Bruk originalbilder fra bakeriet. Legg et bilde i `dist/assets/images/produkter/` og oppgi filnavn og alternativ tekst i menyen. Legg eventuelt til et godkjent innlegg i moments med product, photo, alt, caption og postUrl. En lokal MP4 i samme mappe kan angis i video-feltet. Originalinnlegg åpnes separat. Et nettsted som bruker disse filene kan lenke rett til varen med `?bakst=surdeigsbrod`, `?bakst=biscoff` eller `?bakst=kanelbolle`. En ukjent vare endrer ikke vogna. Dagens eksempler er lokale bakebilder uten bekreftede innlegg.

## Leveringskart

Åpne `dist/levering.html` via webserveren. Sonegrensene er 500, 1 000 og 1 500 meter fra det samme utgangspunktet som på dagens kart. Kartet bruker Leaflet og OpenStreetMap. Soneskissen og prisene vises også når kartbiblioteket ikke lastes. `dist/soner.js` beregner avstander til nærmeste 10 meter og tegner grensen for hvert fargefelt. `dist/kart.js` bruker priser fra menyen og ber bare om posisjon ved knappetrykk.

## Før reelle bestillinger

Behold den gamle siden og dens avstemning, tilbakemelding, kart og interessepåmelding urørt under test. Ingen av demoens testfunksjoner eller planvisning skal følge med i en offentlig versjon.

Bruk en privat kopi av BokkaIntake.gs og et eget testark. Innfør en separat bestillingstype som kan testes uten å endre weekend_order. Behold skjemakodet POST for det eksisterende Apps Script-oppsettet. Forslag til kontrakt finnes under. Denne inngangen er ikke aktivert.

| Felt | Innhold |
|---|---|
| form_type | bake_request_v1 |
| request_id | Stabil UUID for samme innsending ved nytt forsøk |
| mode | weekend, date eller flex |
| day, alternative | Lokale datoer som YYYY-MM-DD. Tomme ved flex |
| method | pickup eller delivery |
| fornavn, mobil, epost, adresse | Kun nødvendig kontaktinfo. E-post valgfri og adresse kun ved levering |
| antall_klassisk_surdeigsbrod, antall_kanelbolle, antall_biscoff_cookies | Ikke-negative heltall. Bruk feltet field på produktet |

Svar ved mottak kan være `{"ok":true,"request_id":"…","status":"pending","amount":110,"delivery_fee":null}`. Ved avslag brukes `{"ok":false,"code":"unavailable","alternatives":[]}`. Behold innholdet i vogna ved feil. Nettleseren skal bare vise mottatt etter et gyldig svar. Ikke send til gammel reserveinngang.

Serveren må kontrollere aktiv meny, antall, dato, rabatter, sone og kapasitet. Skill ubehandlede ønsker fra bekreftet bakst. Samle fleksible ønsker per deig i et privat ark og gi bare bakeren innsyn. Sørg for at duplikater får samme svar og at godkjenning sjekker og reserverer kapasitet under samme lås. En ny dato må avtales med kunden. Test to konkurrerende ønsker om siste plass, avbestilling og gjenåpnet kapasitet før bytte av forside. Hold alle nøkler og kundeopplysninger utenfor offentlig kode.
