import express from 'express';
import { protect } from '../middleware/auth';
import Tenant from '../../models/Tenant';
import Property from '../../models/Property';
import { PropertyStatus } from '../../../../types';

const router = express.Router();

// @desc    Get all tenants for logged in user
// @route   GET /api/tenants
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const tenants = await Tenant.find({ user: req.user._id }).populate('property', 'address');
    res.json(tenants);
  } catch (error) {
    console.error('Error fetching tenants:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @desc    Create a new tenant
// @route   POST /api/tenants
// @access  Private
router.post('/', protect, async (req, res) => {
  const { name, email, phone, propertyId, leaseStartDate, leaseEndDate, depositAmount, depositScheme } = req.body;

  try {
    const tenant = new Tenant({
      user: req.user._id,
      property: propertyId,
      name,
      email,
      phone,
      leaseStartDate,
      leaseEndDate,
      depositAmount,
      depositScheme,
    });

    const createdTenant = await tenant.save();

    // Update the property status to Occupied
    await Property.findByIdAndUpdate(propertyId, { status: PropertyStatus.Occupied });

    const populatedTenant = await Tenant.findById(createdTenant._id).populate('property', 'address');
    res.status(201).json(populatedTenant);
  } catch (error) {
    console.error('Error creating tenant:', error);
    res.status(400).json({ message: 'Invalid tenant data' });
  }
});

export default router;
