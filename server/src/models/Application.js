import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    studentName: { type: String, required: true, trim: true },
    studentEmail: { type: String, required: true, trim: true },
    institutionName: { type: String, default: '', trim: true },
    opportunityId: { type: String, required: true, trim: true },
    opportunityTitle: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    matchScore: { type: Number, default: 0, min: 0, max: 100 },
    cgpaAtApply: { type: Number, default: 0 },
    isEligible: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Interview Scheduled', 'Offered', 'Rejected'],
      default: 'Applied'
    },
    coverNote: { type: String, default: '', trim: true },
    reviewerNote: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

applicationSchema.index({ student: 1, opportunityId: 1 }, { unique: true });

const Application = mongoose.model('Application', applicationSchema);
export default Application;
