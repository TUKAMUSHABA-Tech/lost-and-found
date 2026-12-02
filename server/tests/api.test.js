/**
 * =============================================================================
 * UCU Campus Lost and Found System - Automated Test Suite
 * CSC1202 - Web and Mobile Applications Development Examination
 * 
 * Tests complete reporting-to-return workflow and all security constraints:
 * 1. User Authentication & Login (Success & Failure cases)
 * 2. Complete Reporting-to-Return Workflow
 * 3. Input Validation (Missing & invalid payloads)
 * 4. Authorization / Backend Permission Enforcement:
 *    - Student attempting to edit another student's report (Expected: 403)
 *    - Student attempting to view another student's private claim evidence (Expected: 403)
 *    - Finder attempting to claim an item they reported as found (Expected: 400)
 *    - Attempting to claim an item that is already returned (Expected: 400)
 *    - Competing claims (Preventing multiple approved claims)
 *    - Data privacy: Ensuring identifying_details is never leaked in public endpoints
 * =============================================================================
 */

const http = require('http');
const { app, start } = require('../server');
const { initDb } = require('../db');

let server;
let baseUrl;

// Test Runner Helper
let passed = 0;
let failed = 0;
const results = [];

function assert(condition, testName, details = '') {
  if (condition) {
    passed++;
    results.push({ name: testName, status: 'PASS', details });
    console.log(`  ✓ [PASS] ${testName}`);
  } else {
    failed++;
    results.push({ name: testName, status: 'FAIL', details });
    console.error(`  ✗ [FAIL] ${testName} - ${details}`);
  }
}

