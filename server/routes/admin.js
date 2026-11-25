const express = require('express');
const router = express.Router();
const { db } = require('../db');
const { requireAdmin } = require('../middleware/authMiddleware');

// All routes require administrative privileges
router.use(requireAdmin);

// GET /api/admin/overview - Statistics for dashboard
router.get('/overview', async (req, res) => {
  try {
    const stats = await db.getStats();
    return res.json({ success: true, stats, storageMode: db.isUsingFallback() ? 'local_persistent' : 'mysql' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to load administrator statistics.' });
  }
});

// GET /api/admin/claims - List all claims with filtering
router.get('/claims', async (req, res) => {
  try {
    const { status, itemId } = req.query;
    let claims = await db.getClaims({ itemId, userRole: 'admin' });
    if (status) {
      claims = claims.filter(c => c.status === status);
    }
    return res.json({ success: true, count: claims.length, claims });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to retrieve claim submissions.' });
  }
});

// POST /api/admin/claims/:id/review - Approve or Reject claim
router.post('/claims/:id/review', async (req, res) => {
  try {
    const { decision, admin_notes } = req.body;
    // decision must be 'approve' or 'reject'
    if (!['approve', 'reject'].includes(decision)) {
      return res.status(400).json({ success: false, error: 'Decision must be either "approve" or "reject".' });
    }
    if (!admin_notes || admin_notes.trim().length < 5) {
      return res.status(400).json({
        success: false,
        error: 'Please record a clear administrative reason and collection instructions (minimum 5 characters).'
      });
    }

    const claim = await db.getClaimById(req.params.id);
    if (!claim) {
      return res.status(404).json({ success: false, error: 'Claim not found.' });
    }

    const item = await db.getRawItemById(claim.item_id);
    if (!item) {
      return res.status(404).json({ success: false, error: 'Associated item not found.' });
    }

    if (item.status === 'returned') {
      return res.status(400).json({
        success: false,
        error: 'This item has already been marked as returned and closed.'
      });
    }

    if (decision === 'approve') {
      // RULE: Prevent more than one approved claim for the same item!
      const allItemClaims = await db.getClaims({ itemId: item.id, userRole: 'admin' });
      const existingApproved = allItemClaims.find(c => c.id !== claim.id && c.status === 'approved');
      if (existingApproved) {
        return res.status(400).json({
          success: false,
          error: `Another claim (#${existingApproved.id} by ${existingApproved.claimant_name}) is already approved for this item. Only one approved claim is permitted.`
        });
      }

      // Update claim to 'approved'
      const updatedClaim = await db.reviewClaim(claim.id, {
        status: 'approved',
        admin_notes: admin_notes.trim(),
        adminId: req.user.id
      });

      // Update item status to 'approved_for_collection'
      await db.updateItemStatus(item.id, 'approved_for_collection');

      return res.json({
        success: true,
        message: 'Claim approved for collection. Notification instructions saved.',
        claim: updatedClaim
      });
    } else {
      // Reject claim
      const updatedClaim = await db.reviewClaim(claim.id, {
        status: 'rejected',
        admin_notes: admin_notes.trim(),
        adminId: req.user.id
      });

      // Check if there are other pending or approved claims remaining
      const allItemClaims = await db.getClaims({ itemId: item.id, userRole: 'admin' });
      const hasOtherPending = allItemClaims.some(c => c.id !== claim.id && ['pending', 'approved'].includes(c.status));
      if (!hasOtherPending) {
        await db.updateItemStatus(item.id, 'open');
      }

      return res.json({
        success: true,
        message: 'Claim rejected with recorded feedback.',
        claim: updatedClaim
      });
    }
  } catch (err) {
    console.error('[Admin Review Claim error]', err);
    return res.status(500).json({ success: false, error: 'Internal server error while recording review decision.' });
  }
});

// POST /api/admin/items/:id/confirm-return - Mark item as collected and returned
// RULE: "Mark the item as returned only after collection is confirmed."
router.post('/items/:id/confirm-return', async (req, res) => {
  try {
    const item = await db.getRawItemById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, error: 'Item not found.' });
    }

    if (item.status === 'returned') {
      return res.status(400).json({ success: false, error: 'This item has already been marked as returned.' });
    }

    const { notes } = req.body;
    const now = new Date().toISOString();

    // Find the approved claim (if found item)
    const claims = await db.getClaims({ itemId: item.id, userRole: 'admin' });
    const approvedClaim = claims.find(c => c.status === 'approved');

    if (approvedClaim) {
      await db.reviewClaim(approvedClaim.id, {
        status: 'completed',
        admin_notes: (approvedClaim.admin_notes || '') + `\n[Collection Confirmed by Admin]: ${notes || 'Item received by owner.'}`,
        adminId: req.user.id
      });
    }

    // Mark item returned
    await db.updateItemStatus(item.id, 'returned', now);

    return res.json({
      success: true,
      message: 'Item has been successfully confirmed as returned and closed.',
      returned_at: now
    });
  } catch (err) {
    console.error('[Admin confirm return error]', err);
    return res.status(500).json({ success: false, error: 'Failed to confirm return.' });
  }
});

module.exports = router;
