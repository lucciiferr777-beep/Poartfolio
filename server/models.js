import mongoose from 'mongoose';

const portfolioSchema = new mongoose.Schema(
  {
    _id: { type: String, default: 'main' },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true, versionKey: false, minimize: false }
);

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, maxlength: 120 },
    service: { type: String, default: 'General Inquiry', trim: true, maxlength: 80 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    read: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
    replyText: { type: String, default: '', maxlength: 2000 },
    repliedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
);

const adminSchema = new mongoose.Schema(
  {
    _id: { type: String, default: 'primary-admin' },
    email: { type: String, required: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    tokenVersion: { type: Number, default: 0 },
    mustChangePassword: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false }
);

export const PortfolioModel =
  mongoose.models.Portfolio || mongoose.model('Portfolio', portfolioSchema);

export const MessageModel =
  mongoose.models.Message || mongoose.model('Message', messageSchema);

export const AdminModel =
  mongoose.models.Admin || mongoose.model('Admin', adminSchema);
