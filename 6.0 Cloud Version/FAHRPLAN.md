# Fahrplan: KMFahrschule 5.0 – Fahrschultool planen & dokumentieren

> Dieser Plan ist bewusst in einfacher Sprache geschrieben. Er ist ein **Fahrplan/Strategiepapier** – es wird in diesem Schritt noch **nicht** programmiert. Du entscheidest danach, wann wir mit der Umsetzung starten.

---

## 1. Worum geht es? (Kontext)

Du betreibst eine Fahrschule und möchtest dein bestehendes Programm **KMFahrschule 5.0** zu einem vollständigen **Fahrschultool** ausbauen – also über die gesamte Ausbildung hinweg (von der Vorschulung bis zur Prüfungsreife). Ziel:

- Ein **Fahrschultool**, mit dem du als Fahrlehrer die Lernpunkte pro Schüler dokumentierst (Sterne-Bewertung + Bemerkungen) – beginnend mit der Vorschulung.
- Es soll auf **PC** (Verwaltung), **Tablet** (im Auto) und **Schüler-Handy** funktionieren – und überall **dieselben Daten** zeigen.
- Du möchtest es später **online stellen** und mit einem **KI-Agenten (Claude Code) weiter ausbauen** können, auch ohne selbst programmieren zu können.

### Was schon da ist
- **Frontend** (`client/`): fertige Web-Seiten (Login, Schüler-Dashboard, Kalender, Schülerprofil, Schülerblatt mit Sterne-Bewertung, Admin-Bereich). Einfache Technik (HTML/JavaScript/CSS), **kein** kompliziertes Baukasten-System – das ist gut, weil leicht zu pflegen.
- **Backend** (`server/`): ein Server-Programm (Node.js + Express) mit Datenbank (PostgreSQL), Login-Verschlüsselung und cleverer Buchungslogik (45/90-Minuten-Regeln, Puffer zwischen Orten/Fahrzeugen).
- **Vorschulung**: existiert bereits als feste Liste von Lernpunkten je Kategorie (B, BE, C, CE).

