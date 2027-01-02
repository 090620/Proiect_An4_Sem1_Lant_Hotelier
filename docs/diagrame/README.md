# Diagrame

Diagramele sunt scrise în Mermaid (fișierele `.mmd`), iar imaginile `.png` sunt generate din ele.
GitHub afișează direct blocurile Mermaid, deci diagramele de mai jos se văd și în browser.

| Diagramă | Imagine | Sursă |
| --- | --- | --- |
| ER (baza de date) | [er.png](er.png) | [er.mmd](er.mmd) |
| Secvență: autentificare | [secventa-autentificare.png](secventa-autentificare.png) | [secventa-autentificare.mmd](secventa-autentificare.mmd) |
| Secvență: rezervare | [secventa-rezervare.png](secventa-rezervare.png) | [secventa-rezervare.mmd](secventa-rezervare.mmd) |

## Regenerare imagini

```bash
npx -p @mermaid-js/mermaid-cli mmdc -i docs/diagrame/er.mmd -o docs/diagrame/er.png -b white -s 2
```

## ER

Modelul corespunde cu `backend/prisma/schema.prisma`. Un lanț are hoteluri, servicii, oferte și evenimente.
Un hotel are camere, imagini în galerie, recenzii și rezervări, iar serviciile lanțului se asociază hotelurilor (relație mulți-la-mulți).
O rezervare leagă un utilizator de o cameră și, opțional, de o ofertă.
## er

```mermaid
erDiagram
    USER {
        int id PK
        string email UK
        string passwordHash
        string fullName
        string profilePicture
        enum role "USER, ADMIN"
        datetime createdAt
    }
    CHAIN {
        int id PK
        string name
        string description
    }
    HOTEL {
        int id PK
        string name
        string city
        string country
        string address
        string description
        string image
        int chainId FK
    }
    ROOM {
        int id PK
        string type
        decimal price
        string description
        int hotelId FK
    }
    SERVICE {
        int id PK
        string name
        string description
        decimal price
        string icon
        int chainId FK
    }
    OFFER {
        int id PK
        string title
        string description
        decimal oldPrice
        decimal newPrice
        int discountPercent
        string promoCode
        int chainId FK
    }
    EVENT {
        int id PK
        string title
        string description
        string image
        datetime startsAt
        string location
        int chainId FK
    }
    GALLERY_IMAGE {
        int id PK
        string imageName
        string imagePath
        int hotelId FK
    }
    REVIEW {
        int id PK
        string comment
        int rating "1-5"
        datetime createdAt
        int hotelId FK
        int userId FK
    }
    RESERVATION {
        int id PK
        date startDate
        date endDate
        string notes
        enum status "PENDING, CONFIRMED, REJECTED"
        decimal totalPrice
        datetime createdAt
        int userId FK
        int roomId FK
        int hotelId FK
        int offerId FK "opțional"
    }

    CHAIN ||--o{ HOTEL : "are"
    CHAIN ||--o{ SERVICE : "oferă"
    CHAIN ||--o{ OFFER : "are"
    CHAIN ||--o{ EVENT : "organizează"
    HOTEL }o--o{ SERVICE : "include"
    HOTEL ||--o{ ROOM : "are"
    HOTEL ||--o{ GALLERY_IMAGE : "are"
    HOTEL ||--o{ REVIEW : "primește"
    HOTEL ||--o{ RESERVATION : "primește"
    USER ||--o{ REVIEW : "scrie"
    USER ||--o{ RESERVATION : "face"
    ROOM ||--o{ RESERVATION : "este rezervată"
    OFFER |o--o{ RESERVATION : "se aplică"
```

## secventa-autentificare

```mermaid
sequenceDiagram
    actor U as Utilizator
    participant F as Frontend (React)
    participant A as API (Express)
    participant S as authService
    participant DB as PostgreSQL

    U->>F: Introduce email și parolă
    F->>A: POST /api/auth/login
    A->>A: Validare zod (loginSchema)
    A->>S: login(email, parolă)
    S->>DB: user.findUnique(email)
    DB-->>S: utilizator sau null
    S->>S: bcrypt.compare (și pentru email inexistent)
    alt Date greșite
        S-->>A: AppError 401
        A-->>F: 401 „Email sau parola incorecta"
        F-->>U: Afișează eroarea
    else Date corecte
        S-->>A: utilizator (fără parolă)
        A->>A: regenerateSession și salvare userId
        A-->>F: 200 {user} + cookie sid (HttpOnly)
        F-->>U: Redirecționare, antet cu profil
    end
    Note over F,A: La fiecare cerere browserul trimite cookie-ul sid
    F->>A: GET /api/auth/me
    A->>DB: găsește utilizatorul din sesiune
    A-->>F: 200 {user} (sesiune păstrată la refresh)
```

## secventa-rezervare

```mermaid
sequenceDiagram
    actor U as Utilizator
    actor Ad as Administrator
    participant F as Frontend (React)
    participant A as API (Express)
    participant S as reservationService
    participant DB as PostgreSQL

    U->>F: Alege hotel, cameră, date, ofertă
    F->>A: POST /api/reservations
    A->>A: requireAuth și validare zod (max 30 nopți)
    A->>S: createReservation(user, date)
    S->>DB: găsește camera și oferta
    alt Cameră sau ofertă invalidă
        S-->>A: AppError 400
        A-->>F: 400 cu mesajul erorii
    else Date valide
        S->>S: calculează prețul total (nopți, reducere)
        S->>DB: tranzacție Serializable: caută suprapuneri
        alt Perioadă ocupată
            DB-->>S: rezervare existentă
            S-->>A: AppError 409
            A-->>F: 409 „Camera este deja rezervata"
        else Perioadă liberă
            S->>DB: creează rezervarea (status PENDING)
            DB-->>S: rezervarea
            S-->>A: rezervarea cu prețul total
            A-->>F: 201 {reservation}
            F-->>U: Confirmare, apare în „Rezervările mele"
        end
    end

    Ad->>F: Deschide rezervările din administrare
    F->>A: PATCH /api/reservations/:id/status
    A->>A: requireRole(ADMIN)
    A->>S: setStatus(id, CONFIRMED sau REJECTED)
    alt Nu mai este PENDING
        S-->>A: AppError 409
        A-->>F: 409 „Rezervarea a fost deja procesata"
    else Este PENDING
        S->>DB: actualizează statusul
        A-->>F: 200 {reservation}
    end
```

