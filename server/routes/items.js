const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');

const VALID_CATEGORIES = [
  'Keys',
  'Electronics',
  'ID & Documents',
  'Bags & Wallets',
  'Books & Stationery',
  'Clothing & Accessories',
  'Other'
];

// GET /api/items - Browse and search reports with filtering
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { search, category, location, type, status } = req.query;
    const userId = req.user ? req.user.id : null;
    const userRole = req.user ? req.user.role : 'guest';

    const items = await db.getItems({
      search,
      category,
      location,
      type,
      status,
      userId,
      userRole
    });

    return res.json({
      success: true,
      count: items.length,
      items
    });
  } catch (err) {
    console.error('[Items GET error]', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve lost and found items.' });
  }
});

// GET /api/items/my-reports - Current student's own reports
router.get('/my-reports', requireAuth, async (req, res) => {
  try {
    const allItems = await db.getItems({
      userId: req.user.id,
      userRole: req.user.role
    });
    // Filter specifically to current user's reports
    const myItems = allItems.filter(item => item.user_id === req.user.id);
    return res.json({ success: true, count: myItems.length, items: myItems });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch personal reports.' });
  }
});

// GET /api/items/:id - Specific item detail
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : null;
    const userRole = req.user ? req.user.role : 'guest';

    const item = await db.getItemById(req.params.id, userId, userRole);
    if (!item) {
      return res.status(404).json({ success: false, error: 'Item report not found.' });
    }

    return res.json({ success: true, item });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Error fetching item details.' });
  }
});

// POST /api/items - Create a new lost or found report
router.post('/', requireAuth, async (req, res) => {
  try {
    const {
      type,
      title,
      category,
      public_description,
      identifying_details,
      campus_location,
      date_incident,
      image_url
    } = req.body;

    // Strict validation
    if (!type || !['lost', 'found'].includes(type)) {
      return res.status(400).json({ success: false, error: 'Item type must be either "lost" or "found".' });
    }
    if (!title || title.trim().length < 3) {
      return res.status(400).json({ success: false, error: 'A descriptive title is required (at least 3 characters).' });
    }
    if (!category || !VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        error: `Please select a valid category from: ${VALID_CATEGORIES.join(', ')}.`
      });
    }
    if (!public_description || public_description.trim().length < 10) {
      return res.status(400).json({
        success: false,
        error: 'Public description must be at least 10 characters and describe general appearance without private secrets.'
      });
    }
    if (!campus_location || campus_location.trim().length < 2) {
      return res.status(400).json({ success: false, error: 'Campus location is required (e.g. N5B Lecture Hall, Hamu Mukasa Library).' });
    }
    if (!date_incident) {
      return res.status(400).json({ success: false, error: 'The date the item was lost or found is required.' });
    }

    // Safety warning check for found items: ensure reporter knows to keep secrets out of public description
    const newItem = await db.createItem({
      user_id: req.user.id,
      type,
      title: title.trim(),
      category,
      public_description: public_description.trim(),
      identifying_details: type === 'found' && identifying_details ? identifying_details.trim() : null,
      campus_location: campus_location.trim(),
      date_incident,
      image_url: image_url && image_url.trim() ? image_url.trim() : null
    });

    return res.status(201).json({
      success: true,
      message: `${type === 'lost' ? 'Lost' : 'Found'} item reported successfully.`,
      item: newItem
    });
  } catch (err) {
    console.error('[Item create error]', err);
    return res.status(500).json({ success: false, error: 'Internal server error creating item report.' });
  }
});

// PUT /api/items/:id - Edit an existing report
// Enforces permission: Students may ONLY edit their own reports
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const rawItem = await db.getRawItemById(req.params.id);
    if (!rawItem) {
      return res.status(404).json({ success: false, error: 'Report not found.' });
    }

    // Check ownership
    if (req.user.role !== 'admin' && rawItem.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Permission denied. You can only edit your own reports.'
      });
    }

    // Cannot edit an item once confirmed returned
    if (rawItem.status === 'returned' && req.user.role !== 'admin') {
      return res.status(400).json({
        success: false,
        error: 'This item has already been marked as returned and cannot be edited.'
      });
    }

    const {
      title,
      category,
      public_description,
      identifying_details,
      campus_location,
      date_incident,
      image_url
    } = req.body;

    if (category && !VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({ success: false, error: 'Invalid category specified.' });
    }

    const updated = await db.updateItem(req.params.id, {
      title: title ? title.trim() : rawItem.title,
      category: category || rawItem.category,
      public_description: public_description ? public_description.trim() : rawItem.public_description,
      identifying_details: rawItem.type === 'found' && identifying_details !== undefined ? identifying_details.trim() : rawItem.identifying_details,
      campus_location: campus_location ? campus_location.trim() : rawItem.campus_location,
      date_incident: date_incident || rawItem.date_incident,
      image_url: image_url !== undefined ? image_url : rawItem.image_url
    });

    return res.json({
      success: true,
      message: 'Report updated successfully.',
      item: updated
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to update report.' });
  }
});

module.exports = router;
