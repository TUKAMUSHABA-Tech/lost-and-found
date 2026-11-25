# UGANDA CHRISTIAN UNIVERSITY (UCU)
## FACULTY OF ENGINEERING, DESIGN AND TECHNOLOGY
### DEPARTMENT OF COMPUTING AND TECHNOLOGY
**Course Code:** CSC1202  
**Course Name:** Web and Mobile Applications Development  
**Academic Period:** Advent 2026 Semester Examination  
**Project Title:** UCU Campus Lost and Found Web Application  

---

<div style="font-family: 'Trebuchet MS', sans-serif; font-size: 12pt; line-height: 1.5; text-align: justify;">

## 1. Problem Identification and Background

### 1.1 Project Background and Problem Scenario
Uganda Christian University (UCU) is a bustling collegiate community comprising lecture halls (such as the N5 Complex), residential hostels (including Premium Hostel), communal dining centers (Touch of Class Restaurant), and study facilities (Hamu Mukasa Library). On any given academic day, thousands of students navigate these shared campus environments, frequently misplacing valuable personal property including keys, student identification cards, laptops, and instructional materials.

The fundamental breakdown in campus asset recovery is exemplified by the case of Okello and Namusoke. Having attended a Health and Wholeness lecture in hall N5B, Okello inadvertently misplaced his bunch of room keys featuring a distinctive blue keyring. Simultaneously, Namusoke discovered the keys beneath a lecture chair, captured a photograph, posted it into a student WhatsApp group, and handed the physical items to a departmental office. However, because Okello was not a member of that specific chat group, the discovery notice remained inaccessible to him. Furthermore, when Okello eventually learned of the photo the following morning, a deeper dilemma emerged: *how could the custodian objectively authenticate his claim of ownership?* Since the public photograph revealed the blue keyring, any bad-faith claimant could describe its basic appearance. 

### 1.2 User Needs Analysis
To resolve this dilemma, three core user personas and their requirements were identified:
1. **The Dispossessed Student (e.g., Okello):** Requires a centralized, searchable registry to filter lost reports by campus location, date, and category. Crucially, the student requires a confidential channel to submit private ownership evidence (e.g., an engraving on the back of the keyring) that only the genuine owner would know.
2. **The Discovering Student (e.g., Namusoke):** Requires a rapid reporting mechanism that permits publishing a public notice with photos while segregating confidential verifying details from public inspection.
3. **The Campus Administrator:** Requires an administrative dashboard to cross-examine claimant evidence against the reporter's confidential markings, record adjudication decisions, communicate physical handover instructions, and close listings once collection is confirmed.

---

## 2. Requirements and Acceptance Criteria

### 2.1 Functional Requirements
- **FR-01: Authentication & Authorization:** Secure registration and login using hashed credentials (`bcryptjs`) and stateless JSON Web Tokens. Access controls must distinguish between students and administrators.
- **FR-02: Segregated Item Reporting:** Creation and updating of lost/found reports. For found items, an isolated `identifying_details` field must be captured and strictly restricted to the finder and administrator.
- **FR-03: Multi-Criteria Search & Filtering:** Dynamic querying across keywords, categories (Keys, Electronics, ID Cards, etc.), campus locations, dates, and statuses (Open, Claimed, Returned).
- **FR-04: Confidential Ownership Claims:** Submission of private ownership evidence by students on found items. The system must prevent students from claiming items they reported as found.
- **FR-05: Administrative Adjudication & Lifecycle Management:** Administrators must approve or reject claims with recorded feedback, ensure that no more than one approved claim exists per item, and confirm return only upon physical collection.

### 2.2 Non-Functional & Accessibility Criteria
- **NFR-01: Backend Permission Enforcement:** Confidential identifying data and claim evidence must be filtered out at the API controller and database query layers, preventing exposure even if client-side code is tampered with.
- **NFR-02: Zero-Mouse Accessibility (WCAG 2.1 AA):** All forms, interactive controls, and modal dialogs must support full keyboard navigation (`Tab`, `Enter`, `Escape`), maintain visible 3px focus rings, and supply semantic ARIA attributes.
- **NFR-03: Responsive Layout:** Fluid responsiveness across mobile viewports (320px–480px) and desktop displays (1024px+).

---

## 3. System Architecture and Design

### 3.1 Architectural Overview
The application adheres to a three-tier client-server architecture:
1. **Presentation Layer (Frontend):** Developed in React 18 utilizing modern hooks (`useState`, `useEffect`, `useContext`), React Router v6 for client-side routing, and Lucide React icons. Accessible dialogs and modals provide frictionless mobile interaction.
2. **Application Layer (Backend):** Built with Node.js and Express. It enforces modular routing, input validation middleware, password hashing, and authentication guards (`requireAuth`, `requireAdmin`, `optionalAuth`).
3. **Persistence Layer (Database):** Engineered for MySQL with normalized relational tables (`users`, `items`, `claims`), foreign key integrity constraints, and indexes. A persistent fallback local storage engine is integrated to ensure uninterrupted execution across environments.

