# 📚 Smart Library Management System - Project Guide (Hinglish)

Yeh guide aapko is project ko aasan bhasha (Hindi + English) mein samajhne mein madad karegi. Agar aap ek beginner/junior developer hain, toh fikar mat kijiye! Hum har ek cheez ko bahut hi simple tareeqe se samajhenge.

---

## 🛠️ Project ko samajhne se pehle kya pata hona chahiye?

Is project ko samajhne ke liye, aapko niche diye gaye basic concepts ka thoda idea hona chahiye:

### 🟢 Backend (FastAPI + Python) ke concepts:
1. **FastAPI**: Yeh ek modern aur fast web framework hai Python ka, jisse hum APIs (Endpoints) banate hain.
2. **REST API / Endpoints**: URLs jinpe frontend request bhejta hai (jaise `/api/books` ya `/api/login`) aur backend response deta hai.
3. **Database & SQL (MySQL)**: Data ko safe aur permanently store karne ke liye hum MySQL database use kar rahe hain.
4. **SQLAlchemy (ORM)**: Database se direct SQL queries likhne ke bajaye, hum Python classes aur objects ke zariye database se baat karte hain. Is tool ko ORM (Object-Relational Mapping) kehte hain.
5. **JWT (JSON Web Token)**: Jab aap login karte hain, toh backend ek secure string (token) deta hai. Frontend is token ko save kar leta hai aur har protected request ke saath bhejta hai taaki backend pehchan sake ki user kaun hai.
6. **Password Hashing (bcrypt)**: Users ke passwords ko database mein direct text format mein nahi balki encrypt/hash karke save kiya jata hai taaki koi unhe chura na sake.
7. **Pydantic Schemas**: Backend mein aane aur jaane wale data ka structure validate karne ke liye schemas use hote hain.

### 🔵 Frontend (React + Vite) ke concepts:
1. **React**: UI components banane ke liye library.
2. **Vite**: Ek modern build tool jo frontend ko fast develop aur run karne mein help karta hai.
3. **Components & Props**: Website ke chhote-chhote parts (jaise SideBar, BookCard, Button) aur ek dusre ko data pass karne ka tarika (Props).
4. **State Management (useState & Context API)**: 
   - `useState` se hum component ke andar ka dynamic data manage karte hain.
   - `Context API` (jaise `AuthContext`) se hum pure application mein kisi state ko share karte hain (jaise logged-in user ki details).
5. **React Router**: Frontend pages mein navigate karne ke liye routes banana (jaise `/admin/dashboard`, `/student/books`).
6. **Axios & Interceptors**: API calls karne ke liye library. Interceptors se hum automatic har request mein JWT token header (`Bearer <token>`) attach kar dete hain aur 401 (Unauthorized) error aane par automatically logout kar dete hain.

---

## 📂 Folder Structure (Kaun si file kahan hai?)

Project do main folders mein divided hai: `backend` aur `frontend`.

### 🗂️ 1. Backend (Python + FastAPI)

```text
backend/
├── main.py                 # Backend ka entry point (App start यहीं se hota hai)
├── database/
│   └── connection.py       # MySQL Connection, engine aur db session rules
├── models/                 # Database Tables ki models definitions (SQLAlchemy)
│   ├── user.py             # User (Admin/Student) Table
│   ├── book.py             # Books Table
│   ├── category.py         # Book Categories Table
│   ├── issued_book.py      # Book issue/return record Table
│   └── favorite.py         # Student favorites list Table
├── schemas/                # Data validation structures (Pydantic models)
├── routes/                 # APIs ki design (Endpoints routes)
│   ├── auth.py             # Login, Signup aur Profile endpoints
│   ├── books.py            # Book management endpoints
│   ├── categories.py       # Categories list/add endpoints
│   ├── issues.py           # Book request, approve, return endpoints
│   └── dashboard.py        # Dashboard stats endpoints
├── services/               # Main business logic (Database calculations)
│   ├── book_service.py     # Books logic code
│   ├── issue_service.py    # Issue, approve, return code
│   ├── dashboard_service.py# Counts nikalna (total users, issued books, etc.)
│   └── user_service.py     # User updates logic
├── auth/                   # Security/JWT handling
│   ├── jwt_handler.py      # Token create aur verify karna
│   └── dependencies.py     # Login checking / Admin authorization check rules
├── requirements.txt        # Backend dependencies list
└── .env                    # Secrets aur database ke configurations (Passwords)
```

### 🗂️ 2. Frontend (React + Vite)

```text
frontend/
├── index.html              # Main HTML entry file
├── package.json            # Frontend packages & scripts config
├── tailwind.config.js      # Styling rules configuration
└── src/
    ├── main.jsx            # React root mount point
    ├── App.jsx             # Main routing setup aur layouts configuration
    ├── index.css           # Global styling and tailwind imports
    ├── context/            # Shared states
    │   ├── AuthContext.jsx # Logged-in user information shared state
    │   └── ThemeContext.jsx# Dark/Light theme toggler configuration
    ├── layouts/            # Page frames
    │   ├── PublicLayout.jsx# Bina login wale pages ka sidebar/header
    │   ├── AdminLayout.jsx # Admin pages ka sidebar layout
    │   └── StudentLayout.jsx# Student pages ka sidebar layout
    ├── pages/              # Actual screen views
    │   ├── public/         # HomePage, LoginPage, SignupPage
    │   ├── admin/          # Admin Dashboard, Book Management, User List, Reports
    │   └── student/        # Student Dashboard, Books list, Favorites, Profile, History
    ├── services/           # Backend se baat karne wali APIs integrations
    │   ├── api.js          # Base axios setup with token interceptors
    │   ├── authService.js  # Auth calls
    │   ├── bookService.js  # Books calls
    │   └── issueService.js # Request/Issue/Return operations
    └── components/         # Small reusable UI inputs/elements
```

