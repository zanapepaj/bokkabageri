# Bakeønsker med Google Sheets

Koblet til Bokka Intake. Nettadressen i send.js er offentlig. Ingen kundeopplysninger eller private innstillinger i Git. Bakeplan er privat i bestillingsarket. Kontroller kapasitet og avtal dato, tidspunkt og eventuell leveringspris på SMS. Endre status manuelt til Godkjent eller Avslått. Ingen automatiske meldinger eller reservasjoner.

Bygg med python3 build.py fra denne katalogen. Kjør node check.mjs og node --test ../provebutikk/tests/*.mjs. Testene bruker simulert lagring. dist er kandidaten for publisering. Behold øvrige sider og gamle ressurser.

Bokka.gs er en frittstående mal for et eget tomt ark. Ikke erstatt Bokka Intake med malen. I driftsprosjektet er koden avgrenset til flexibleBokka_, med book_() for eksisterende ark og rateOk_ for nye forespørsler. Behold eksisterende ruting. Oppdater begge sider ved menyendring. Oppdater byggereglene ved endring av malene i provebutikk.
