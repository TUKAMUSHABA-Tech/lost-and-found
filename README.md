# UCU Campus Lost and Found Web Application
**Uganda Christian University (UCU)**  
**Faculty of Engineering, Design and Technology • Department of Computing and Technology**  
**Course:** CSC1202 - Web and Mobile Applications Development (Advent 2026 Semester Examination)  

---

## 📌 Project Overview
The **UCU Campus Lost and Found System** is a responsive, full-stack web application designed to eliminate fragmented WhatsApp announcements and solve the core problem of verifying lost item ownership safely.

Using the exam case study:
- **Okello Kenneth** misplaces his keys with a blue keyring across N5B, Touch of Class Restaurant, and Hamu Mukasa Library.
- **Namusoke Grace** finds them in N5B, posts a photo to a WhatsApp group Okello is not in, and hands the keys to a department office.
- With this system, Namusoke submits a found-item report with a public description and photo, but keeps the unique inscription (*"Okello K. - Room 14 Premium Hostel"*) in a **confidential identifying details field**.
- Okello finds the listing by filtering for N5B and category "Keys", and submits a private claim detailing the inscription.
- The **UCU Administrator** verifies the evidence against the confidential record, approves the claim with collection instructions, and confirms physical return upon handover.

---

## 🌐 Deployed Application (Live Demo)
- **Live GitHub Pages URL:** [https://tukamushaba-tech.github.io/lost-and-found/](https://tukamushaba-tech.github.io/lost-and-found/)
- **GitHub Repository:** [https://github.com/TUKAMUSHABA-Tech/lost-and-found](https://github.com/TUKAMUSHABA-Tech/lost-and-found)

---

## 🛠️ Technology Stack
- **Frontend:** React 18, React Router v6, Lucide Icons, Accessible Semantic CSS (WCAG 2.1 AA compliant).
- **Backend:** Node.js, Express.js REST API, JWT Authentication, Multer file handling.
- **Security:** `bcryptjs` password hashing (cost factor 10), stateless JWT tokens, backend-enforced data masking.
- **Database:** MySQL persistent storage (`database/schema.sql` and `database/seeds.sql`) with seamless automatic local fallback store for zero-config demonstration.

---

## 🚀 Prerequisites
- **Node.js:** v18.0.0 or higher (v20.x recommended)
- **npm:** v9.x or higher
- **MySQL / MariaDB:** Optional (MySQL 8.0+ / MariaDB 10.x). The system includes an automated fallback to persistent local storage if MySQL is not currently running.

---

## 📥 Installation & Setup

### 1. Clone or Open the Repository
```bash
cd ucu-lost-and-found
```

### 2. Install Dependencies
```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

---

## 🗄️ Database Setup (MySQL)

If using a local MySQL/MariaDB server (e.g. XAMPP, WAMP, or standalone MySQL):
1. Start your MySQL service.
2. Execute the provided setup scripts:
```bash
# Create database and tables
mysql -u root -p < database/schema.sql

# Seed initial UCU fictional campus records
mysql -u root -p < database/seeds.sql
```
3. Configure environment variables in `server/.env` (optional, defaults to `root` with no password on `localhost:3306`):
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=ucu_lost_found
JWT_SECRET=ucu_csc1202_advent2026_super_secret_key_lost_found
```
*(Note: If MySQL is not running, the application will automatically initialize persistent local storage seeded with the exact same data).*

---

## ▶️ Running the Application

### Option A: Unified Production Mode (Single Command)
Builds the client and serves the complete web app directly on port 5000:
```bash
# Build React client
cd client && npm run build

# Start backend server
cd ../server && npm start
```
Open **[http://localhost:5000](http://localhost:5000)** in your browser.

### Option B: Development Mode (Hot Reloading)
```bash
# In terminal 1 (Backend API on http://localhost:5000):
cd server && npm run dev

# In terminal 2 (Vite React Client on http://localhost:3000):
cd client && npm run dev
```

---

## 🧪 Running the Automated Test Suite

A comprehensive test suite of 25 automated security, privacy, and workflow tests is included:
```bash
cd server
npm test
```
**Test Coverage Includes:**
- Unsuccessful logins (incorrect password, unregistered email).
- Complete reporting-to-return workflow.
- Critical privacy checks (preventing confidential identifying details and claim evidence from leaking in public listings).
- Unauthorized report edit attempts by other students (HTTP 403).
- Unauthorized viewing of other students' private claims (HTTP 403).
- Prevention of finders claiming their own items (HTTP 400).
- Prevention of claims on already returned items (HTTP 400).
- Competing claims resolution and single approval enforcement.

---

## 👥 Fictional Assessment Demo Accounts

All demo accounts share the default password: **`Password123!`**  
*(A 1-Click quick persona switcher is also built directly into the navbar for effortless examiner testing).*

| Persona | Role | Email | Password | Context |
|---|---|---|---|---|
| **Okello Kenneth** | Student | `okello@ucu.ac.ug` | `Password123!` | Lost room keys in N5B |
| **Namusoke Grace** | Student | `namusoke@ucu.ac.ug` | `Password123!` | Found keys in N5B; recorded confidential inscription |
| **Campus Administrator** | Admin | `admin@ucu.ac.ug` | `Password123!` | Reviews evidence, approves claims & confirms return |
| **Mbabazi Brian** | Student | `mbabazi@ucu.ac.ug` | `Password123!` | Classmate / competing claim test |

---

## 📁 Repository Directory Structure
```
ucu-lost-and-found/
├── client/                     # React 18 Single Page Application
│   ├── src/
│   │   ├── components/         # Navbar, ItemCard, FilterBar, ClaimModal, Footer
│   │   ├── context/            # AuthContext (JWT & login state)
│   │   ├── pages/              # Home, ItemDetail, Report, MyReports, MyClaims, Admin, Login, Register
│   │   ├── App.jsx
│   │   ├── index.css           # Accessible design system & responsive styling
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── server/                     # Node.js Express REST API
│   ├── middleware/             # authMiddleware (JWT, role guards, optional auth)
│   ├── routes/                 # auth.js, items.js, claims.js, admin.js
│   ├── tests/                  # api.test.js (Automated test suite)
│   ├── db.js                   # MySQL connection pool + persistent fallback store
│   ├── package.json
│   └── server.js               # Entry point
├── database/
│   ├── schema.sql              # MySQL DDL with constraints & indexes
│   └── seeds.sql               # Fictional UCU case study records
├── docs/
│   ├── UCU_CSC1202_Project_Report.md  # Official Report (Trebuchet MS, IEEE format)
│   ├── Presentation_Slides.md         # 15-minute defence presentation structure
│   └── Test_Execution_Matrix.md       # Reproducible test case results
├── README.md                   # Setup and execution guide
└── package.json                # Root orchestration scripts
```
