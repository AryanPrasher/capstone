import Benchmark from '../models/Benchmark.js';
import Opportunity from '../models/Opportunity.js';
import { INDUSTRY_BENCHMARKS } from '../data/skillData.js';
import { INDUSTRY_OPPORTUNITIES } from '../data/internshipData.js';

let seededOnce = false;

/**
 * Ensures baseline Benchmarks and Opportunities collections are populated in MongoDB
 * so the application operates across multiple real MongoDB collections out of the box.
 */
export async function seedDefaultCollections() {
  if (seededOnce) return;

  try {
    const [benchCount, oppCount] = await Promise.all([
      Benchmark.countDocuments(),
      Opportunity.countDocuments()
    ]);

    if (benchCount === 0 && INDUSTRY_BENCHMARKS.length > 0) {
      await Benchmark.insertMany(INDUSTRY_BENCHMARKS, { ordered: false }).catch(() => {});
      console.log(`🌱 Seeded ${INDUSTRY_BENCHMARKS.length} role benchmarks into MongoDB.`);
    }

    if (oppCount === 0 && INDUSTRY_OPPORTUNITIES.length > 0) {
      await Opportunity.insertMany(INDUSTRY_OPPORTUNITIES, { ordered: false }).catch(() => {});
      console.log(`🌱 Seeded ${INDUSTRY_OPPORTUNITIES.length} campus opportunities into MongoDB.`);
    }

    seededOnce = true;
  } catch (err) {
    console.warn('⚠️ Collection seeding skipped:', err.message);
  }
}
