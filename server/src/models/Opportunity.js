import mongoose from 'mongoose';

const opportunitySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    partnerType: { type: String, default: 'Industry Partner', trim: true },
    location: { type: String, default: 'Hybrid / India', trim: true },
    type: { type: String, default: 'Internship + Placement', trim: true },
    stipend: { type: String, default: '₹35,000 / month', trim: true },
    fullTimePackage: { type: String, default: '₹10 - 14 LPA', trim: true },
    minCgpa: { type: Number, default: 7.0, min: 0, max: 10 },
    eligibleBatches: { type: [Number], default: [2025, 2026, 2027] },
    targetRoleBenchmark: { type: String, default: 'fullstack_mern', trim: true },
    requiredSkills: { type: [String], default: [] },
    preferredSkills: { type: [String], default: [] },
    deadline: { type: String, default: '2026-12-31' },
    description: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

const Opportunity = mongoose.model('Opportunity', opportunitySchema);
export default Opportunity;
