import express from 'express';
import { protect } from '../middleware/auth';
import MaintenanceRequest from '../../models/Maintenance';

const router = express.Router();

// @desc    Get all maintenance requests for logged in user
// @route   GET /api/maintenance
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const requests = await MaintenanceRequest.find({ user: req.user._id })
        .populate('property', 'address')
        .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    console.error('Error fetching maintenance requests:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @desc    Create a new maintenance request
// @route   POST /api/maintenance
// @access  Private
router.post('/', protect, async (req, res) => {
  const { propertyId, issue, status, urgency, suggestedTradesperson, reportedDate, cost } = req.body;

  try {
    const maintenance = new MaintenanceRequest({
      user: req.user._id,
      property: propertyId,
      issue,
      status,
      urgency,
      suggestedTradesperson,
      reportedDate,
      cost,
    });

    const createdMaintenance = await maintenance.save();
    const populatedMaintenance = await MaintenanceRequest.findById(createdMaintenance._id).populate('property', 'address');
    res.status(201).json(populatedMaintenance);
  } catch (error) {
    console.error('Error creating maintenance request:', error);
    res.status(400).json({ message: 'Invalid maintenance request data' });
  }
});

export default router;
