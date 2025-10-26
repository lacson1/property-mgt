import express from 'express';
import { protect } from '../middleware/auth';
import Transaction from '../../models/Transaction';

const router = express.Router();

// @desc    Get all transactions for logged in user
// @route   GET /api/transactions
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id })
        .populate('property', 'address')
        .sort({ date: -1 });
    res.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @desc    Create a new transaction
// @route   POST /api/transactions
// @access  Private
router.post('/', protect, async (req, res) => {
  const { propertyId, type, description, amount, date } = req.body;

  try {
    const transaction = new Transaction({
      user: req.user._id,
      property: propertyId,
      type,
      description,
      amount,
      date,
    });

    const createdTransaction = await transaction.save();
    const populatedTransaction = await Transaction.findById(createdTransaction._id).populate('property', 'address');
    res.status(201).json(populatedTransaction);
  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(400).json({ message: 'Invalid transaction data' });
  }
});

export default router;