### 3.2 Database Schema & Entity Relationships

```
+--------------------+        +--------------------+        +--------------------+
|       USERS        |        |       ITEMS        |        |       CLAIMS       |
+--------------------+        +--------------------+        +--------------------+
| id (PK)            | 1    * | id (PK)            | 1    * | id (PK)            |
| name               |------->| user_id (FK)       |------->| item_id (FK)       |
| email (UNIQUE)     |        | type (lost/found)  |        | claimant_id (FK)   |
| student_id         |        | title              |        | claim_evidence     |
| phone              |        | category           |        | contact_phone      |
| password_hash      |        | public_description |        | status             |
| role               |        | identifying_details|        | admin_notes        |
| created_at         |        | campus_location    |        | reviewed_by (FK)   |
+--------------------+        | date_incident      |        | reviewed_at        |
                              | image_url          |        +--------------------+
                              | status             |
                              | returned_at        |
                              +--------------------+
```

---

## 4. Implementation Details

### 4.1 Security & Password Hashing
User passwords are encrypted before persistence using `bcryptjs` with 10 salt rounds. Plaintext passwords are never logged or stored. Session tokens are generated with HMAC-SHA256 signatures via JWT and verified on every protected transaction.

### 4.2 Confidential Data Masking Implementation
In `server/routes/items.js` and `server/db.js`, permission checks prevent leaking `identifying_details` to the public:
```javascript
// SQL Query Masking Logic
SELECT i.id, i.type, i.title, i.public_description, i.campus_location,
       CASE 
         WHEN ? = 'admin' OR i.user_id = ? THEN i.identifying_details 
         ELSE NULL 
       END as identifying_details
FROM items i
```
If a student or guest queries the API, the backend returns `null` for `identifying_details`, guaranteeing data confidentiality at the network layer.

---

## 5. Testing Evaluation and Defect Correction

### 5.1 Automated Testing Matrix
An automated regression suite consisting of 25 comprehensive test cases was developed in `server/tests/api.test.js`:
- **Authentication:** Verified 401 response on incorrect password, invalid email format rejection, and valid JWT issuance for Okello, Namusoke, and Administrator.
- **Privacy Enforcement:** Confirmed that public `GET /api/items` sanitizes confidential markings, and non-finder students receive 403 Forbidden when attempting to view peers' private claims.
- **Conflict Prevention:** Confirmed that finders cannot claim their own items, already returned items reject new claims, and multiple approved claims for the same item are blocked.
- **Test Result:** 25/25 Tests Passed (100% success rate).

### 5.2 Defect Corrections During Development
1. **Defect 1: Unsanitized Payload on Found Item Creation:** Initial draft permitted students to enter private phone numbers into public descriptions.  
   *Correction:* Added clear form hints and a dedicated confidential clue field with an educational alert banner instructing finders on proper privacy protocol.
2. **Defect 2: Competing Claim Overwrite:** When multiple students claimed the same found item, there was an edge case where an administrator could accidentally approve two claimants.  
   *Correction:* Implemented a strict check in `server/routes/admin.js` that checks for existing approved claims on that item ID and returns HTTP 400 if another approval already exists.

---

## 6. Personal Reflection and Oral Defence Preparation

### 6.1 Lessons Learned
Developing this application underscored that privacy cannot rely merely on client-side interface hiding (`display: none`). True security mandates that backend queries strictly filter sensitive data before transmission. Furthermore, implementing zero-mouse keyboard accessibility highlighted the necessity of accessible focus rings and semantic HTML tags.

### 6.2 Readiness for Oral Code Defence
The codebase is structured into cleanly isolated controllers and services. I am prepared to trace any transaction (such as Okello's claim submission from `ClaimModal.jsx` through `claims.js` to database insertion) and execute live modifications requested by the examination committee.

---

## 7. IEEE References

[1] Uganda Christian University, "Faculty of Engineering, Design and Technology Examination Guidelines: CSC1202 Web and Mobile Applications Development," UCU Press, Mukono, Uganda, 2026.  
[2] E. Gamma, R. Helm, R. Johnson, and J. Vlissides, *Design Patterns: Elements of Reusable Object-Oriented Software*, Boston, MA: Addison-Wesley, 1994.  
[3] World Wide Web Consortium (W3C), "Web Content Accessibility Guidelines (WCAG) 2.1," W3C Recommendation, Jun. 2018.  
[4] OWASP Foundation, "OWASP Top Ten Web Application Security Risks," Open Web Application Security Project, 2021.  
[5] M. Fowler, *Patterns of Enterprise Application Architecture*, Boston, MA: Addison-Wesley, 2002.  

</div>
