import express from 'express';
import { protect } from '../middleware/auth';
import Property from '../../models/Property';

const router = express.Router();

// @desc    Get all properties for logged in user
// @route   GET /api/properties
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const properties = await Property.find({ user: req.user._id });
    res.json(properties);
  } catch (error) {
    console.error('Error fetching properties:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @desc    Create a new property
// @route   POST /api/properties
// @access  Private
router.post('/', protect, async (req, res) => {
  const { address, type, status, rentStatus, currentRent } = req.body;

  try {
    const property = new Property({
      user: req.user._id,
      address,
      type,
      status,
      rentStatus,
      currentRent,
    });

    const createdProperty = await property.save();
    res.status(201).json(createdProperty);
  } catch (error) {
    console.error('Error creating property:', error);
    res.status(400).json({ message: 'Invalid property data' });
  }
});

// @desc    Update a property
// @route   PUT /api/properties/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
    const { address, type, status, rentStatus, currentRent } = req.body;
    try {
        const property = await Property.findById(req.params.id);

        if (property) {
            if (property.user.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            property.address = address ?? property.address;
            property.type = type ?? property.type;
            property.status = status ?? property.status;
            property.rentStatus = rentStatus ?? property.rentStatus;
            property.currentRent = currentRent ?? property.currentRent;

            const updatedProperty = await property.save();
            res.json(updatedProperty);
        } else {
            res.status(404).json({ message: 'Property not found' });
        }
    } catch (error) {
        console.error('Error updating property:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});


// @desc    Delete a property
// @route   DELETE /api/properties/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);

        if (property) {
            if (property.user.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }
            await property.deleteOne();
            res.json({ message: 'Property removed' });
        } else {
            res.status(404).json({ message: 'Property not found' });
        }
    } catch (error) {
        console.error('Error deleting property:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;