async function request(path, options = {}) {
  const url = `${baseUrl}${path}`;
  const headers = options.headers || {};
  let body = options.body;

  if (body && typeof body === 'object') {
    body = JSON.stringify(body);
    headers['Content-Type'] = 'application/json';
  }

  return new Promise((resolve, reject) => {
    const req = http.request(url, {
      method: options.method || 'GET',
      headers
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let parsed = null;
        try { parsed = JSON.parse(data); } catch (e) { parsed = data; }
        resolve({ status: res.statusCode, data: parsed, headers: res.headers });
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

async function runTests() {
  console.log('\n===============================================================');
  console.log(' Starting UCU Lost & Found System Automated Test Suite');
  console.log('===============================================================\n');

  await initDb();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://localhost:${port}`;
      resolve();
    });
  });

  try {
    // -------------------------------------------------------------------------
    // TEST SUITE 1: AUTHENTICATION & LOGIN
    // -------------------------------------------------------------------------
    console.log('\n[Suite 1: User Accounts & Authentication]');
    
    // 1.1 Unsuccessful Login: Invalid password
    const badLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'okello@ucu.ac.ug', password: 'WrongPassword999!' }
    });
    assert(badLogin.status === 401 && badLogin.data.success === false, 'Unsuccessful login returns 401 Unauthorized for incorrect password');

    // 1.2 Unsuccessful Login: Unregistered email
    const nonUserLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'unknown_student@ucu.ac.ug', password: 'Password123!' }
    });
    assert(nonUserLogin.status === 401, 'Unsuccessful login returns 401 for unregistered email');

    // 1.3 Successful Login: Okello (Student)
    const okelloLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'okello@ucu.ac.ug', password: 'Password123!' }
    });
    assert(okelloLogin.status === 200 && okelloLogin.data.token, 'Student Okello logs in successfully with valid JWT token');
    const okelloToken = okelloLogin.data.token;

    // 1.4 Successful Login: Namusoke (Student)
    const namusokeLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'namusoke@ucu.ac.ug', password: 'Password123!' }
    });
    assert(namusokeLogin.status === 200 && namusokeLogin.data.token, 'Student Namusoke logs in successfully');
    const namusokeToken = namusokeLogin.data.token;

    // 1.5 Successful Login: Administrator
    const adminLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'admin@ucu.ac.ug', password: 'Password123!' }
    });
    assert(adminLogin.status === 200 && adminLogin.data.user.role === 'admin', 'Administrator logs in with role "admin"');
    const adminToken = adminLogin.data.token;

    // -------------------------------------------------------------------------
    // TEST SUITE 2: PRIVACY & CONFIDENTIALITY ENFORCEMENT
    // -------------------------------------------------------------------------
    console.log('\n[Suite 2: Privacy & Backend Permission Checks]');

    // 2.1 Public listing must NOT expose identifying_details
    const publicItems = await request('/api/items');
    assert(publicItems.status === 200, 'Public GET /api/items succeeds');
    const foundKeysItem = publicItems.data.items.find(i => i.id === 1);
    assert(foundKeysItem.identifying_details === null, 'CRITICAL PRIVACY: identifying_details is stripped from public responses');

    // 2.2 Okello (non-finder) viewing item #1 must NOT see identifying_details
    const okelloViewItem = await request('/api/items/1', {
      headers: { Authorization: `Bearer ${okelloToken}` }
    });
    assert(okelloViewItem.data.item.identifying_details === null, 'CRITICAL PRIVACY: Non-finder student cannot see confidential identifying details');

    // 2.3 Namusoke (the finder) viewing item #1 CAN see her own reported identifying_details
    const namusokeViewItem = await request('/api/items/1', {
      headers: { Authorization: `Bearer ${namusokeToken}` }
    });
    assert(namusokeViewItem.data.item.identifying_details !== null, 'Finder Namusoke can view her own reported identifying details');

    // 2.4 Administrator viewing item #1 CAN see identifying_details for verification
    const adminViewItem = await request('/api/items/1', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert(adminViewItem.data.item.identifying_details !== null, 'Administrator can view confidential identifying details');

    // -------------------------------------------------------------------------
    // TEST SUITE 3: INPUT VALIDATION & TAMPERING PREVENTION
    // -------------------------------------------------------------------------
    console.log('\n[Suite 3: Validation & Tampering Restrictions]');

    // 3.1 Report creation with invalid category
    const invalidCategory = await request('/api/items', {
      method: 'POST',
      headers: { Authorization: `Bearer ${okelloToken}` },
      body: {
        type: 'lost',
        title: 'Lost Backpack',
        category: 'INVALID_CATEGORY_XYZ',
        campus_location: 'N5B',
        date_incident: '2026-11-20',
        public_description: 'Valid description that has enough characters'
      }
    });
    assert(invalidCategory.status === 400, 'Rejects report with invalid category (400 Bad Request)');

    // 3.2 Report creation with missing/short title
    const shortTitle = await request('/api/items', {
      method: 'POST',
      headers: { Authorization: `Bearer ${okelloToken}` },
      body: {
        type: 'lost',
        title: 'k',
        category: 'Keys',
        campus_location: 'N5B',
        date_incident: '2026-11-20',
        public_description: 'Valid description that has enough characters'
      }
    });
    assert(shortTitle.status === 400, 'Rejects report with title shorter than 3 characters');

    // 3.3 Student attempting to edit another student's report
    // Item #1 was created by Namusoke (user_id = 3). Okello (user_id = 2) tries to edit it.
    const illegalEdit = await request('/api/items/1', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${okelloToken}` },
      body: { title: 'Hacked Title by Okello' }
    });
    assert(illegalEdit.status === 403, 'CRITICAL SECURITY: Student cannot edit another student\'s report (403 Forbidden)');

    // 3.4 Student attempting to claim an item they reported as found
    // Item #1 was reported by Namusoke. Namusoke tries to claim it.
    const finderSelfClaim = await request('/api/claims', {
      method: 'POST',
      headers: { Authorization: `Bearer ${namusokeToken}` },
      body: {
        item_id: 1,
        claim_evidence: 'Wait, these are actually my own keys that I found!'
      }
    });
    assert(finderSelfClaim.status === 400 && finderSelfClaim.data.error.includes('Conflict'), 'Finder cannot submit an ownership claim on their own found item');

    // 3.5 Attempting to claim an already returned item (Item #5 is returned)
    const claimReturnedItem = await request('/api/claims', {
      method: 'POST',
      headers: { Authorization: `Bearer ${okelloToken}` },
      body: {
        item_id: 5,
        claim_evidence: 'I am claiming Sarah\'s ID card'
      }
    });
    assert(claimReturnedItem.status === 400, 'Cannot claim an item that is already marked as returned');

    // 3.6 Student attempting to view another student's private claim evidence (Claim #1 belongs to user 4)
    const unauthorizedClaimView = await request('/api/claims/1', {
      headers: { Authorization: `Bearer ${okelloToken}` }
    });
    assert(unauthorizedClaimView.status === 403, 'CRITICAL PRIVACY: Student cannot view another student\'s private claim evidence (403 Forbidden)');

    // -------------------------------------------------------------------------
    // TEST SUITE 4: COMPLETE REPORTING-TO-RETURN WORKFLOW (CASE STUDY)
    // -------------------------------------------------------------------------
    console.log('\n[Suite 4: Complete Reporting-to-Return Workflow]');

    // Step A: Okello submits private ownership claim on Item #1 (Keys with Blue Keyring)
    const okelloClaim = await request('/api/claims', {
      method: 'POST',
      headers: { Authorization: `Bearer ${okelloToken}` },
      body: {
        item_id: 1,
        claim_evidence: 'The blue oval keyring has my name engraved on the back: "Okello K. - Room 14 Premium Hostel". It also includes a Yale padlock key with red rubber cap.',
        contact_phone: '+256772111222'
      }
    });
    assert(okelloClaim.status === 201 && okelloClaim.data.claim.id, 'Okello successfully submits private ownership claim with distinguishing evidence');
    const newClaimId = okelloClaim.data.claim.id;

    // Step B: Item status transitions to 'claimed_pending_review'
    const itemAfterClaim = await request('/api/items/1');
    assert(itemAfterClaim.data.item.status === 'claimed_pending_review', 'Item status transitions to "claimed_pending_review"');

    // Step C: Competing Claim - Another student (Brian) tries to claim the same keys
    const brianLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'mbabazi@ucu.ac.ug', password: 'Password123!' }
    });
    const brianToken = brianLogin.data.token;

    const brianClaim = await request('/api/claims', {
      method: 'POST',
      headers: { Authorization: `Bearer ${brianToken}` },
      body: {
        item_id: 1,
        claim_evidence: 'I think these keys look like mine from lecture',
        contact_phone: '+256754555666'
      }
    });
    assert(brianClaim.status === 201, 'Competing claim by Brian accepted for administrative evaluation');
    const brianClaimId = brianClaim.data.claim.id;

    // Step D: Admin approves Okello's claim for collection
    const approveOkello = await request(`/api/admin/claims/${newClaimId}/review`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: {
        decision: 'approve',
        admin_notes: 'Approved. Inscription verified against Room 14 tenancy records. Please collect keys from N5B Department Office with student ID.'
      }
    });
    assert(approveOkello.status === 200 && approveOkello.data.claim.status === 'approved', 'Administrator approves Okello\'s claim for collection with instructions');

    // Step E: Enforcement - Prevent more than one approved claim for the same item!
    const approveSecond = await request(`/api/admin/claims/${brianClaimId}/review`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: {
        decision: 'approve',
        admin_notes: 'Approving Brian too (should fail)'
      }
    });
    assert(approveSecond.status === 400 && approveSecond.data.error.includes('already approved'), 'CRITICAL RULE: Prevents more than one approved claim for the same item');

    // Step F: Admin rejects Brian's competing claim
    const rejectBrian = await request(`/api/admin/claims/${brianClaimId}/review`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: {
        decision: 'reject',
        admin_notes: 'Evidence does not match the confidential inscription recorded on file.'
      }
    });
    assert(rejectBrian.status === 200 && rejectBrian.data.claim.status === 'rejected', 'Administrator rejects competing claim with recorded explanation');

    // Step G: Admin confirms physical collection and marks item as returned
    const confirmReturn = await request('/api/admin/items/1/confirm-return', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: { notes: 'Okello presented student ID S23B14/042 and signed collection sheet.' }
    });
    assert(confirmReturn.status === 200 && confirmReturn.data.returned_at, 'Administrator confirms physical collection and closes item report');

    // Step H: Verification that item is now closed/returned and rejects new claims
    const closedItem = await request('/api/items/1');
    assert(closedItem.data.item.status === 'returned', 'Item status is confirmed as "returned"');

    const claimClosedItem = await request('/api/claims', {
      method: 'POST',
      headers: { Authorization: `Bearer ${okelloToken}` },
      body: {
        item_id: 1,
        claim_evidence: 'Trying to claim again after return'
      }
    });
    assert(claimClosedItem.status === 400, 'Further claims are strictly prevented on returned items');

    // -------------------------------------------------------------------------
    // TEST SUITE 5: LOST ITEM CLAIMS VISIBLE TO ADMIN & OTHER USERS
    // -------------------------------------------------------------------------
    console.log('\n[Suite 5: Lost Item Claims & Cross-User Visibility]');

    // 5.1 Namusoke submits a claim on Okello's lost item (#2: Missing Hostel & Room Keys)
    const lostItemClaim = await request('/api/claims', {
      method: 'POST',
      headers: { Authorization: `Bearer ${namusokeToken}` },
      body: {
        item_id: 2,
        claim_evidence: 'I found these keys in N5B and handed them to the N5B Departmental Office.',
        contact_phone: '+256783333444'
      }
    });
    assert(lostItemClaim.status === 201 && lostItemClaim.data.claim.id, 'User can submit a claim on a lost item');

    // 5.2 Admin sees the lost-item claim with full evidence
    const adminLostSummary = await request('/api/claims/item/2/summary', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert(
      adminLostSummary.status === 200 &&
      adminLostSummary.data.claims.length === 1 &&
      adminLostSummary.data.claims[0].claim_evidence !== null,
      'Administrator can see the lost-item claim and its full evidence'
    );

    // 5.3 Other users (e.g., Brian) can see the claim activity (claimant & status) while evidence remains private
    const otherUserLostSummary = await request('/api/claims/item/2/summary', {
      headers: { Authorization: `Bearer ${brianToken}` }
    });
    assert(
      otherUserLostSummary.status === 200 &&
      otherUserLostSummary.data.claims.length === 1 &&
      otherUserLostSummary.data.claims[0].claimant_name === 'Namusoke Grace' &&
      otherUserLostSummary.data.claims[0].claim_evidence === null,
      'Other users can see claim activity on lost item while private evidence remains masked'
    );

  } catch (err) {
    console.error('Test execution error:', err);
    assert(false, 'Test execution threw unexpected exception', err.message);
  } finally {
    server.close();
    console.log('\n===============================================================');
    console.log(` Test Execution Summary: ${passed} Passed, ${failed} Failed`);
    console.log('===============================================================\n');
    if (failed > 0) {
      process.exit(1);
    } else {
      process.exit(0);
    }
  }
}

runTests();
