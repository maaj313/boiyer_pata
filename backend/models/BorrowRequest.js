import mongoose from 'mongoose';

const borrowRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'borrowed', 'returned', 'rejected'],
      default: 'pending'
    },
    requestedAt: {
      type: Date,
      default: Date.now
    },
    borrowedAt: {
      type: Date
    },
    returnedAt: {
      type: Date
    }
  },
  { timestamps: true }
);

borrowRequestSchema.index({ user: 1, book: 1, status: 1 });

const BorrowRequest = mongoose.model('BorrowRequest', borrowRequestSchema);

export default BorrowRequest;