# UCU Campus Lost and Found System - Test Execution Matrix
**Course:** CSC1202 - Web and Mobile Applications Development  
**Academic Period:** Advent 2026 Semester Examination  
**Institution:** Uganda Christian University (UCU), Department of Computing and Technology  

---

## 1. Automated Test Execution Results

| Test ID | Category | Test Description | Input / Action | Expected Outcome | Actual Outcome | Status |
|---|---|---|---|---|---|---|
| **TC-AUTH-01** | Authentication | Bad Password Login | `email: "okello@ucu.ac.ug"`, `password: "WrongPassword999!"` | HTTP 401 Unauthorized, descriptive error | HTTP 401, error returned | **PASS** |
| **TC-AUTH-02** | Authentication | Unregistered Email | `email: "unknown_student@ucu.ac.ug"`, `password: "Password123!"` | HTTP 401 Unauthorized | HTTP 401 Unauthorized | **PASS** |
| **TC-AUTH-03** | Authentication | Student Login (Okello) | Valid credentials for Okello | HTTP 200, JWT token, user object | HTTP 200, JWT token returned | **PASS** |
| **TC-AUTH-04** | Authentication | Student Login (Namusoke) | Valid credentials for Namusoke | HTTP 200, JWT token, user object | HTTP 200, JWT token returned | **PASS** |
| **TC-AUTH-05** | Authentication | Administrator Login | Valid credentials for Admin | HTTP 200, role = "admin" | HTTP 200, role verified | **PASS** |
| **TC-PRIV-01** | Data Privacy | Public Listings Sanitization | `GET /api/items` (unauthenticated) | `identifying_details` must be `null` | All public items return `identifying_details: null` | **PASS** |
| **TC-PRIV-02** | Data Privacy | Non-finder Viewing Found Item | Okello views Item #1 (found by Namusoke) | Confidential clue hidden (`null`) | `identifying_details: null` | **PASS** |
| **TC-PRIV-03** | Data Privacy | Finder Viewing Own Found Item | Namusoke views Item #1 | Confidential clue visible to reporter | Inscription visible | **PASS** |
| **TC-PRIV-04** | Data Privacy | Administrator Inspection | Admin views Item #1 | Confidential clue visible to admin | Full inscription visible | **PASS** |
| **TC-VAL-01** | Input Validation | Invalid Category Submission | `category: "INVALID_XYZ"` | HTTP 400 Bad Request with allowed list | HTTP 400 with valid category list | **PASS** |
| **TC-VAL-02** | Input Validation | Short Item Title | `title: "k"` (< 3 chars) | HTTP 400 Bad Request | HTTP 400 Bad Request | **PASS** |
| **TC-SEC-01** | Authorization | Unauthorized Report Editing | Okello attempts `PUT /api/items/1` (Namusoke's report) | HTTP 403 Forbidden | HTTP 403 Forbidden | **PASS** |
| **TC-SEC-02** | Claim Rules | Finder Claiming Own Found Item | Namusoke attempts `POST /api/claims` on Item #1 | HTTP 400 Conflict | HTTP 400 Conflict | **PASS** |
| **TC-SEC-03** | Claim Rules | Claiming Already Returned Item | Attempt `POST /api/claims` on Item #5 (returned) | HTTP 400 Bad Request | HTTP 400 Bad Request | **PASS** |
| **TC-PRIV-05** | Privacy | Viewing Another Student's Claim | Okello requests `GET /api/claims/1` (Brian's claim) | HTTP 403 Forbidden | HTTP 403 Forbidden | **PASS** |
| **TC-WORK-01** | Workflow | Private Claim Submission | Okello submits claim evidence for Item #1 | HTTP 201 Created | HTTP 201 Created | **PASS** |
| **TC-WORK-02** | Workflow | Status Transition to Review | Item #1 inspected after claim | Status: `claimed_pending_review` | Status: `claimed_pending_review` | **PASS** |
| **TC-WORK-03** | Competing Claims | Second Student Competing Claim | Brian submits claim for Item #1 | HTTP 201 Created (held for review) | HTTP 201 Created | **PASS** |
| **TC-WORK-04** | Administrative | Admin Approves First Claim | Admin approves Okello's claim for collection | Claim status: `approved` | Claim status: `approved` | **PASS** |
| **TC-WORK-05** | Competing Claims | Multiple Approvals Prevented | Admin attempts to approve Brian's claim too | HTTP 400 Bad Request (Only 1 approval permitted) | HTTP 400 (Conflict prevention) | **PASS** |
| **TC-WORK-06** | Administrative | Admin Rejects Competing Claim | Admin rejects Brian's claim with feedback | Claim status: `rejected` | Claim status: `rejected` | **PASS** |
| **TC-WORK-07** | Handover | Admin Confirms Physical Return | Admin calls `/confirm-return` for Item #1 | Item status: `returned`, timestamp recorded | Item status: `returned`, timestamp recorded | **PASS** |
| **TC-WORK-08** | Final Closure | Post-Return Claim Attempt | Attempting new claim on closed Item #1 | HTTP 400 Bad Request | HTTP 400 Bad Request | **PASS** |

---

## 2. Accessibility & Mobile Usability Verification

- **Viewport Responsiveness:** Tested on 375px (Mobile Portrait - iPhone/Android), 768px (Tablet), and 1440px (Desktop). Layout transforms seamlessly using flexible grid columns and responsive hamburger navigation.
- **Keyboard Navigation:** Verified full tab index flow (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`). Skip-to-main-content link functional. Visible focus outline (3px high-contrast blue) on all interactive elements.
- **Color Contrast:** All body text meets WCAG 2.1 AA ratio (> 4.5:1 against backgrounds).
- **Screen Reader Semantics:** Labelled form inputs with `htmlFor`, ARIA roles on dialogs (`role="dialog"`, `aria-modal="true"`, `aria-labelledby`), live alerts (`role="alert"`, `role="status"`).
