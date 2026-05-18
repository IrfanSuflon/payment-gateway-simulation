import bcrypt from 'bcryptjs';
import prisma from '../config/prisma';
import { generateUniqueSisId } from '../utils/generateSisId';

async function seed() {
  console.log('🌱 Seeding users...');

  const users = [
    { name: 'Admin User', email: 'admin@example.com', role: 'ADMIN' },
    { name: 'Standard User', email: 'user@example.com', role: 'USER' }
  ];

  for (const u of users) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (existing) {
      console.log(`⏩ User ${u.email} already exists, skipping.`);
      continue;
    }

    const hashedPassword = await bcrypt.hash('password123', 10);
    const sisid = await generateUniqueSisId('user');

    const created = await prisma.user.create({
      data: {
        name: u.name,
        email: u.email,
        password: hashedPassword,
        sisid,
        role: u.role as any
      }
    });

    console.log(`✅ Created ${u.role}: ${created.email} (sisid: ${created.sisid})`);
  }

  console.log('✨ Seeding complete.');
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
