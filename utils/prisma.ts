import { PrismaClient } from '../generated/client';

let prisma: PrismaClient;

try {
    const databaseUrl = process.env.DATABASE_URL;
    console.log(`🔌 Initializing PrismaClient with URL: ${databaseUrl ? databaseUrl.replace(/:[^:]+@/, ':****@') : 'undefined'}`);
    
    prisma = new PrismaClient({
        log: ['query', 'info', 'warn', 'error'],
        datasources: databaseUrl ? {
            db: {
                url: databaseUrl,
            },
        } : undefined,
    });
} catch (error) {
    console.error('🔥 Failed to initialize PrismaClient:', error);
    throw error;
}

export default prisma;
