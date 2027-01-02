# AGENTS.md — Relax

## Dokumentationspflicht

[Ausbildung und Methodenkarten zu Reich (inkl. Freud und Orgon), Lowen (Übungen 1–6 und 5A aus dem Handbuch) und TRE](ARCHITECTURE.md#ausbildung--methoden)

Jede Änderung und Erweiterung muss im selben Commit in der fachlich passenden
Dokumentation beschrieben und von hier aus intuitiv verlinkt werden. Der Einstieg
ist [ARCHITECTURE.md](ARCHITECTURE.md); es beschreibt Knowledge Base und Vault-
Integration. Firebase Hosting-Konfiguration und Ziele stehen in
[FIREBASE.md](FIREBASE.md) und werden durch `firebase.json` sowie `.firebaserc`
konkret festgelegt. Dieses Repo definiert keine Cloud Functions.

**Simplicity (Owner 2026-11-11):** So simpel wie möglich. Ausnahme nur `vitalos/prod`. CI-Spine: Check auf PR und `master` → Org-Bot mergt grün → Deploy (vos#187).

**Klienten-Gespräch → Workspace (Owner 2026-12-08):** Spricht Daniel über einen
konkreten Klienten → Substanz in `~/.local/Klienten/<slug>/`, **nicht nur**
`KLIENT.md` (auch `ANAMNESE.md`, `NOTES-*`/`STRATEGIE-*`, Maps, `client.json`/
`client.env` je Thema). Coach-Muster → `~/.local/Klienten/COACH.md`. SOT:
`~/.local/Klienten/AGENTS.md` / `~/AGENTS.md` §5. Nicht nur Chat.

<!-- release-weg:start -->
## Release-Weg und Branches (Relax)

Stand 2026-11-30. Entscheid: `org/DECISIONS/2026-11-30-trunk-based-dev-repos.md` in vos (PR nimmsel23/vos#187).

**`master` ist der einzige Hauptbranch** (+ Shell-Pin auf `origin/master`)

| Branch | Rolle | Lokal |
|---|---|---|
| `master` | **Standalone-Prod** (eigene Hosting-Site, siehe `firebase.json`/`.firebaserc`). PRs gehen direkt hierher. Check läuft auf dem PR und auf jedem Push. Live-Deploy nur per CI (`Live Deploy (Relax master)`) | Agenten arbeiten auf `codex/`, `vibe/`, `claude/`, `research/`, `orch/` |
| `dev` | liegt noch remote, wird nicht benutzt. Nicht löschen, nicht neu anlegen | nein |
| `vitalos` | **Legacy** (darf remote noch existieren) — kein Pin-Ziel mehr | nicht für Shell nutzen |

- Agenten öffnen PRs gegen `master`. Der Org-Bot mergt, sobald `check` grün ist. Kein Promote `dev` → `master`.
- `automerge.yml` und `automerge-pr.yml` liegen unter `.github/workflows.disabled/`. Dependabot zielt auf den Default-Branch `master`.
- Preview: ein Kanal je PR. Kein fester Kanal `dev`.
- Shell: `vos-release` / `vos-ship` pinnt `origin/master` (detached im `*-app`) und bumpt den Meta-Pointer → `deploy-shell.yml`. Vorher `vos-overview`.
- `.gitmodules` im Meta-Repo: `branch = master`. Kein Auto-Vorspulen eines App-Branches `vitalos` mehr.
- Parallel-Branches/Worktrees nur mit Owner-Ausnahme.
- Default-Branch des Repos ist `master`; die Workflows auf `master` bestimmen das Live-Verhalten.
<!-- release-weg:end -->

## Vite 8 / Rolldown

`vite.config.js` enthält `fixRolldownPreloadMarker`. Rolldown hängt sonst an
`__VITE_PRELOAD__` einen Hash; Vite ersetzt nur die Marke und lässt `[]<hash>`
im Bundle (SyntaxError → Blackscreen, wie bei `vos-6pack.web.app`). Plugin nicht
entfernen — Relax nutzt `React.lazy` und hat Capacitor-Deps für Native.

## Commit-Nachrichten für das VOS-Changelog

- Formuliere den Titel so, dass Nutzer die sichtbare Änderung ohne Commit-Diff verstehen. Nenne die betroffene Ansicht oder Aktion und das konkrete Ergebnis, etwa `fix(workout): Trainingsentwurf nach Reload wiederherstellen`.
- Verwende `feat` für neue Funktionen und `fix` für Fehlerkorrekturen. Kennzeichne reine Technik- oder Doku-Änderungen entsprechend, damit sie aus dem Changelog herausgefiltert werden können.
- Prüfe bei einem Squash den endgültigen Commit-Titel auf `master`. Der Changelog übernimmt die Titel der dort veröffentlichten Änderungen.
