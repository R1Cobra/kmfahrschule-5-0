# KMFahrschule 5.0 – Deploy-Starter (einfach)

Ordner:
- `client/` = dein Frontend (aus der gelieferten ZIP übernommen)
- `server/` = kleine API (Express + PostgreSQL)

## Schnellstart lokal
1) PostgreSQL starten (z. B. mit Docker Desktop) und DB-URL setzen.
2) `cd server && cp .env.example .env` → `.env` Werte ausfüllen.
3) `npm install`
4) `npm run migrate`
5) `npm start` → API auf http://localhost:8080
6) Frontend lokal mit deinem bevorzugten Static-Server starten (oder später bauen/deployen).

## Deploy (einfach) – Railway/Render
1) Neues Projekt → PostgreSQL aktivieren → `DATABASE_URL` kopieren.
2) GitHub-Repo verbinden (dieser Ordnerinhalt).
3) Im Service "server" Environment-Variablen setzen: `DATABASE_URL`, `PGSSL=require`, `FRONTEND_URL`, `JWT_SECRET`.
4) Start-Cmd: `npm run migrate && npm start`.
5) Frontend (client) separat als statische Seite deployen (Netlify/Render Static). FRONTEND_URL entsprechend setzen.

## Admin anlegen (temporär per SQL)
INSERT INTO admins(email, passhash) VALUES(
  'admin@example.com',
  '$2a$10$XWQ68Lq8Qn9lIpc4xkYpPeM3F0cX9cYJtMd3dQpQZQjWJx3cQwqUu' -- Passwort: admin123
);
