# Relax Firebase

Relax verwendet Firebase Hosting im Projektalias `fitness-aos`. Die App-Site
`vos-relax` und der Redirect `relax-vos-redirect` sind in
[`firebase.json`](firebase.json) definiert; die Target-Zuordnung steht in
[`.firebaserc`](.firebaserc).

Der Release-Workflow auf `master` veröffentlicht die Standalone-App. Ein
Preview-Channel ist kein Live-Release. Vor Veröffentlichung das konkrete
Hosting-Target und Projekt prüfen.

Dieses Repo besitzt keinen Cloud-Functions-Quellcode. Firestore Rules werden
zentral im VitalOS-Meta-Repo gepflegt und nicht aus Relax deployt. Änderungen an
Hosting-Zielen, Rewrites oder Projektzuordnung müssen diese Datei im selben
Commit aktualisieren.
