# Bakeønsker med Google Sheets

Kandidat, ikke publisert. Ingen nettbestillinger før send.js har riktig adresse. Ingen kundeopplysninger eller nøkler i Git.

Bruk et eget, privat regneark for fleksible ønsker hvis det gamle arket allerede har et tilknyttet skript. Ikke bytt ut eksisterende doPost eller koble til gamle utsendinger.

1. Start med et tomt, privat testark. Åpne Utvidelser → Apps Script. Lim inn hele Bokka.gs i et nytt, tomt prosjekt knyttet til arket. Kjør setup én gang som eier. Sjekk at Bakeplan bare er tilgjengelig for bakeriet.
2. Distribuer som nettapp som kjører som eier. Offentlig POST må fungere uten innlogging. Ingen leserute. Legg kun nettappens offentlige /exec-adresse i send.js, aldri en redigeringslenke.
3. Kjør python3 build.py og node check.mjs herfra. Test dist over HTTPS med fiktive data i testarket. Kontroller kvittering, én rad ved nytt forsøk, feil ved avbrudd, priser og manuell status. Kontroller at en anonym besøkende ikke kan lese arket.
4. Gjenta med privat driftsark og egen distribusjon etter test. Sjekk meny, allergener og kapasitet før dist publiseres i roten. Behold øvrige sider og eksisterende ressurser. Fjern noindex ved lansering.

Bakeplan viser ønsket og alternativ dato. Kontroller kapasitet manuelt før du avtaler dato, leveringspris og tidspunkt på SMS. Fyll inn avtalt dato og velg Godkjent eller Avslått. Ingen automatisk SMS, reservasjon eller varsling. Følg med på nye rader og slett personopplysninger når de ikke trengs lenger. Offentlig innsending kan motta spam.

Bygg fra den fastlåste prøvebutikken. Ved menyendring må både frontend og Apps Script bygges og distribueres på nytt. Oppdater byggereglene ved endring i malene. Testene bruker en simulert lagring.
