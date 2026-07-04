const mongoose = require('mongoose');
const { STOCK_MOVEMENT_TYPE, REFERENCE_TYPE } = require('../../constants/enums');

const stockMovementSchema = new mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(STOCK_MOVEMENT_TYPE),
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Movement quantity must be at least 1'],
    },
    previousStock: {
      type: Number,
      required: true,
      min: 0,
    },
    currentStock: {
      type: Number,
      required: true,
      min: 0,
    },
    referenceType: {
      type: String,
      enum: Object.values(REFERENCE_TYPE),
      required: true,
    },
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [300, 'Note cannot exceed 300 characters'],
    },
  },
  { timestamps: true }
);

stockMovementSchema.index({ shop: 1, createdAt: -1 });
stockMovementSchema.index({ product: 1, createdAt: -1 });

module.exports = mongoose.model('StockMovement', stockMovementSchema);
