# Inventur Vital-OS/relax-dev (Stand 2026-12-28, master d3a9926)

## App und Einstieg

- **App:** „Entspannungstrainer" (React 18/Vite-PWA, Capacitor-Android). Der Titel steht in `index.html:10`.
- **Einstieg:** `index.html:11` lädt `src/main.jsx:6`. Es rendert `CloudAccess` und darin `App`. `CloudAccess` verlangt nur im Cloud-Build (`__RELAX_CLOUD__`, `vite.config.js:29`) einen Google-Login (`src/components/CloudAccess.jsx:79`).
- **Navigation:** Es gibt keinen Router, nur Hash-Tabs in `src/App.jsx:17-33`.
  - Primär: dash, ausbildung, session, atem, pmr.
  - Unter „Mehr": journal, stats, physio, catalog, settings.
  - Alle 10 Views sind lazy geladen (`App.jsx:6-15`) und in `VIEWS` eingetragen (`App.jsx:33`).
  - Standard-Tab ist `ausbildung` (`App.jsx:44`), bei Port 9124 `catalog`.
  - Die Ausbildung hat eigene Unterrouten: `#ausbildung/<Abschnitt>/<Methode>` (`src/views/Ausbildung.jsx:52-60`).
- **Datenwege:**
  - Sessions und Stats gehen über den Alias `@db` (`vite.config.js:35-38`). Lokal ist das `src/lib/db/local/sessions.js`, im Cloud-Build `src/lib/db/index.firestore.js`.
  - Journal läuft über `api.get`/`api.post`. Im Cloud-Build gibt es nur `/journal` und `/theme` (`src/lib/db/firestore/appData.js:7-14`).
  - Katalog und Physio brauchen Coach `:9150`: `server.py:448-449` bindet `/api/knowledge` und `/api/physio` ein.
- **Konfigurationslücke:** `repo/.dashboard/inventory.yml` fehlt. Die Einstiege wurden direkt aus `App.jsx`, `main.jsx` und `vite.config.js` ermittelt. `PRODUCT.md` und `apps/*/PRODUCT.md` fehlen ebenfalls. Als Produkt-Referenz diente `CLAUDE.md` (Modul-Tab als Standard-Einstieg, Katalog und Physio nachgeordnet). Es gibt keine `AUDIT.md`-Dateien. `state/inventory.md` fehlt, daher gibt es keinen Verlauf.
- **Store-Build:** `src/lib/edition.js:6-10` blendet ausbildung, physio und catalog im Store-Build aus. Die Views selbst sind mit `storeGated` abgesichert, nur im Store-Build. Die Tab-Leiste filtert nicht (siehe unten).

## Funktionen nach View

