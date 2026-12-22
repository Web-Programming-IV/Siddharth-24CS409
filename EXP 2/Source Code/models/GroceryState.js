const mongoose = require('mongoose');

const customGroceryItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    quantity: { type: String, default: '1 unit', trim: true },
    category: { type: String, default: 'Custom', trim: true },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const groceryStateSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    checkedItems: {
      type: [String],
      default: []
    },
    customItems: {
      type: [customGroceryItemSchema],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('GroceryState', groceryStateSchema);
