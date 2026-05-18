import prisma from '../config/prisma';

/**
 * Generates a random 16-digit numeric string.
 */
function generateSisId(): string {
  let sisid = "";
  for (let i = 0; i < 16; i++) {
    sisid += Math.floor(Math.random() * 10);
  }
  return sisid;
}

/**
 * Generates a unique 16-digit numeric string for a given Prisma model.
 */
export async function generateUniqueSisId(modelName: 'user' | 'transaction'): Promise<string> {
  let sisid = "";
  let isUnique = false;

  while (!isUnique) {
    sisid = generateSisId();
    // Use dynamic property access on prisma
    const existing = await (prisma as any)[modelName].findUnique({
      where: { sisid }
    });
    
    if (!existing) {
      isUnique = true;
    }
  }

  return sisid;
}