| Bereich | Einstieg / Nutzeraufgabe | Stand | Was fehlt | Beleg |
|---|---|---|---|---|
| Heute (Dashboard) | Tab `dash`. Zeigt Tagesübersicht, Wochenstreifen, Streak/Stimmung und CSV-Export; Sprünge zu Atem und Modul. | benutzbar | Im Store-Build sind Teile ausgeblendet. Der Export hängt von der Backend-Route ab. | `src/App.jsx:18`, `src/views/Dashboard.jsx:3,14,39,62,78,118`, `server.py:191,195` |
| Modul (Ausbildung) | Tab `ausbildung`, Standard-Einstieg. Sieben Abschnitte: Überblick, Grundlagen, Lerncheck, Methoden, 4-Wochen-Fall, Stunde planen, Praxisnachweis. Mit Methodendetails, Praxisbestätigung aus der Session-Historie und Modul-Backup/Restore. | benutzbar | Planung, Fall und Reflexionen liegen im Browser-Storage (`STORAGE_KEY` u. a.), nicht im Backend. Kursfidelität laut `NEXT.md` noch abzugleichen. Im Cloud-Build gibt es nur ein Modul-Backup (`loadModuleBackup`). | `src/App.jsx:19`, `src/views/Ausbildung.jsx:5,12,52,489,493-743`, `src/views/Ausbildung.data.js`, `src/lib/training/moduleBackup.js`, `src/lib/db/firestore/appData.js:27` |
| Praxis (Session) | Tab `session`. Praxis-Einträge mit Technik, Zeitphasen, Stimmung vorher/nachher und Notiz anlegen. Entwurf-Autosave, CSV-Export. | benutzbar | – | `src/App.jsx:20`, `src/views/Session.jsx:3-5,203,255-257,304`, `src/lib/training/sessionDraft.js`, `src/lib/db/local/sessions.js:19`, `server.py:232,243` |
| Atem | Tab `atem`. Muster nach Kategorien, Orb-Player im Vollbild mit Phasentimer, Abschluss mit Stimmungsabfrage loggt in die Session. Prefs, Streak und Kursbezug (nur Owner-Build). | benutzbar | – | `src/App.jsx:21`, `src/views/Breath.jsx:3-10,309,392`, `src/components/breath/BreathPlayer.jsx`, `src/lib/breath/patterns.js`, `tests/breath.test.mjs` |
| PMR | Tab `pmr`. Geführte Progressive Muskelrelaxation: 9 Muskelgruppen, Phasen Anspannen 5 s und Nachspüren 30 s, Probelauf mit der ersten Gruppe, Pause zwischen den Phasen. | halb fertig | Kein Speichern in Session oder Journal und keine Anbindung an Stats (Datei importiert keine DB-Funktion). In `STORE_TABS` nicht aufgeführt. | `src/App.jsx:22`, `src/views/PMR.jsx:4-18,24-40` |
| Journal | „Mehr" → `journal`. Tageseintrag als Markdown laden und speichern. | benutzbar | Nur der Tageseintrag in `Journal.jsx`. Die Backend-Route `/journal/list` wird vom Frontend nicht aufgerufen (kein Treffer in `src/`). | `src/App.jsx:26`, `src/views/Journal.jsx:15,47`, `server.py:316,327,339`, `src/lib/db/firestore/appData.js:8` |
| Stats | „Mehr" → `stats`. Auswertung der letzten Tage (Gesamt, Stimmung Δ, Streak). | benutzbar | Hängt von `/stats/summary` ab. Der Leerzustand ist für den Store-Build vorbereitet. | `src/App.jsx:27`, `src/views/Stats.jsx:3,46-73`, `src/lib/db/local/sessions.js:47`, `server.py:191` |
| Physio-Timeline | „Mehr" → `physio`. Ereignisse (Mahlzeit, Training etc.) erfassen und Cortisol/Dopamin/Glukose simulieren. Diagramm, Event-Liste, Simulation per `POST /api/physio/simulate`. | halb fertig | Zusatzbereich ohne Beleg für Individualwirkung (Leitplanke in `CLAUDE.md`). Die Oberfläche ist teils englisch. Der Zustand ist nur im Zustand-Store, nicht persistent. Im Cloud-Build nicht nutzbar (`api.fetch` wirft). | `src/App.jsx:28`, `src/views/PhysioTimeline.jsx:1-7,28-34,141`, `src/components/physio/SimulationControls.jsx:24`, `src/store/physioStore.js:6`, `server/physio_fastapi.py:103`, `server.py:449`, `src/api.js:59-63` |
| Katalog (Substanzen/KB) | „Mehr" → `catalog`. Substanzliste, Modal mit Übersicht, Molekülen und Vault-Tab, Graph-Toggle (Reactflow). | benutzbar (nur lokal/Coach) | Braucht Coach und die lokale KB-DB. Der Vault-Tab setzt lokale Vault-Dateien voraus. Im Cloud-Build nicht nutzbar. Zusatzbereich laut `CLAUDE.md`. | `src/App.jsx:29`, `src/views/SubstanceCatalog.jsx:30,45,57,490`, `src/components/KnowledgeGraph.jsx:418,447,470,493`, `server/knowledge/fastapi_api.py:343,367,478,482,494` |
| Einstellungen | „Mehr" → `settings`. Meditations-Erinnerung (Benachrichtigung) und App-Update-Panel. | benutzbar, schmal | Nur zwei Panels. Die Überschrift „Settings" ist englisch. Die Theme-Wahl liegt im Header (`App.jsx:61`), nicht hier. | `src/App.jsx:30`, `src/views/Settings.jsx:7-10`, `src/components/MeditationReminder.jsx`, `src/components/AppUpdatePanel.jsx`, `src/lib/meditationReminder.js` |
| Theme (Header) | Header-Button wechselt zwischen Tageszeit-Automatik und manueller Wahl (mocha/macchiato/frappe/latte). | benutzbar | Die Backend-Route `/theme` wird von `App.jsx` nicht genutzt (kein `api`-Import). `CLAUDE.md` nennt dagegen Persistenz über `/theme`. | `src/App.jsx:49,61-67,83`, `src/hooks/useCircadianTheme.js`, `server.py:351,356` |
| Cloud-Login | Im Cloud-Build ist Google-Login vor der App Pflicht. | benutzbar | Nur im Cloud-Build aktiv. | `src/components/CloudAccess.jsx:56-86`, `src/main.jsx:6`, `src/firebase.js` |

