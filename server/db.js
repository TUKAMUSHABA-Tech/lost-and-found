const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

// Database configuration from environment or defaults
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ucu_lost_found',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool = null;
let useFallback = false;
const fallbackFile = path.join(__dirname, 'data_store.json');

// Initialize database
async function initDb() {
  try {
    // Attempt MySQL connection
    const testConn = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
      port: dbConfig.port
    });

    await testConn.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await testConn.end();

    pool = mysql.createPool(dbConfig);

    // Create tables in MySQL if not exist
    await createTablesMySQL();
    console.log('[Database] Connected to MySQL database:', dbConfig.database);
    return;
  } catch (err) {
    console.warn('[Database] MySQL connection failed (' + err.message + '). Enabling persistent local file storage fallback to ensure seamless operation.');
    useFallback = true;
    initFallbackDb();
  }
}

async function createTablesMySQL() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) NOT NULL UNIQUE,
      student_id VARCHAR(50) DEFAULT NULL,
      phone VARCHAR(30) DEFAULT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('student', 'admin') NOT NULL DEFAULT 'student',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      type ENUM('lost', 'found') NOT NULL,
      title VARCHAR(150) NOT NULL,
      category VARCHAR(50) NOT NULL,
      public_description TEXT NOT NULL,
      identifying_details TEXT DEFAULT NULL,
      campus_location VARCHAR(150) NOT NULL,
      date_incident DATE NOT NULL,
      image_url VARCHAR(255) DEFAULT NULL,
      status ENUM('open', 'claimed_pending_review', 'approved_for_collection', 'returned') NOT NULL DEFAULT 'open',
      returned_at TIMESTAMP NULL DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS claims (
      id INT AUTO_INCREMENT PRIMARY KEY,
      item_id INT NOT NULL,
      claimant_id INT NOT NULL,
      claim_evidence TEXT NOT NULL,
      contact_phone VARCHAR(30) DEFAULT NULL,
      status ENUM('pending', 'approved', 'rejected', 'completed') NOT NULL DEFAULT 'pending',
      admin_notes TEXT DEFAULT NULL,
      reviewed_by INT DEFAULT NULL,
      reviewed_at TIMESTAMP NULL DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
      FOREIGN KEY (claimant_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // Check if users need seeding
  const [users] = await pool.query('SELECT COUNT(*) as count FROM users');
  if (users[0].count === 0) {
    console.log('[Database] Seeding initial UCU records into MySQL...');
    await seedMySQL();
  }
}

async function seedMySQL() {
  const passwordHash = await bcrypt.hash('Password123!', 10);
  
  await pool.query(`
    INSERT INTO users (id, name, email, student_id, phone, password_hash, role) VALUES
    (1, 'Campus Administrator', 'admin@ucu.ac.ug', 'ADM/2026/01', '+256701000001', ?, 'admin'),
    (2, 'Okello Kenneth', 'okello@ucu.ac.ug', 'S23B14/042', '+256772111222', ?, 'student'),
    (3, 'Namusoke Grace', 'namusoke@ucu.ac.ug', 'S23B14/089', '+256783333444', ?, 'student'),
    (4, 'Mbabazi Brian', 'mbabazi@ucu.ac.ug', 'S23B13/110', '+256754555666', ?, 'student')
  `, [passwordHash, passwordHash, passwordHash, passwordHash]);

  await pool.query(`
    INSERT INTO items (id, user_id, type, title, category, public_description, identifying_details, campus_location, date_incident, image_url, status) VALUES
    (1, 3, 'found', 'Keys with Blue Keyring', 'Keys', 'Set of brass keys attached to a blue oval keyring found underneath a lecture chair in N5B. Handed over to the N5B Departmental Office.', 'Back of keyring is inscribed with "Okello K. - Room 14 Premium Hostel". Keys include one Yale padlock key with red rubber cap.', 'N5B Lecture Hall', '2026-11-20', 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=600&auto=format&fit=crop&q=80', 'open'),
    (2, 2, 'lost', 'Missing Hostel & Room Keys', 'Keys', 'Lost a bunch of keys after attending Health and Wholeness lecture in N5B, eating at Touch of Class Restaurant, and revising at Hamu Mukasa Library. Has a distinct blue keyring.', NULL, 'N5B Lecture Hall', '2026-11-20', NULL, 'open'),
    (3, 4, 'found', 'HP 65W Blue-Pin Laptop Charger', 'Electronics', 'Black original HP 65W smart AC adapter with blue tip barrel connector left on the corner dining table.', 'Serial number ending in CN-8823; blue electrical tape wrapped near the power brick joint.', 'Touch of Class Restaurant', '2026-11-21', 'https://images.unsplash.com/photo-1544652478-6653e09f18a2?w=600&auto=format&fit=crop&q=80', 'open'),
    (4, 2, 'lost', 'A4 Spiral Notebook - CSC1202 Notes', 'Books & Stationery', 'Hardcover blue spiral notebook containing comprehensive lecture notes and assignment drafts for Web & Mobile Development.', NULL, 'Hamu Mukasa Library', '2026-11-22', NULL, 'open'),
    (5, 3, 'found', 'UCU Student ID Card - Faculty of Social Sciences', 'ID & Documents', 'Plastic UCU student identity card picked up outside the campus chapel lawn.', 'Student ID: S22B11/014, Name: Ainomugisha Sarah, Year 2.', 'Main Campus Hall', '2026-11-18', NULL, 'returned')
  `);

  await pool.query(`
    INSERT INTO claims (id, item_id, claimant_id, claim_evidence, contact_phone, status, admin_notes, reviewed_by, reviewed_at) VALUES
    (1, 5, 4, 'Belongs to my study partner Sarah Ainomugisha who requested me to collect it.', '+256754555666', 'completed', 'Verified student card registration. Returned to claimant.', 1, '2026-11-19 14:30:00')
  `);
}

// Fallback Store Implementation
let fallbackData = {
  users: [],
  items: [],
  claims: [],
  nextUserId: 1,
  nextItemId: 1,
  nextClaimId: 1
};

function saveFallback() {
  fs.writeFileSync(fallbackFile, JSON.stringify(fallbackData, null, 2), 'utf-8');
}

function initFallbackDb() {
  if (fs.existsSync(fallbackFile)) {
    try {
      fallbackData = JSON.parse(fs.readFileSync(fallbackFile, 'utf-8'));
      console.log('[Database] Loaded existing persistent local database store.');
      return;
    } catch (e) {
      console.error('[Database] Error loading fallback store, resetting.');
    }
  }

  // Pre-seed with bcrypt hash
  const hash = bcrypt.hashSync('Password123!', 10);
  fallbackData = {
    users: [
      { id: 1, name: 'Campus Administrator', email: 'admin@ucu.ac.ug', student_id: 'ADM/2026/01', phone: '+256701000001', password_hash: hash, role: 'admin', created_at: new Date().toISOString() },
      { id: 2, name: 'Okello Kenneth', email: 'okello@ucu.ac.ug', student_id: 'S23B14/042', phone: '+256772111222', password_hash: hash, role: 'student', created_at: new Date().toISOString() },
      { id: 3, name: 'Namusoke Grace', email: 'namusoke@ucu.ac.ug', student_id: 'S23B14/089', phone: '+256783333444', password_hash: hash, role: 'student', created_at: new Date().toISOString() },
      { id: 4, name: 'Mbabazi Brian', email: 'mbabazi@ucu.ac.ug', student_id: 'S23B13/110', phone: '+256754555666', password_hash: hash, role: 'student', created_at: new Date().toISOString() }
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
        created_at: new Date('2026-11-20T10:30:00Z').toISOString()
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
        created_at: new Date('2026-11-20T11:15:00Z').toISOString()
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
        created_at: new Date('2026-11-21T14:20:00Z').toISOString()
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
        created_at: new Date('2026-11-22T16:00:00Z').toISOString()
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
        returned_at: new Date('2026-11-19T14:30:00Z').toISOString(),
        created_at: new Date('2026-11-18T09:00:00Z').toISOString()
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
        created_at: new Date('2026-11-18T12:00:00Z').toISOString()
      }
    ],
    nextUserId: 5,
    nextItemId: 6,
    nextClaimId: 2
  };
  saveFallback();
  console.log('[Database] Initialized and seeded persistent local database.');
}

