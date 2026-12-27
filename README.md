# Lanț Hotelier (HotelExplorer)

Autor: Ungureanu Lorena-Mihaela, CR S2B.

![CI](https://github.com/090620/Proiect_An4_Sem1_Lant_Hotelier/actions/workflows/ci.yml/badge.svg)

HotelExplorer prezintă mai multe lanțuri hoteliere: hoteluri, camere, servicii, oferte,
galerie foto, evenimente, recenzii și rezervări (confirmate sau respinse de un administrator).

## Starea curentă

Aplicația este refăcută cu **Node.js + Express + Prisma + PostgreSQL** (backend) și
**React + Vite** (frontend). Prototipul inițial ASP.NET Core MVC rămâne în folderul
`Lant_Hotelier/`, ca referință.

Implementat până acum:

- autentificare cu sesiune prin cookie, parole criptate cu bcrypt, roluri `USER` și `ADMIN`;
- API REST pentru lanțuri, hoteluri, camere și servicii (citire pentru utilizatorii
  autentificați, scriere doar pentru administrator);
- interfață React: autentificare, înregistrare, hoteluri (cu căutare și filtru pe lanț),
  detaliile unui hotel, lanțuri, camere și servicii;
- teste automate pentru API (colecție Postman rulată cu Newman);
- verificări de calitate (ESLint, Prettier) și rulare automată în GitHub Actions.

În lucru: oferte, rezervări (cu calculul prețului), evenimente, galerie, recenzii, profil,
pagini de administrare în interfață.

## Structura proiectului

| Folder | Conținut |
|---|---|
| `backend/` | API-ul (Express, Prisma): rute, servicii, validare, schema bazei de date |
| `frontend/` | interfața React (Vite) |
| `postman/` | colecția de teste pentru API, rulată cu Newman |
| `docs/` | specificații și diagrama cazurilor de utilizare |
| `Lant_Hotelier/` | prototipul ASP.NET Core MVC (referință) |
| `docker-compose.yml` | baza de date PostgreSQL |

## Rularea aplicației

Cerințe: Docker Desktop, Node.js 20.19 sau mai nou.

Prima dată (după clonare):

```powershell
docker compose up -d
cd backend
npm install
Copy-Item .env.example .env
npx prisma generate
npx prisma migrate deploy
npm run db:seed
cd ..\frontend
npm install
```

De fiecare dată, în două terminale:

```powershell
cd backend
npm run dev
```

```powershell
cd frontend
npm run dev
```

Interfața se deschide la `http://localhost:5173`; API-ul rulează pe `http://localhost:3000`.
Conturile de test din seed (doar pentru dezvoltare locală):

| Rol | Email | Parola |
|---|---|---|
| Administrator | `admin@hotelexplorer.ro` | `Admin123!` |
| Utilizator | `user@hotelexplorer.ro` | `User123!` |

## Verificări și teste

În `backend/` și în `frontend/`:

```powershell
npm run lint
npm run format:check
```

Testele API (cu baza de date și backend-ul pornite; pentru teste se folosește `npm start`, nu
`npm run dev`, ca serverul să nu se repornească în timpul rulării):

```powershell
cd postman
npm install
npm test
```

La fiecare push, GitHub Actions rulează aceleași verificări și testele API, pe un PostgreSQL
creat automat (fișierul `.github/workflows/ci.yml`).

## Rularea prototipului

1. Deschide `Lant_Hotelier/Lant_Hotelier.slnx` în Visual Studio.
2. Dacă baza de date nu există, în Package Manager Console rulează `Update-Database`.
3. Pornește aplicația cu F5.

## Cum lucrăm

- `main` rămâne stabil; modificările se fac pe branch-uri (`docs/...`, `feature/...`, `fix/...`).
- Fiecare modificare are un issue și ajunge în `main` printr-un Pull Request.
- Mesajele de commit au formatul `tip: descriere (#issue)`.