---

## 🔄 Project Kaise Chalta Hai? (Workflow)

Chaliye is poore project ke main flows ko aasan bhasha mein samajhte hain:

### 🔑 1. User Authentication (Login & Signup Flow)
1. **Signup/Register**: Student apna account create karta hai. Backend use validate karke user password ko `bcrypt` se hash/encrypt karta hai aur database ke `users` table mein insert kar deta hai.
2. **Login**: 
   - User email aur password bhejta hai.
   - Backend password check karta hai. Sahi hone par `create_access_token()` call hota hai, aur ek JWT token generate hota hai.
   - Frontend is token ko `localStorage.setItem('token', token)` ke zariye browse mein save kar leta hai.
   - `AuthContext` user details ko global state mein set karta hai aur usko dashboard ki taraf bhej (redirect) deta hai.
3. **Persistent Login**: Jab bhi user website open karega, `AuthContext` check karega ki local storage mein user/token hai ya nahi. Agar hai, toh user direct logged-in rehta hai.

### 📚 2. Backend API Call & Token Injection
- Har baar jab frontend backend se koi data mangta hai (jaise books list), toh service standard `api.js` use karti hai.
- `api.js` mein humne **Axios Interceptor** lagaya hai. Yeh automatically aapke storage se token nikalta hai aur request header mein `Authorization: Bearer <TOKEN>` add kar deta hai.
- Backend routing mein **Dependency Injection** (`Depends(get_current_user)`) use hota hai. Yeh header se token nikalta hai, `jwt_handler.py` se verify karta hai, aur check karta hai ki user authenticated hai ya nahi.

### 🤝 3. Book Transaction (Issue Request -> Approve -> Return Flow)
Yeh system ka sabse main feature hai:

```mermaid
sequenceDiagram
    participant Student as Student (Frontend)
    participant Backend as FastAPI Backend
    participant Admin as Admin Panel
    participant DB as MySQL Database

    Student->>Backend: Post Request ("/api/issues/request") book_id ke saath
    Note over Backend: check if copies are available<br/>& no active requests
    Backend->>DB: Add Record in "issued_books" (status='pending')
    Backend-->>Student: Success: Request Created!
    Admin->>Backend: View Pending Requests ("/api/issues")
    Admin->>Backend: Approve Request ("/api/issues/{id}/approve")
    Note over Backend: Deduct 1 from book.available_copies<br/>Set issue_date and due_date<br/>status = 'approved'
    Backend->>DB: Update Book & IssuedBook
    Backend-->>Admin: Approved!
    Student->>Backend: Return Book Request ("/api/issues/{id}/return")
    Note over Backend: Add 1 to book.available_copies<br/>Set return_date<br/>status = 'returned'
    Backend->>DB: Update Book & IssuedBook
    Backend-->>Student: Returned Successfully!
```

1. **Request Issue**: Student kisi book card par click karke request bhejta hai. Database mein `issued_books` table mein ek record banta hai jiska status `pending` hota hai.
2. **Approve Request**: Admin panel par dashboard mein pending request aati hai. Admin "Approve" click karta hai.
   - Tab backend check karta hai book ki `available_copies` hai ya nahi.
   - Agar hai, toh use **1 se kam** (decrement) kar deta hai.
   - Status ko `approved` set karke `issue_date` (aaj ki date) aur `due_date` (14 days baad ki date) set kar deta hai.
3. **Return Book**: Jab student ya admin book ko return mark karte hain, tab:
   - status `returned` ho jata hai.
   - `return_date` aaj ki date save ho jati hai.
   - Book table mein `available_copies` ko **1 se badha** (increment) diya jata hai taaki doosra student use le sake.

### 📊 4. Live Dashboard Statistics (Dashboard Counts Kaise Badhte Hain?)
Aapke dashboard par alag-alag counters hote hain jaise:
- **Total Users**: Student roles wale total count database se realtime query hote hain.
- **Issued Today**: Database mein check kiya jata hai ki `issue_date == today` aur `status == approved` wale kitne records hain.
- **Overdue Books**: Check kiya jata hai ki kitne books ka `status == approved` hai lekin `due_date` aaj se pehle ki thi (matlab return date miss ho chuki hai).

Yeh saare counters live data base ki transactions par dependent hain. Jab tak real database operations (request aur admin approval) nahi honge, ye counts change nahi honge.

---

## 🌟 Key Takeaways (Aapke liye sabse zaroori baatein)

- **JWT Token security ka dhyan rakho**: Protected pages pe request bina token ke reject ho jayegi.
- **Role Verification**: Admin layout `/admin` sirft `role == 'admin'` ke liye accessible hai. Agar student wahan janey ki koshish karega toh `ProtectedRoute` component use redirect kar dega.
- **Transactional Consistency**: Book request tabhi reject ya approve ho sakti hai jab wo `pending` status mein ho. Ek baar approve hone par copies automatically manage hoti hain.

Aapka poora setup ab chal raha hai. Aap is documentation ko dekh kar code files ko open karke line-by-line correlate kar sakte hain!
