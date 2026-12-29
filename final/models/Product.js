const mongoose = require('mongoose');

const CATEGORIES = [
  'Mobiles',
  'Earbuds',
  'Smart Watches',
  'Trimmers',
  'Power Banks',
  'Speakers',
  'Chargers & Accessories'
];

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be below 0']
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      enum: {
        values: CATEGORIES,
        message: '{VALUE} is not a supported category'
      }
    },
    image: {
      type: String,
      default: ''
    },
    description: {
      type: String,
      default: ''
    },
    stock: {
      type: Number,
      min: [0, 'Stock cannot be below 0'],
      default: 10
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Product', productSchema);
module.exports.CATEGORIES = CATEGORIES;