## Nicht erreichbare oder unklare Views

- **Keine verwaiste View.** Alle 10 Dateien unter `src/views/` sind über `App.jsx:6-15,33` und die Tab-Listen (`App.jsx:17-31`) erreichbar. Eine Ausnahme ist `Ausbildung.data.js`, die Datenquelle der Ausbildung und keine View.
- **Store-Build, Tab-Leiste (unklar):** `isTabHidden`, `STORE_TABS`, `STORE_HIDDEN_TABS` und `tabLabel` in `src/lib/edition.js:9-20` werden in `src/` nirgends verwendet (Grep ohne Treffer außerhalb der Datei). `App.jsx` zeigt im Store-Build also weiterhin die Tabs Modul, Physio und Katalog sowie PMR an. Nur die Views sind mit `storeGated` abgesichert (`StoreGate.jsx:28`) und zeigen dort einen Rückweg. Vermutlich ist die Filterung der Tab-Leiste in der Shell (vitalos) umgesetzt (Kommentar `edition.js:3`). Das lässt sich im Repo nicht belegen. Der Standard-Tab `ausbildung` (`App.jsx:44`) führt im Store-Build zur Sperrseite.
- **PMR im Store-Build (unklar):** `pmr` ist weder in `STORE_TABS` noch in `STORE_HIDDEN_TABS`, und `PMR.jsx` ist nicht mit `storeGated` abgesichert.
- **Cloud-Build:** Physio und Katalog sind sichtbar, scheitern aber an `api.fetch` (`src/api.js:59-63`). Dort gibt es keine eigene Fehlerführung.
- **Backend ohne Frontend-Aufruf:** `/journal/list` (`server.py:339`), `/relaxation/session` und `/relaxation/sessions/progress` (`server.py:364,370`) sowie `/api/knowledge/search` und `/enrich` (`fastapi_api.py:414,465`) haben im Frontend keinen Aufrufer. `/session/latest` wurde nicht geprüft. Die Prüfung beschränkte sich auf Stichproben-Greps in `src/`.
- **Hinweis zu `server.py`:** `CLAUDE.md` nennt die Relax-Routen unter Coach `:9150`. Hier liegen sie auch als eigene FastAPI-App mit SPA-Fallback (`server.py:453-463`).

## Änderungen seit letzter Inventur

Entfällt: `state/inventory.md` existiert nicht. Die Datei `state/inventory.meta.json` ist vorhanden, wurde aber nicht ausgewertet. Dies ist die erste Inventur.
