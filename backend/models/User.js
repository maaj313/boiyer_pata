import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true
    },
    password: {
      type: String,
      required: true,
      select: false
    },
    phone: {
      type: String,
      trim: true
    },
    address: {
      type: String,
      trim: true
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    membershipStatus: {
      type: String,
      enum: ['pending', 'active'],
      default: 'pending'
    },
    membershipDate: {
      type: Date
    }
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

export default User;