// Clean unified abstraction API
const db = {
  isUsingFallback: () => useFallback,

  // Users
  async findUserByEmail(email) {
    if (!useFallback) {
      const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
      return rows[0] || null;
    }
    return fallbackData.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  async findUserById(id) {
    if (!useFallback) {
      const [rows] = await pool.query('SELECT id, name, email, student_id, phone, role, created_at FROM users WHERE id = ?', [id]);
      return rows[0] || null;
    }
    const u = fallbackData.users.find(u => u.id === parseInt(id, 10));
    if (!u) return null;
    const { password_hash, ...safeUser } = u;
    return safeUser;
  },

  async createUser({ name, email, student_id, phone, password_hash, role = 'student' }) {
    if (!useFallback) {
      const [result] = await pool.query(
        'INSERT INTO users (name, email, student_id, phone, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)',
        [name, email, student_id || null, phone || null, password_hash, role]
      );
      return { id: result.insertId, name, email, student_id, phone, role };
    }
    const newUser = {
      id: fallbackData.nextUserId++,
      name,
      email,
      student_id: student_id || null,
      phone: phone || null,
      password_hash,
      role,
      created_at: new Date().toISOString()
    };
    fallbackData.users.push(newUser);
    saveFallback();
    const { password_hash: ph, ...safe } = newUser;
    return safe;
  },

  // Items
  async getItems({ search, category, location, type, status, userId, userRole }) {
    if (!useFallback) {
      let sql = `
        SELECT i.id, i.user_id, i.type, i.title, i.category, i.public_description,
               i.campus_location, i.date_incident, i.image_url, i.status, i.returned_at, i.created_at,
               u.name as reporter_name,
               (SELECT COUNT(*) FROM claims c WHERE c.item_id = i.id) as claims_count,
               CASE 
                 WHEN ? = 'admin' OR i.user_id = ? THEN i.identifying_details 
                 ELSE NULL 
               END as identifying_details
        FROM items i
        JOIN users u ON i.user_id = u.id
        WHERE 1=1
      `;
      const params = [userRole || 'guest', userId || 0];

      if (search) {
        sql += ` AND (i.title LIKE ? OR i.public_description LIKE ? OR i.campus_location LIKE ?)`;
        const q = `%${search}%`;
        params.push(q, q, q);
      }
      if (category) {
        sql += ` AND i.category = ?`;
        params.push(category);
      }
      if (location) {
        sql += ` AND i.campus_location = ?`;
        params.push(location);
      }
      if (type) {
        sql += ` AND i.type = ?`;
        params.push(type);
      }
      if (status) {
        sql += ` AND i.status = ?`;
        params.push(status);
      }

      sql += ` ORDER BY i.created_at DESC`;
      const [rows] = await pool.query(sql, params);
      return rows;
    }

    // Fallback store filter
    return fallbackData.items
      .filter(item => {
        if (type && item.type !== type) return false;
        if (category && item.category !== category) return false;
        if (location && item.campus_location.toLowerCase() !== location.toLowerCase()) return false;
        if (status && item.status !== status) return false;
        if (search) {
          const s = search.toLowerCase();
          const matches =
            item.title.toLowerCase().includes(s) ||
            item.public_description.toLowerCase().includes(s) ||
            item.campus_location.toLowerCase().includes(s);
          if (!matches) return false;
        }
        return true;
      })
      .map(item => {
        const reporter = fallbackData.users.find(u => u.id === item.user_id);
        const canSeeDetails = userRole === 'admin' || (userId && item.user_id === parseInt(userId, 10));
        const claimsCount = fallbackData.claims.filter(c => c.item_id === item.id).length;
        return {
          ...item,
          reporter_name: reporter ? reporter.name : 'Unknown',
          claims_count: claimsCount,
          identifying_details: canSeeDetails ? item.identifying_details : null
        };
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  async getItemById(id, userId, userRole) {
    const itemId = parseInt(id, 10);
    if (!useFallback) {
      const sql = `
        SELECT i.*, u.name as reporter_name,
               (SELECT COUNT(*) FROM claims c WHERE c.item_id = i.id) as claims_count,
               CASE 
                 WHEN ? = 'admin' OR i.user_id = ? THEN i.identifying_details 
                 ELSE NULL 
               END as identifying_details
        FROM items i
        JOIN users u ON i.user_id = u.id
        WHERE i.id = ?
      `;
      const [rows] = await pool.query(sql, [userRole || 'guest', userId || 0, itemId]);
      return rows[0] || null;
    }

    const item = fallbackData.items.find(i => i.id === itemId);
    if (!item) return null;
    const reporter = fallbackData.users.find(u => u.id === item.user_id);
    const canSeeDetails = userRole === 'admin' || (userId && item.user_id === parseInt(userId, 10));
    const claimsCount = fallbackData.claims.filter(c => c.item_id === item.id).length;
    return {
      ...item,
      reporter_name: reporter ? reporter.name : 'Unknown',
      claims_count: claimsCount,
      identifying_details: canSeeDetails ? item.identifying_details : null
    };
  },

  async getRawItemById(id) {
    const itemId = parseInt(id, 10);
    if (!useFallback) {
      const [rows] = await pool.query('SELECT * FROM items WHERE id = ?', [itemId]);
      return rows[0] || null;
    }
    return fallbackData.items.find(i => i.id === itemId) || null;
  },

  async createItem({ user_id, type, title, category, public_description, identifying_details, campus_location, date_incident, image_url }) {
    if (!useFallback) {
      const [result] = await pool.query(
        `INSERT INTO items (user_id, type, title, category, public_description, identifying_details, campus_location, date_incident, image_url, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open')`,
        [user_id, type, title, category, public_description, identifying_details || null, campus_location, date_incident, image_url || null]
      );
      return this.getItemById(result.insertId, user_id, 'student');
    }

    const newItem = {
      id: fallbackData.nextItemId++,
      user_id: parseInt(user_id, 10),
      type,
      title,
      category,
      public_description,
      identifying_details: identifying_details || null,
      campus_location,
      date_incident,
      image_url: image_url || null,
      status: 'open',
      returned_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    fallbackData.items.push(newItem);
    saveFallback();
    return this.getItemById(newItem.id, user_id, 'student');
  },

  async updateItem(id, { title, category, public_description, identifying_details, campus_location, date_incident, image_url }) {
    const itemId = parseInt(id, 10);
    if (!useFallback) {
      await pool.query(
        `UPDATE items SET title = ?, category = ?, public_description = ?, identifying_details = ?, campus_location = ?, date_incident = ?, image_url = ?
         WHERE id = ?`,
        [title, category, public_description, identifying_details || null, campus_location, date_incident, image_url || null, itemId]
      );
      return this.getRawItemById(itemId);
    }

    const item = fallbackData.items.find(i => i.id === itemId);
    if (!item) return null;
    item.title = title !== undefined ? title : item.title;
    item.category = category !== undefined ? category : item.category;
    item.public_description = public_description !== undefined ? public_description : item.public_description;
    item.identifying_details = identifying_details !== undefined ? identifying_details : item.identifying_details;
    item.campus_location = campus_location !== undefined ? campus_location : item.campus_location;
    item.date_incident = date_incident !== undefined ? date_incident : item.date_incident;
    if (image_url !== undefined) item.image_url = image_url;
    item.updated_at = new Date().toISOString();
    saveFallback();
    return item;
  },

  async updateItemStatus(id, status, returned_at = null) {
    const itemId = parseInt(id, 10);
    if (!useFallback) {
      await pool.query('UPDATE items SET status = ?, returned_at = ? WHERE id = ?', [status, returned_at, itemId]);
      return;
    }
    const item = fallbackData.items.find(i => i.id === itemId);
    if (item) {
      item.status = status;
      item.returned_at = returned_at;
      item.updated_at = new Date().toISOString();
      saveFallback();
    }
  },

  // Claims
  async getClaims({ itemId, claimantId, userRole }) {
    if (!useFallback) {
      let sql = `
        SELECT c.*, i.title as item_title, i.type as item_type, i.campus_location as item_location,
               u.name as claimant_name, u.email as claimant_email, u.student_id as claimant_student_id,
               rev.name as reviewer_name
        FROM claims c
        JOIN items i ON c.item_id = i.id
        JOIN users u ON c.claimant_id = u.id
        LEFT JOIN users rev ON c.reviewed_by = rev.id
        WHERE 1=1
      `;
      const params = [];
      if (itemId) {
        sql += ` AND c.item_id = ?`;
        params.push(itemId);
      }
      if (claimantId && userRole !== 'admin') {
        sql += ` AND c.claimant_id = ?`;
        params.push(claimantId);
      }
      sql += ` ORDER BY c.created_at DESC`;
      const [rows] = await pool.query(sql, params);
      return rows;
    }

    return fallbackData.claims
      .filter(c => {
        if (itemId && c.item_id !== parseInt(itemId, 10)) return false;
        if (userRole !== 'admin' && claimantId && c.claimant_id !== parseInt(claimantId, 10)) return false;
        return true;
      })
      .map(c => {
        const item = fallbackData.items.find(i => i.id === c.item_id);
        const claimant = fallbackData.users.find(u => u.id === c.claimant_id);
        const reviewer = c.reviewed_by ? fallbackData.users.find(u => u.id === c.reviewed_by) : null;
        return {
          ...c,
          item_title: item ? item.title : 'Item #' + c.item_id,
          item_type: item ? item.type : 'found',
          item_location: item ? item.campus_location : '',
          claimant_name: claimant ? claimant.name : 'Unknown',
          claimant_email: claimant ? claimant.email : '',
          claimant_student_id: claimant ? claimant.student_id : '',
          reviewer_name: reviewer ? reviewer.name : null
        };
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  async getClaimById(id) {
    const claimId = parseInt(id, 10);
    if (!useFallback) {
      const [rows] = await pool.query(`
        SELECT c.*, i.title as item_title, i.type as item_type, i.status as item_status, i.identifying_details,
               u.name as claimant_name, u.email as claimant_email
        FROM claims c
        JOIN items i ON c.item_id = i.id
        JOIN users u ON c.claimant_id = u.id
        WHERE c.id = ?
      `, [claimId]);
      return rows[0] || null;
    }
    const c = fallbackData.claims.find(c => c.id === claimId);
    if (!c) return null;
    const item = fallbackData.items.find(i => i.id === c.item_id);
    const claimant = fallbackData.users.find(u => u.id === c.claimant_id);
    return {
      ...c,
      item_title: item ? item.title : '',
      item_type: item ? item.type : 'found',
      item_status: item ? item.status : '',
      identifying_details: item ? item.identifying_details : null,
      claimant_name: claimant ? claimant.name : '',
      claimant_email: claimant ? claimant.email : ''
    };
  },

  async getItemClaimSummaries(itemId, userId, userRole) {
    const id = parseInt(itemId, 10);
    const uid = userId ? parseInt(userId, 10) : 0;
    const isAdmin = userRole === 'admin';

    if (!useFallback) {
      const [rows] = await pool.query(`
        SELECT c.id, c.item_id, c.claimant_id, c.status, c.created_at, c.reviewed_at,
               u.name as claimant_name,
               CASE WHEN ? OR c.claimant_id = ? THEN c.claim_evidence ELSE NULL END as claim_evidence,
               CASE WHEN ? OR c.claimant_id = ? THEN c.contact_phone ELSE NULL END as contact_phone,
               CASE WHEN ? OR c.claimant_id = ? THEN c.admin_notes ELSE NULL END as admin_notes
        FROM claims c
        JOIN users u ON c.claimant_id = u.id
        WHERE c.item_id = ?
        ORDER BY c.created_at DESC
      `, [isAdmin, uid, isAdmin, uid, isAdmin, uid, id]);
      return rows.map(r => ({ ...r, is_my_claim: uid > 0 && r.claimant_id === uid }));
    }

    return fallbackData.claims
      .filter(c => c.item_id === id)
      .map(c => {
        const claimant = fallbackData.users.find(u => u.id === c.claimant_id);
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
  },

  async createClaim({ item_id, claimant_id, claim_evidence, contact_phone }) {
    if (!useFallback) {
      const [result] = await pool.query(
        'INSERT INTO claims (item_id, claimant_id, claim_evidence, contact_phone, status) VALUES (?, ?, ?, ?, "pending")',
        [item_id, claimant_id, claim_evidence, contact_phone || null]
      );
      // Update item status if open
      await pool.query('UPDATE items SET status = "claimed_pending_review" WHERE id = ? AND status = "open"', [item_id]);
      return this.getClaimById(result.insertId);
    }

    const newClaim = {
      id: fallbackData.nextClaimId++,
      item_id: parseInt(item_id, 10),
      claimant_id: parseInt(claimant_id, 10),
      claim_evidence,
      contact_phone: contact_phone || null,
      status: 'pending',
      admin_notes: null,
      reviewed_by: null,
      reviewed_at: null,
      created_at: new Date().toISOString()
    };
    fallbackData.claims.push(newClaim);

    // Update item status to claimed_pending_review if it was open
    const item = fallbackData.items.find(i => i.id === parseInt(item_id, 10));
    if (item && item.status === 'open') {
      item.status = 'claimed_pending_review';
    }
    saveFallback();
    return this.getClaimById(newClaim.id);
  },

  async reviewClaim(claimId, { status, admin_notes, adminId }) {
    const id = parseInt(claimId, 10);
    const now = new Date().toISOString();
    if (!useFallback) {
      await pool.query(
        'UPDATE claims SET status = ?, admin_notes = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?',
        [status, admin_notes, adminId, now, id]
      );
      return this.getClaimById(id);
    }

    const claim = fallbackData.claims.find(c => c.id === id);
    if (!claim) return null;
    claim.status = status;
    claim.admin_notes = admin_notes;
    claim.reviewed_by = adminId;
    claim.reviewed_at = now;
    saveFallback();
    return this.getClaimById(id);
  },

  // Stats for Admin Dashboard
  async getStats() {
    if (!useFallback) {
      const [itemsCount] = await pool.query(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN type = 'lost' THEN 1 ELSE 0 END) as lost_count,
          SUM(CASE WHEN type = 'found' THEN 1 ELSE 0 END) as found_count,
          SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) as returned_count,
          SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) as open_count
        FROM items
      `);
      const [claimsCount] = await pool.query(`
        SELECT 
          COUNT(*) as total_claims,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_claims,
          SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_claims
        FROM claims
      `);
      return {
        ...itemsCount[0],
        ...claimsCount[0]
      };
    }

    const items = fallbackData.items;
    const claims = fallbackData.claims;
    return {
      total: items.length,
      lost_count: items.filter(i => i.type === 'lost').length,
      found_count: items.filter(i => i.type === 'found').length,
      returned_count: items.filter(i => i.status === 'returned').length,
      open_count: items.filter(i => i.status === 'open').length,
      total_claims: claims.length,
      pending_claims: claims.filter(c => c.status === 'pending').length,
      approved_claims: claims.filter(c => c.status === 'approved').length
    };
  }
};

module.exports = {
  initDb,
  db
};
