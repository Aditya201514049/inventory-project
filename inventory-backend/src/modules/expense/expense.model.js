const mongoose = require('mongoose');
const { EXPENSE_CATEGORY, PAYMENT_METHOD } = require('../../constants/enums');

const expenseSchema = new mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Expense title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    expenseDate: {
      type: Date,
      default: Date.now,
    },
    category: {
      type: String,
      enum: Object.values(EXPENSE_CATEGORY),
      default: EXPENSE_CATEGORY.OTHERS,
    },
    paymentMethod: {
      type: String,
      enum: Object.values(PAYMENT_METHOD),
      default: PAYMENT_METHOD.CASH,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, 'Note cannot exceed 500 characters'],
    },
  },
  { timestamps: true }
);

expenseSchema.index({ shop: 1, expenseDate: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
