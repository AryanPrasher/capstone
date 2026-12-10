import mongoose from 'mongoose';

const requiredSkillSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    weight: { type: Number, default: 2, min: 1, max: 3 },
    minLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate'
    },
    isMandatory: { type: Boolean, default: true }
  },
  { _id: false }
);

const recommendedCourseSchema = new mongoose.Schema(
  {
    skill: { type: String, required: true },
    title: { type: String, required: true },
    resource: { type: String, required: true }
  },
  { _id: false }
);

const benchmarkSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    domain: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    averageStipend: { type: String, default: '' },
    averagePackage: { type: String, default: '' },
    requiredSkills: [requiredSkillSchema],
    recommendedCourses: [recommendedCourseSchema]
  },
  { timestamps: true }
);

const Benchmark = mongoose.model('Benchmark', benchmarkSchema);
export default Benchmark;
