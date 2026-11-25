# UCU Campus Lost & Found Web Application
## CSC1202 Project Examination Defence Presentation (Advent 2026 Semester)
**Department of Computing and Technology • Faculty of Engineering, Design and Technology**  
**Uganda Christian University (UCU)**  

---

### Slide 1: Title & Academic Identification
- **Project Title:** UCU Campus Lost and Found Web Application
- **Course:** CSC1202 - Web and Mobile Applications Development (BSIT 1:2 & DIT 2:1)
- **Problem Context:** Overcoming fragmented, insecure lost-and-found communication across UCU campus (WhatsApp groups, unverified notices).
- **Core Innovation:** Private verification mechanism enabling true owners to claim belongings without exposing secret identifying details to the public.

---

### Slide 2: The Practical Problem (2 Minutes)
- **The Case of Okello & Namusoke:**
  - Okello lost his room keys with a blue keyring across N5B, Touch of Class Restaurant, and Hamu Mukasa Library.
  - Namusoke found them in N5B, posted a photo to a WhatsApp group Okello was not in, and handed them to a department office.
- **Critical Flaws of Existing Workarounds:**
  1. *Fragmented Reach:* WhatsApp messages only reach members of specific groups.
  2. *Fraud Vulnerability:* Public photos allow anyone to fabricate a claim based on appearance.
  3. *Unresolved Lifecycle:* Once returned, notices persist indefinitely, creating confusion.

---

### Slide 3: System Architecture & Technologies
- **Frontend:** React 18 SPA with React Router v6, Lucide Icons, and accessible responsive design system (WCAG AA).
- **Backend:** Node.js & Express RESTful API with modular routing (`auth`, `items`, `claims`, `admin`).
- **Database:** MySQL relational database schema with full foreign keys, indexing, and persistent fallback layer.
- **Security:**
  - Passwords hashed with `bcryptjs` (salt cost 10).
  - Stateless JSON Web Tokens (JWT) for authentication.
  - Strict backend permission enforcement stripping confidential data at the database query level.

---

### Slide 4: Database Design & Entity Relationships
```
[ users ] 1 ────< [ items ] 1 ────< [ claims ]
   │                                     │
   └─────────────────────────────────────┘
```
- **Users Table:** Role-based access control (`student`, `admin`), hashed credentials, student ID.
- **Items Table:** Differentiates `lost` vs `found` items, campus locations, incident dates, and the private `identifying_details` column.
- **Claims Table:** Enforces confidential `claim_evidence`, review tracking (`pending`, `approved`, `rejected`, `completed`), and administrative notes.

---

### Slide 5: Live Demonstration Workflow (6 Minutes)
1. **Reporting Phase:**
   - Namusoke logs in and reports the found keys in N5B.
   - Distinctive inscription (*"Okello K. - Room 14 Premium Hostel"*) entered into the confidential field; public description stays clean.
2. **Discovery & Search:**
   - Okello searches by keyword *"keys"*, filters by location *"N5B"* and category *"Keys"*.
   - Public view shows photograph and general description; confidential inscription is securely hidden.
3. **Private Ownership Claim:**
   - Okello submits a claim privately detailing the inscription on the keyring.
4. **Administrative Adjudication:**
   - Campus Administrator logs into the Admin Portal.
   - Reviews Okello's claim alongside Namusoke's confidential clue.
   - Approves claim for collection with office hours instructions; competing claims are prevented.
5. **Physical Handover Confirmation:**
   - Administrator confirms return upon collection, closing the listing campus-wide.

---

### Slide 6: Security, Usability & Accessibility Evaluation
- **Backend Enforced Privacy:** Data sanitization verified by automated tests — `identifying_details` cannot be accessed through manual API queries by third parties.
- **Zero-Mouse Accessibility:** Tested keyboard tab-traversal, visible 3px outline focus indicators, skip-link, and ARIA modal dialogs.
- **Mobile Responsiveness:** Viewport optimization down to 320px with collapsible navigation drawer.

---

### Slide 7: Technical Trace & Oral Defence Readiness (4 Minutes)
- **Code Trace Example (Claim Submission to Database):**
  1. User triggers `POST /api/claims` from React `ClaimModal`.
  2. Express middleware verifies JWT and decodes `req.user`.
  3. Controller executes security checks (ensures item is found, open, and claimant is not the reporter).
  4. SQL `INSERT INTO claims` executed; item status updated to `claimed_pending_review`.
  5. JSON response returned; UI updates instantly with visual status feedback.

---

### Slide 8: Reflection & Future Enhancements
- **Key Lessons Learned:** Importance of backend permission enforcement over client-side UI hiding; managing competing state conditions.
- **Future Additions:** Push notifications, automated SMS pickup reminders, barcode/RFID tag scanning at security gates.
