const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');

// GET /api/claims/my-claims - Get current student's claims
router.get('/my-claims', requireAuth, async (req, res) => {
  try {
    const claims = await db.getClaims({
      claimantId: req.user.id,
      userRole: req.user.role
    });
    return res.json({ success: true, count: claims.length, claims });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch personal claims.' });
  }
});

// GET /api/claims/item/:itemId/summary - Public-safe claim activity visible to other users & admin
// Private evidence and contact details are stripped unless viewer is admin or the claimant
router.get('/item/:itemId/summary', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : null;
    const userRole = req.user ? req.user.role : 'guest';
    const claims = await db.getItemClaimSummaries(req.params.itemId, userId, userRole);
    return res.json({ success: true, count: claims.length, claims });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch claim summary for this item.' });
  }
});

// GET /api/claims/item/:itemId - Claims for a specific item (Admin or filtered)
router.get('/item/:itemId', requireAuth, async (req, res) => {
  try {
    const claims = await db.getClaims({
      itemId: req.params.itemId,
      claimantId: req.user.id,
      userRole: req.user.role
    });
    return res.json({ success: true, count: claims.length, claims });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch claims for this item.' });
  }
});

// GET /api/claims/:id - Specific claim detail
// Enforces: Visible ONLY to the claimant and administrator
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const claim = await db.getClaimById(req.params.id);
    if (!claim) {
      return res.status(404).json({ success: false, error: 'Claim not found.' });
    }

    if (req.user.role !== 'admin' && claim.claimant_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Access denied. You cannot view claim evidence submitted by another student.'
      });
    }

    return res.json({ success: true, claim });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to retrieve claim details.' });
  }
});

// POST /api/claims - Submit a new ownership claim
router.post('/', requireAuth, async (req, res) => {
  try {
    const { item_id, claim_evidence, contact_phone } = req.body;

    if (!item_id) {
      return res.status(400).json({ success: false, error: 'Target item ID is required.' });
    }
    if (!claim_evidence || claim_evidence.trim().length < 10) {
      return res.status(400).json({
        success: false,
        error: 'Please provide detailed private evidence of ownership (at least 10 characters).'
      });
    }

    const item = await db.getRawItemById(item_id);
    if (!item) {
      return res.status(404).json({ success: false, error: 'The item you are attempting to claim does not exist.' });
    }

    // 1. Validate item type supports claims ('found' or 'lost')
    if (!['found', 'lost'].includes(item.type)) {
      return res.status(400).json({
        success: false,
        error: 'Claims can only be submitted on lost or found items.'
      });
    }

    // 2. Prevent claiming an item already returned
    if (item.status === 'returned') {
      return res.status(400).json({
        success: false,
        error: 'This item has already been confirmed as returned to its owner and cannot accept new claims.'
      });
    }

    // 3. A student must NOT claim an item they reported themselves
    if (item.user_id === req.user.id) {
      return res.status(400).json({
        success: false,
        error: 'Conflict: You cannot submit a claim on an item that you reported yourself.'
      });
    }

    // 4. Prevent duplicate pending claims by the same student on the same item
    const existingClaims = await db.getClaims({ itemId: item_id, claimantId: req.user.id, userRole: 'student' });
    const hasActiveClaim = existingClaims.some(c => ['pending', 'approved'].includes(c.status));
    if (hasActiveClaim) {
      return res.status(400).json({
        success: false,
        error: 'You already have an active claim under review for this item.'
      });
    }

    // Create the claim
    const newClaim = await db.createClaim({
      item_id,
      claimant_id: req.user.id,
      claim_evidence: claim_evidence.trim(),
      contact_phone: contact_phone ? contact_phone.trim() : null
    });

    return res.status(201).json({
      success: true,
      message: 'Your ownership claim has been privately submitted to the UCU Campus Administrator.',
      claim: newClaim
    });
  } catch (err) {
    console.error('[Claim creation error]', err);
    return res.status(500).json({ success: false, error: 'Internal server error submitting claim.' });
  }
});

module.exports = router;