### Die zwei zentralen Probleme, die wir lösen
1. **Der „echte" Login funktioniert technisch noch nicht.** Aktuell läuft alles über Test-Knöpfe im Browser; wer einen Wert im Browser setzt, ist „Admin". Das ist unsicher und muss zuerst sauber gemacht werden.
2. **Daten liegen nur im jeweiligen Browser** (sog. „localStorage") – nicht zentral. Deshalb sieht das Tablet im Auto **andere** Daten als das Handy des Schülers. Lösung: alle gemeinsamen Daten in die **zentrale Datenbank** verschieben.

---

## 2. Grundsatz-Empfehlung (Architektur)

**Wir bauen NICHTS neu von null, sondern erweitern dein bestehendes Programm.** Begründung:
- Die bestehende Oberfläche, der Kalender und die Buchungsregeln funktionieren schon – das werfen wir nicht weg.
- Die einfache Technik (ohne komplizierten Baukasten) ist **ideal**, damit ein KI-Agent später sicher daran weiterbauen kann und du es leicht online stellen kannst.
- Das Mehrgeräte-Problem löst man **nicht** mit neuer Optik, sondern indem die Daten zentral auf dem Server liegen.

**Kernidee in einem Satz:** Ein Programm, ein Server, eine Datenbank – alle gemeinsamen Daten (Profile, Bewertungen, Bemerkungen, Lernpunkte) wandern vom Browser in die zentrale Datenbank. Im Browser bleibt nur noch der „Anmelde-Ausweis" (Login-Token).

---

## 3. Der Fahrplan in Phasen (klein, sicher, Schritt für Schritt)

Jede Phase ist ein abgeschlossenes, nutzbares Ergebnis. Reihenfolge: zuerst reparieren, was wackelt – dann das Fahrschultool, danach Komfort.

| Phase | Was passiert | Dein Nutzen danach |
|------|---------------|--------------------|
| **0. Fundament: echter Login** | Login von Admin **und** Schüler funktioniert sicher über den Server; unsichere Test-Knöpfe entfernen. | Sichere Anmeldung – Grundlage für alles Weitere. |
| **1. Profile in die Datenbank** | Schülerprofile (Name, Telefon, Kategorie, Ausweis usw.) zentral speichern statt im Browser. Vorhandene Daten einmalig importieren, damit nichts verloren geht. | Profile sind auf allen Geräten gleich. |
| **2. Lerninhalte in die Datenbank** (Highlight) | Die Lernpunkte-Liste (Vorschulung, Grundschulung …) wird echte Datenbank-Information. Das Schülerblatt lädt sie vom Server. | Das digitale Schülerblatt ist überall identisch. |
| **3. Bewertungen + Bemerkungen** (Kernziel) | Sterne-Bewertung und Notizen pro Stunde/Lernpunkt zentral speichern. Admin (Tablet) schreibt, Schüler (Handy) sieht es live. | **Das Fahrschultool funktioniert komplett auf allen Geräten.** |
| **4. Tablet-im-Auto-Feinschliff** | Große Sterne-Knöpfe, gut bedienbar, verträgt kurze Funklöcher; gute Darstellung auf Handy/Tablet/PC. | Bequemes Bewerten direkt im Auto. |
| **5. Kalender/Buchungen zentral** | Restliche Buchungs- und Sperr-Daten ebenfalls in die Datenbank. | Ein einziger, verlässlicher Kalender. |
| **6. Später: Selbst-Bearbeitung + Datenschutz** | Du kannst Lernpunkte selbst ändern (ohne Code); Ausweisfotos sicher ablegen; Datenexport/-löschung (DSGVO). | Mehr Eigenständigkeit + rechtlich sauber. |

**Empfohlener erster Umsetzungsschritt (wenn du grünes Licht gibst):** Phase 0.

---

## 4. Wie die Daten künftig strukturiert werden (vereinfacht)

Neue Tabellen in der Datenbank (im Stil der bestehenden Datei `server/scripts/migrate.js`):
- **Schüler-Profil**: Vorname, Nachname, Telefon, Halternummer, Geburtsdatum, Adresse, Kategorie, Verweis aufs Ausweisbild, Kommentar, archiviert.
- **Lernphase**: die 4 Phasen je Kategorie (Vorschulung, Grundschulung, Hauptschulung, Perfektionsschulung).
- **Lernziel**: die einzelnen Lernpunkte innerhalb einer Phase (z. B. „Sitzposition, Spiegel einstellen").
- **Bewertung**: Sterne (0–5) pro Schüler, Lernziel und Fahrstunde.
- **Bemerkung**: Notiztexte pro Schüler/Lernziel.
- **Kalender-Status**: Sperren/Öffnungen (später, Phase 5).

Die heutige fest verdrahtete Lernpunkte-Liste wird einmalig per Skript in diese Tabellen übertragen. **Wichtiger Vorteil:** Bewertungen hängen dann an einer stabilen Lernziel-Nummer statt an einem Text – ändert sich später eine Bezeichnung, gehen alte Bewertungen nicht verloren.

---

## 5. Online stellen (Empfehlung – Entscheidung später)

Du hast gewählt: **später entscheiden.** Daher hier nur die Empfehlung als Merker:

- **Empfehlung: „Render" mit EU-Server (Frankfurt).** Eine Plattform für Datenbank + Server + Web-Seiten, mit automatischer Aktualisierung bei jeder Änderung – passt perfekt zum „Weiterbauen mit KI-Agent".
- **Warum EU-Server:** Du verarbeitest Schüler-Personendaten und **Ausweisfotos**. Ein Server in der EU/Schweiz ist für den Datenschutz (DSGVO / CH-DSG) die saubere Wahl.
- **Kosten:** Gratis nur zum Testen geeignet (Server „schläft", Gratis-Datenbank kann ablaufen → Datenverlust-Risiko). Für den echten Betrieb wenige Franken/Euro pro Monat einplanen.

Wenn es so weit ist, erkläre ich dir die Kosten und richte das Schritt für Schritt mit dir ein.

---

## 6. Weiterentwickeln mit einem KI-Agenten (Claude Code)

Damit du auch ohne Programmierkenntnisse sicher weiterbauen lassen kannst, richten wir das Projekt „agenten-freundlich" ein:
- **`CLAUDE.md`** (Anleitung fürs Projekt): hält die wichtigsten Regeln fest (einfache Technik beibehalten, Daten gehören in die Datenbank, bekannte Stolperfallen). So macht der Agent keine ungewollten Umbauten.
- **Automatischer Start-Check (SessionStart-Hook)**: richtet bei jeder Web-Sitzung die Umgebung ein und prüft, dass alles läuft – der Agent startet immer von einem funktionierenden Stand. (Dafür gibt es die Fähigkeit `session-start-hook`.)
- **Kleine automatische Tests** als Sicherheitsnetz (Login, Profile, Bewertungen).
- **Kurze Erklärungen pro Ordner** (`client/`, `server/`).
- **Arbeiten in kleinen Schritten auf eigenen Zweigen (Branches)** – du kannst jede Änderung in Ruhe ansehen und notfalls zurücknehmen. Eine Phase ≈ eine überschaubare Änderung.

---

## 7. Risiken & Stolperfallen (wichtig)

1. **Datenverlust beim Umzug:** Echte Profile/Bewertungen liegen nur im Browser deines aktuellen Geräts. Vor dem Umstieg **erst exportieren/importieren** (am Gerät, wo die Daten sind), sonst sind sie weg.
2. **Browser-Speicher ist pro Gerät** – das ist der eigentliche Fehler, kein Feature. Nach dem Umzug darf nur noch der Login-Token lokal bleiben.
3. **Unsichere Test-Logins** (z. B. fester „marco@kmf.ch"-Knopf) müssen vor dem Online-Gang **raus**, sonst sind sie eine Hintertür.
4. **Frontend & Server passen aktuell nicht ganz zusammen** (unterschiedliche Feldnamen, fehlende Schritte, ein Tippfehler im Dateinamen `admin-dashbord.html`). Das wird in Phase 0 begradigt.
5. **Ausweisfotos** nicht direkt als Bild-Datenwust in der Datenbank ablegen, sondern als Datei speichern und nur den Verweis. Sensible Daten – nur mit Login sichtbar machen.
6. **Datenschutz (DSGVO/CH-DSG):** EU/CH-Server, Schüler sehen nur eigene Daten, später Export-/Löschfunktion.

---

## 8. Wichtige Dateien (für die spätere Umsetzung)

- `server/scripts/migrate.js` – hier kommen die neuen Tabellen rein.
- `server/server.js` – hier kommen die neuen Server-Funktionen (Schüler-Login, Profile, Lernpunkte, Bewertungen) rein; Tippfehler-Pfad korrigieren.
- `client/login.js` – Login geradeziehen (Phase 0).
- `client/admin-schuelerblatt.js` – Schülerblatt/Bewertung (Admin): Bewertungen über den Server.
- `client/schuelerblatt.js` – Schülerblatt-Ansicht (Schüler, nur lesen).

---

## 9. Nächster Schritt / Überprüfung

- **Jetzt:** Dieser Fahrplan dient als gemeinsame Grundlage. Es wird noch **nichts programmiert**.
- **Wenn du startklar bist:** Wir beginnen mit **Phase 0** (sicherer Login). Danach prüfen wir gemeinsam: Anmelden als Admin und als Testschüler klappt, Test-Knöpfe sind entfernt, ein geschützter Bereich verlangt Anmeldung.
- **Je Phase** machst du einen kurzen Praxistest auf einem echten Gerät (z. B. Profil am PC anlegen → am Handy sichtbar), bevor wir zur nächsten Phase gehen.
