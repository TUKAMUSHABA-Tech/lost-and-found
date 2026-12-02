/**
 * Client-Side In-Browser Mock API Adapter for GitHub Pages Static Deployment
 * 
 * When hosted on GitHub Pages (https://tukamushaba-tech.github.io/lost-and-found/),
 * this adapter intercepts `/api/*` fetch requests and emulates the Express + MySQL backend
 * using localStorage, ensuring 100% interactive demo functionality.
 */

const STORAGE_KEY = 'ucu_demo_db_v1';

const INITIAL_DATA = {
  users: [
    { id: 1, name: 'Campus Administrator', email: 'admin@ucu.ac.ug', student_id: 'ADM/2026/01', phone: '+256701000001', role: 'admin' },
    { id: 2, name: 'Okello Kenneth', email: 'okello@ucu.ac.ug', student_id: 'S23B14/042', phone: '+256772111222', role: 'student' },
    { id: 3, name: 'Namusoke Grace', email: 'namusoke@ucu.ac.ug', student_id: 'S23B14/089', phone: '+256783333444', role: 'student' },
    { id: 4, name: 'Mbabazi Brian', email: 'mbabazi@ucu.ac.ug', student_id: 'S23B13/110', phone: '+256754555666', role: 'student' }
  ],
  items: [
    {
      id: 1,
      user_id: 3,
      type: 'found',
      title: 'Keys with Blue Keyring',
      category: 'Keys',
      public_description: 'Set of brass keys attached to a blue oval keyring found underneath a lecture chair in N5B. Handed over to the N5B Departmental Office.',
      identifying_details: 'Back of keyring is inscribed with "Okello K. - Room 14 Premium Hostel". Keys include one Yale padlock key with red rubber cap.',
      campus_location: 'N5B Lecture Hall',
      date_incident: '2026-11-20',
      image_url: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=600&auto=format&fit=crop&q=80',
      status: 'open',
      returned_at: null,
      created_at: '2026-11-20T10:30:00.000Z'
    },
    {
      id: 2,
      user_id: 2,
      type: 'lost',
      title: 'Missing Hostel & Room Keys',
      category: 'Keys',
      public_description: 'Lost a bunch of keys after attending Health and Wholeness lecture in N5B, eating at Touch of Class Restaurant, and revising at Hamu Mukasa Library. Has a distinct blue keyring.',
      identifying_details: null,
      campus_location: 'N5B Lecture Hall',
      date_incident: '2026-11-20',
      image_url: null,
      status: 'open',
      returned_at: null,
      created_at: '2026-11-20T11:15:00.000Z'
    },
    {
      id: 3,
      user_id: 4,
      type: 'found',
      title: 'HP 65W Blue-Pin Laptop Charger',
      category: 'Electronics',
      public_description: 'Black original HP 65W smart AC adapter with blue tip barrel connector left on the corner dining table.',
      identifying_details: 'Serial number ending in CN-8823; blue electrical tape wrapped near the power brick joint.',
      campus_location: 'Touch of Class Restaurant',
      date_incident: '2026-11-21',
      image_url: 'https://images.unsplash.com/photo-1544652478-6653e09f18a2?w=600&auto=format&fit=crop&q=80',
      status: 'open',
      returned_at: null,
      created_at: '2026-11-21T14:20:00.000Z'
    },
    {
      id: 4,
      user_id: 2,
      type: 'lost',
      title: 'A4 Spiral Notebook - CSC1202 Notes',
      category: 'Books & Stationery',
      public_description: 'Hardcover blue spiral notebook containing comprehensive lecture notes and assignment drafts for Web & Mobile Development.',
      identifying_details: null,
      campus_location: 'Hamu Mukasa Library',
      date_incident: '2026-11-22',
      image_url: null,
      status: 'open',
      returned_at: null,
      created_at: '2026-11-22T16:00:00.000Z'
    },
    {
      id: 5,
      user_id: 3,
      type: 'found',
      title: 'UCU Student ID Card - Faculty of Social Sciences',
      category: 'ID & Documents',
      public_description: 'Plastic UCU student identity card picked up outside the campus chapel lawn.',
      identifying_details: 'Student ID: S22B11/014, Name: Ainomugisha Sarah, Year 2.',
      campus_location: 'Main Campus Hall',
      date_incident: '2026-11-18',
      image_url: null,
      status: 'returned',
      returned_at: '2026-11-19T14:30:00.000Z',
      created_at: '2026-11-18T09:00:00.000Z'
    }
  ],
  claims: [
    {
      id: 1,
      item_id: 5,
      claimant_id: 4,
      claim_evidence: 'Belongs to my study partner Sarah Ainomugisha who requested me to collect it.',
      contact_phone: '+256754555666',
      status: 'completed',
      admin_notes: 'Verified student card registration. Returned to claimant.',
      reviewed_by: 1,
      reviewed_at: '2026-11-19 14:30:00',
      created_at: '2026-11-18T12:00:00.000Z'
    }
  ],
  nextItemId: 6,
  nextClaimId: 2,
  nextUserId: 5
};

function getDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    // fallback
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
  return JSON.parse(JSON.stringify(INITIAL_DATA));
}

function saveDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function getCurrentUser(token) {
  if (!token) return null;
  const db = getDb();
  // token format for mock: 'mock-token-<id>'
  const id = parseInt(token.replace('mock-token-', ''), 10);
  return db.users.find(u => u.id === id) || null;
}

export function initMockApiIfNeeded() {
  const isGitHubPages = window.location.hostname.includes('github.io');
  
  // If not on github.io, we test if local express backend responds
  const originalFetch = window.fetch;

  window.fetch = async function (url, options = {}) {
    const urlStr = typeof url === 'string' ? url : url.url;

    // Only intercept /api/ routes
    if (!urlStr.includes('/api/')) {
      return originalFetch.apply(this, arguments);
    }

    // Try original fetch first if not on github.io
    if (!isGitHubPages) {
      try {
        const res = await originalFetch.apply(this, arguments);
        if (res.status !== 404 && res.status !== 502 && res.status !== 503) {
          return res;
        }
      } catch (err) {
        // network failed (server not running), fallback to mock below
      }
    }

    // Handle with Mock Database
    return handleMockRequest(urlStr, options);
  };
}

async function handleMockRequest(urlStr, options) {
  const parsedUrl = new URL(urlStr, window.location.origin);
  const path = parsedUrl.pathname;
  const method = (options.method || 'GET').toUpperCase();
  const headers = options.headers || {};
  const authHeader = headers['Authorization'] || headers['authorization'] || '';
  const token = authHeader.replace('Bearer ', '');
  const currentUser = getCurrentUser(token);

  let body = {};
  if (options.body && typeof options.body === 'string') {
    try { body = JSON.parse(options.body); } catch (e) {}
  }

  const jsonResponse = (data, status = 200) => {
    return new Response(JSON.stringify(data), {
      status,
      headers: { 'Content-Type': 'application/json' }
    });
  };

  const db = getDb();

  // 1. AUTH
  if (path === '/api/auth/login' && method === 'POST') {
    const { email, password } = body;
    const user = db.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase().trim());
    if (!user) {
      return jsonResponse({ success: false, error: 'Invalid email or password.' }, 401);
    }
    const expectedPassword = user.mock_password || 'Password123!';
    if (password !== expectedPassword) {
      return jsonResponse({ success: false, error: 'Invalid email or password.' }, 401);
    }
    const { mock_password, ...safeUser } = user;
    const fakeToken = `mock-token-${user.id}`;
    return jsonResponse({
      success: true,
      token: fakeToken,
      user: safeUser
    });
  }

  if (path === '/api/auth/register' && method === 'POST') {
    const { name, email, student_id, phone, password } = body;
    if (!name || name.trim().length < 2) {
      return jsonResponse({ success: false, error: 'Full name is required (minimum 2 characters).' }, 400);
    }
    if (!email || !email.includes('@')) {
      return jsonResponse({ success: false, error: 'A valid email address is required.' }, 400);
    }
    if (!password || password.length < 6) {
      return jsonResponse({ success: false, error: 'Password must be at least 6 characters long.' }, 400);
    }
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    if (existing) {
      return jsonResponse({ success: false, error: 'Email already registered.' }, 409);
    }
    const newUser = {
      id: db.nextUserId++,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      student_id: student_id || null,
      phone: phone || null,
      mock_password: password,
      role: 'student'
    };
    db.users.push(newUser);
    saveDb(db);
    const { mock_password, ...safeUser } = newUser;
    return jsonResponse({
      success: true,
      token: `mock-token-${newUser.id}`,
      user: safeUser
    }, 201);
  }

  if (path === '/api/auth/me' && method === 'GET') {
    if (!currentUser) return jsonResponse({ success: false, error: 'Unauthorized' }, 401);
    return jsonResponse({ success: true, user: currentUser });
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    return jsonResponse({ success: true, message: 'Logged out' });
  }

  // 2. ITEMS
  if (path === '/api/items' && method === 'GET') {
    const search = parsedUrl.searchParams.get('search')?.toLowerCase() || '';
    const category = parsedUrl.searchParams.get('category') || '';
    const location = parsedUrl.searchParams.get('location') || '';
    const type = parsedUrl.searchParams.get('type') || '';
    const status = parsedUrl.searchParams.get('status') || '';

    const items = db.items
      .filter(item => {
        if (type && item.type !== type) return false;
        if (category && item.category !== category) return false;
        if (location && item.campus_location.toLowerCase() !== location.toLowerCase()) return false;
        if (status && item.status !== status) return false;
        if (search) {
          const s = search;
          const match = item.title.toLowerCase().includes(s) ||
                        item.public_description.toLowerCase().includes(s) ||
                        item.campus_location.toLowerCase().includes(s);
          if (!match) return false;
        }
        return true;
      })
      .map(item => {
        const reporter = db.users.find(u => u.id === item.user_id);
        const canSeeDetails = currentUser && (currentUser.role === 'admin' || currentUser.id === item.user_id);
        const claimsCount = db.claims.filter(c => c.item_id === item.id).length;
        return {
          ...item,
          reporter_name: reporter ? reporter.name : 'Unknown',
          claims_count: claimsCount,
          identifying_details: canSeeDetails ? item.identifying_details : null
        };
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return jsonResponse({ success: true, count: items.length, items });
  }

  if (path === '/api/items/my-reports' && method === 'GET') {
    if (!currentUser) return jsonResponse({ success: false, error: 'Unauthorized' }, 401);
    const myItems = db.items.filter(i => i.user_id === currentUser.id);
    return jsonResponse({ success: true, count: myItems.length, items: myItems });
  }

  const itemDetailMatch = path.match(/^\/api\/items\/(\d+)$/);
  if (itemDetailMatch && method === 'GET') {
    const itemId = parseInt(itemDetailMatch[1], 10);
    const item = db.items.find(i => i.id === itemId);
    if (!item) return jsonResponse({ success: false, error: 'Item not found' }, 404);
    const reporter = db.users.find(u => u.id === item.user_id);
    const canSeeDetails = currentUser && (currentUser.role === 'admin' || currentUser.id === item.user_id);
    const claimsCount = db.claims.filter(c => c.item_id === item.id).length;
    return jsonResponse({
      success: true,
      item: {
        ...item,
        reporter_name: reporter ? reporter.name : 'Unknown',
        claims_count: claimsCount,
        identifying_details: canSeeDetails ? item.identifying_details : null
      }
    });
  }

  if (path === '/api/items' && method === 'POST') {
    if (!currentUser) return jsonResponse({ success: false, error: 'Unauthorized' }, 401);
    const { type, title, category, public_description, identifying_details, campus_location, date_incident, image_url } = body;
    const newItem = {
      id: db.nextItemId++,
      user_id: currentUser.id,
      type,
      title: title.trim(),
      category,
      public_description: public_description.trim(),
      identifying_details: type === 'found' ? (identifying_details || '').trim() : null,
      campus_location: campus_location.trim(),
      date_incident,
      image_url: image_url || null,
      status: 'open',
      returned_at: null,
      created_at: new Date().toISOString()
    };
    db.items.push(newItem);
    saveDb(db);
    return jsonResponse({ success: true, item: newItem }, 201);
  }

  if (itemDetailMatch && method === 'PUT') {
    if (!currentUser) return jsonResponse({ success: false, error: 'Unauthorized' }, 401);
    const itemId = parseInt(itemDetailMatch[1], 10);
    const item = db.items.find(i => i.id === itemId);
    if (!item) return jsonResponse({ success: false, error: 'Item not found' }, 404);
    if (currentUser.role !== 'admin' && item.user_id !== currentUser.id) {
      return jsonResponse({ success: false, error: 'Forbidden' }, 403);
    }
    item.title = body.title || item.title;
    item.public_description = body.public_description || item.public_description;
    item.campus_location = body.campus_location || item.campus_location;
    if (item.type === 'found' && body.identifying_details !== undefined) {
      item.identifying_details = body.identifying_details;
    }
    saveDb(db);
    return jsonResponse({ success: true, item });
  }

  // 3. CLAIMS
  if (path === '/api/claims/my-claims' && method === 'GET') {
    if (!currentUser) return jsonResponse({ success: false, error: 'Unauthorized' }, 401);
    const claims = db.claims
      .filter(c => c.claimant_id === currentUser.id)
      .map(c => {
        const itm = db.items.find(i => i.id === c.item_id);
        return {
          ...c,
          item_title: itm ? itm.title : 'Item #' + c.item_id,
          item_type: itm ? itm.type : 'found',
          item_location: itm ? itm.campus_location : ''
        };
      });
    return jsonResponse({ success: true, count: claims.length, claims });
  }

  const claimSummaryMatch = path.match(/^\/api\/claims\/item\/(\d+)\/summary$/);
  if (claimSummaryMatch && method === 'GET') {
    const itemId = parseInt(claimSummaryMatch[1], 10);
    const isAdmin = currentUser && currentUser.role === 'admin';
    const uid = currentUser ? currentUser.id : 0;
    const claims = db.claims
      .filter(c => c.item_id === itemId)
      .map(c => {
        const claimant = db.users.find(u => u.id === c.claimant_id);
        const canViewPrivate = isAdmin || (uid > 0 && c.claimant_id === uid);
        return {
          id: c.id,
          item_id: c.item_id,
          claimant_id: c.claimant_id,
          claimant_name: claimant ? claimant.name : 'Unknown',
          status: c.status,
          created_at: c.created_at,
          reviewed_at: c.reviewed_at,
          is_my_claim: uid > 0 && c.claimant_id === uid,
          claim_evidence: canViewPrivate ? c.claim_evidence : null,
          contact_phone: canViewPrivate ? c.contact_phone : null,
          admin_notes: canViewPrivate ? c.admin_notes : null
        };
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return jsonResponse({ success: true, count: claims.length, claims });
  }

  const claimDetailMatch = path.match(/^\/api\/claims\/(\d+)$/);
  if (claimDetailMatch && method === 'GET') {
    if (!currentUser) return jsonResponse({ success: false, error: 'Unauthorized' }, 401);
    const claimId = parseInt(claimDetailMatch[1], 10);
    const claim = db.claims.find(c => c.id === claimId);
    if (!claim) return jsonResponse({ success: false, error: 'Claim not found' }, 404);
    if (currentUser.role !== 'admin' && claim.claimant_id !== currentUser.id) {
      return jsonResponse({ success: false, error: 'Forbidden' }, 403);
    }
    const itm = db.items.find(i => i.id === claim.item_id);
    const claimant = db.users.find(u => u.id === claim.claimant_id);
    return jsonResponse({
      success: true,
      claim: {
        ...claim,
        item_title: itm ? itm.title : '',
        item_type: itm ? itm.type : 'found',
        identifying_details: itm ? itm.identifying_details : null,
        claimant_name: claimant ? claimant.name : '',
        claimant_email: claimant ? claimant.email : ''
      }
    });
  }

  if (path === '/api/claims' && method === 'POST') {
    if (!currentUser) return jsonResponse({ success: false, error: 'Unauthorized' }, 401);
    const { item_id, claim_evidence, contact_phone } = body;
    const itm = db.items.find(i => i.id === parseInt(item_id, 10));
    if (!itm) return jsonResponse({ success: false, error: 'Item not found' }, 404);
    if (!['found', 'lost'].includes(itm.type)) return jsonResponse({ success: false, error: 'Invalid item type' }, 400);
    if (itm.status === 'returned') return jsonResponse({ success: false, error: 'Item already returned' }, 400);
    if (itm.user_id === currentUser.id) return jsonResponse({ success: false, error: 'Conflict: Cannot claim an item you reported yourself' }, 400);
    const hasActive = db.claims.some(c => c.item_id === itm.id && c.claimant_id === currentUser.id && ['pending', 'approved'].includes(c.status));
    if (hasActive) return jsonResponse({ success: false, error: 'You already have an active claim under review for this item.' }, 400);

    const newClaim = {
      id: db.nextClaimId++,
      item_id: parseInt(item_id, 10),
      claimant_id: currentUser.id,
      claim_evidence: (claim_evidence || '').trim(),
      contact_phone: contact_phone || null,
      status: 'pending',
      admin_notes: null,
      reviewed_by: null,
      reviewed_at: null,
      created_at: new Date().toISOString()
    };
    db.claims.push(newClaim);
    if (itm.status === 'open') {
      itm.status = 'claimed_pending_review';
    }
    saveDb(db);
    return jsonResponse({ success: true, claim: newClaim }, 201);
  }

  // 4. ADMIN
  if (path === '/api/admin/overview' && method === 'GET') {
    if (!currentUser || currentUser.role !== 'admin') return jsonResponse({ success: false, error: 'Forbidden' }, 403);
    return jsonResponse({
      success: true,
      storageMode: 'github_pages_demo_store',
      stats: {
        total: db.items.length,
        lost_count: db.items.filter(i => i.type === 'lost').length,
        found_count: db.items.filter(i => i.type === 'found').length,
        returned_count: db.items.filter(i => i.status === 'returned').length,
        open_count: db.items.filter(i => i.status === 'open').length,
        total_claims: db.claims.length,
        pending_claims: db.claims.filter(c => c.status === 'pending').length,
        approved_claims: db.claims.filter(c => c.status === 'approved').length
      }
    });
  }

  if (path === '/api/admin/claims' && method === 'GET') {
    if (!currentUser || currentUser.role !== 'admin') return jsonResponse({ success: false, error: 'Forbidden' }, 403);
    const claims = db.claims.map(c => {
      const itm = db.items.find(i => i.id === c.item_id);
      const clm = db.users.find(u => u.id === c.claimant_id);
      return {
        ...c,
        item_title: itm ? itm.title : '',
        item_type: itm ? itm.type : 'found',
        item_location: itm ? itm.campus_location : '',
        claimant_name: clm ? clm.name : 'Unknown',
        claimant_email: clm ? clm.email : '',
        claimant_student_id: clm ? clm.student_id : ''
      };
    });
    return jsonResponse({ success: true, count: claims.length, claims });
  }

  const adminReviewMatch = path.match(/^\/api\/admin\/claims\/(\d+)\/review$/);
  if (adminReviewMatch && method === 'POST') {
    if (!currentUser || currentUser.role !== 'admin') return jsonResponse({ success: false, error: 'Forbidden' }, 403);
    const claimId = parseInt(adminReviewMatch[1], 10);
    const claim = db.claims.find(c => c.id === claimId);
    if (!claim) return jsonResponse({ success: false, error: 'Claim not found' }, 404);
    const itm = db.items.find(i => i.id === claim.item_id);

    const { decision, admin_notes } = body;
    if (decision === 'approve') {
      const existingApproved = db.claims.find(c => c.item_id === itm.id && c.id !== claim.id && c.status === 'approved');
      if (existingApproved) {
        return jsonResponse({ success: false, error: 'Another claim is already approved for this item.' }, 400);
      }
      claim.status = 'approved';
      claim.admin_notes = admin_notes;
      claim.reviewed_by = currentUser.id;
      claim.reviewed_at = new Date().toISOString();
      if (itm) itm.status = 'approved_for_collection';
    } else {
      claim.status = 'rejected';
      claim.admin_notes = admin_notes;
      claim.reviewed_by = currentUser.id;
      claim.reviewed_at = new Date().toISOString();
      const hasOther = db.claims.some(c => c.item_id === itm.id && c.id !== claim.id && ['pending', 'approved'].includes(c.status));
      if (!hasOther && itm) itm.status = 'open';
    }
    saveDb(db);
    return jsonResponse({ success: true, claim });
  }

  const adminReturnMatch = path.match(/^\/api\/admin\/items\/(\d+)\/confirm-return$/);
  if (adminReturnMatch && method === 'POST') {
    if (!currentUser || currentUser.role !== 'admin') return jsonResponse({ success: false, error: 'Forbidden' }, 403);
    const itemId = parseInt(adminReturnMatch[1], 10);
    const itm = db.items.find(i => i.id === itemId);
    if (!itm) return jsonResponse({ success: false, error: 'Item not found' }, 404);

    itm.status = 'returned';
    itm.returned_at = new Date().toISOString();
    const approvedClaim = db.claims.find(c => c.item_id === itemId && c.status === 'approved');
    if (approvedClaim) {
      approvedClaim.status = 'completed';
    }
    saveDb(db);
    return jsonResponse({ success: true, returned_at: itm.returned_at });
  }

  // 5. UPLOAD (compressed mobile camera / gallery image)
  if (path === '/api/upload' && method === 'POST') {
    if (!body.imageBase64) {
      return jsonResponse({ success: false, error: 'No image provided.' }, 400);
    }
    return jsonResponse({ success: true, url: body.imageBase64 });
  }

  return jsonResponse({ success: false, error: 'Not found in mock API' }, 404);
}
