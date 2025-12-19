// @ts-nocheck
import { PrismaClient } from '@prisma/client';

const passwords = ['postgres', '123456', 'admin', 'root', 'password', 'czf123'];
const user = 'postgres';
const db = 'postgres';
const host = 'localhost';
const port = 5432;

async function testConnection() {
  console.log('Starting connection tests...');
  
  for (const pass of passwords) {
    const url = `postgresql://${user}:${pass}@${host}:${port}/${db}?schema=public`;
    console.log(`Trying password: '${pass}' ...`);
    
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: url,
        },
      },
    });

    try {
      await prisma.$connect();
      console.log(`✅ SUCCESS! Valid password found: '${pass}'`);
      console.log(`Full Connection String: ${url}`);
      await prisma.$disconnect();
      return; // Exit after finding correct password
    } catch (e) {
      console.log(`❌ Failed with password: '${pass}'`);
      // console.error(e.message);
      await prisma.$disconnect();
    }
  }
  
  console.log('❌ All passwords failed.');
}

testConnection();
