/**
 * Database Seed Script
 * - Creates initial Administrator account using environment variables
 * - Populates ~16 established news publishers and fact-checking registries
 * 
 * Run with: npm run seed
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const TrustedSource = require('../models/TrustedSource');

const TRUSTED_SOURCES_DATA = [
  {
    domain: 'reuters.com',
    name: 'Reuters',
    credibilityScore: 96,
    category: 'International Wire Service',
    description: 'Global news wire service known for rigorous editorial standards and neutrality.',
  },
  {
    domain: 'apnews.com',
    name: 'Associated Press',
    credibilityScore: 96,
    category: 'International Wire Service',
    description: 'Independent global news organization providing verified factual reporting.',
  },
  {
    domain: 'bbc.com',
    name: 'BBC News',
    credibilityScore: 92,
    category: 'Public Broadcaster',
    description: 'British public service broadcaster known for international journalism.',
  },
  {
    domain: 'bbc.co.uk',
    name: 'BBC UK',
    credibilityScore: 92,
    category: 'Public Broadcaster',
    description: 'British national broadcasting domain.',
  },
  {
    domain: 'thehindu.com',
    name: 'The Hindu',
    credibilityScore: 90,
    category: 'National Daily',
    description: 'Prominent Indian daily newspaper with repute for formal factual reportage.',
  },
  {
    domain: 'indianexpress.com',
    name: 'The Indian Express',
    credibilityScore: 88,
    category: 'National Daily',
    description: 'Respected Indian investigative and national daily newspaper.',
  },
  {
    domain: 'ndtv.com',
    name: 'NDTV',
    credibilityScore: 84,
    category: 'Broadcast News',
    description: 'Leading Indian broadcast television and online news network.',
  },
  {
    domain: 'snopes.com',
    name: 'Snopes',
    credibilityScore: 94,
    category: 'Fact-Checking',
    description: 'Pioneering independent fact-checking and rumor debunking platform.',
  },
  {
    domain: 'politifact.com',
    name: 'PolitiFact',
    credibilityScore: 92,
    category: 'Fact-Checking',
    description: 'Pulitzer Prize-winning political fact-checking initiative by Poynter Institute.',
  },
  {
    domain: 'factcheck.org',
    name: 'FactCheck.org',
    credibilityScore: 93,
    category: 'Fact-Checking',
    description: 'Non-partisan project of the Annenberg Public Policy Center.',
  },
  {
    domain: 'afp.com',
    name: 'AFP Fact Check',
    credibilityScore: 94,
    category: 'Fact-Checking',
    description: 'Global news agency with certified IFCN fact-checking bureau.',
  },
  {
    domain: 'theguardian.com',
    name: 'The Guardian',
    credibilityScore: 88,
    category: 'International Daily',
    description: 'British independent daily news organization.',
  },
  {
    domain: 'npr.org',
    name: 'NPR',
    credibilityScore: 90,
    category: 'Public Media',
    description: 'US national public radio news service.',
  },
  {
    domain: 'bloomberg.com',
    name: 'Bloomberg News',
    credibilityScore: 91,
    category: 'Financial / General News',
    description: 'International financial and global current affairs news provider.',
  },
  {
    domain: 'nytimes.com',
    name: 'The New York Times',
    credibilityScore: 89,
    category: 'National Daily',
    description: 'Major US daily newspaper of record with international coverage.',
  },
  {
    domain: 'washingtonpost.com',
    name: 'The Washington Post',
    credibilityScore: 89,
    category: 'National Daily',
    description: 'Prominent American daily newspaper with investigative journalism focus.',
  },
];

const seedDatabase = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('<username>') || uri.includes('user:pass')) {
    console.warn('⚠️  MONGODB_URI is not set with valid credentials in server/.env.');
    console.warn('   Please configure your MongoDB Atlas connection before running the seed script.');
    process.exit(1);
  }

  try {
    console.log('Connecting to MongoDB Atlas...');
    await mongoose.connect(uri);
    console.log('Connected to MongoDB.');

    // 1. Seed Admin User
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@fakenewsproject.org').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminSecurePass@2024';
    const adminName = process.env.ADMIN_NAME || 'System Administrator';

    let admin = await User.findOne({ email: adminEmail });
    if (admin) {
      console.log(`ℹ️  Admin user already exists: ${adminEmail} (role: ${admin.role})`);
    } else {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(adminPassword, salt);
      admin = await User.create({
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: 'admin',
      });
      console.log(`✅ Admin account created successfully: ${adminEmail}`);
    }

    // 2. Seed Trusted Sources (Upsert to prevent duplicates)
    console.log(`Seeding ${TRUSTED_SOURCES_DATA.length} trusted sources...`);
    let createdCount = 0;
    let updatedCount = 0;

    for (const item of TRUSTED_SOURCES_DATA) {
      const existing = await TrustedSource.findOne({ domain: item.domain });
      if (existing) {
        await TrustedSource.updateOne({ domain: item.domain }, { $set: item });
        updatedCount++;
      } else {
        await TrustedSource.create(item);
        createdCount++;
      }
    }

    console.log(`✅ Trusted sources processed: ${createdCount} created, ${updatedCount} updated.`);
    console.log('\nSeed script finished successfully.');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error(`❌ Seeding failed: ${error.message}`);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedDatabase();
