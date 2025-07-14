#!/usr/bin/env node

/**
 * Database Setup Script
 * Sets up the database for development and production
 * Applies RLS policies that work with Supabase Auth
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import { existsSync } from 'fs';
import { readdir } from 'fs/promises';
import { join } from 'path';
import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });
dotenv.config();

const execAsync = promisify(exec);
const prisma = new PrismaClient();

async function hasUserIdColumn(tablename) {
  try {
    const columns = await prisma.$queryRawUnsafe(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = '${tablename}' 
      AND column_name = 'userId'
    `);
    return columns.length > 0;
  } catch {
    return false;
  }
}

async function ensureStorageBucket() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !serviceRoleKey) {
    console.log('⚠️  No Supabase credentials found, skipping storage setup');
    return;
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  try {
    console.log('📦 Checking storage bucket...');
    
    const { error } = await supabase.storage.createBucket('uploads', {
      public: false,
      fileSizeLimit: 5242880, // 5MB
      allowedMimeTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/webp']
    });

    if (error && error.message.includes('already exists')) {
      console.log('✅ Storage bucket already exists\n');
    } else if (error) {
      console.error('⚠️  Storage bucket error:', error.message);
    } else {
      console.log('✅ Created storage bucket\n');
    }
  } catch (error) {
    console.error('⚠️  Storage setup error:', error.message);
  }
}

async function hasMigrations() {
  const migrationsPath = join(process.cwd(), 'prisma', 'migrations');
  
  if (!existsSync(migrationsPath)) {
    return false;
  }
  
  try {
    const files = await readdir(migrationsPath);
    // Check if there are any migration folders (excluding migration_lock.toml)
    return files.some(file => file !== 'migration_lock.toml');
  } catch {
    return false;
  }
}

async function setupDatabase() {
  try {
    console.log('🔧 Setting up database...\n');
    
    // Step 0: Ensure storage bucket exists
    await ensureStorageBucket();
    
    // Step 1: Generate Prisma Client
    console.log('📦 Generating Prisma Client...');
    await execAsync('npm run db:generate');
    console.log('✅ Prisma Client generated\n');
    
    // Step 2: Run migrations
    const hasMigs = await hasMigrations();
    
    if (hasMigs) {
      console.log('📋 Running existing migrations...');
      await execAsync('npx prisma migrate deploy');
    } else {
      console.log('🆕 No migrations found. Creating initial migration...');
      await execAsync('npx prisma migrate dev --name initial_migration');
    }
    console.log('✅ Migrations complete\n');
    
    // Step 3: Seed the database
    console.log('🌱 Seeding database...');
    await execAsync('npm run db:seed');
    console.log('✅ Database seeded\n');
    
    // Step 4: Apply permissions
    await applyPermissions();
    
    console.log('✨ Database setup complete!');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    await prisma.$disconnect();
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

async function applyPermissions() {
  try {
    console.log('🔐 Applying secure RLS policies...');

    // Step 1: Grant schema permissions (still needed for basic access)
    await prisma.$executeRaw`
      GRANT USAGE ON SCHEMA public TO anon, authenticated
    `;
    await prisma.$executeRaw`
      GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated
    `;
    await prisma.$executeRaw`
      GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated
    `;
    await prisma.$executeRaw`
      GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated
    `;

    // Step 2: Grant future permissions
    await prisma.$executeRaw`
      ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated
    `;
    await prisma.$executeRaw`
      ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated
    `;
    await prisma.$executeRaw`
      ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated
    `;

    // Step 3: Get all tables (excluding Prisma's internal table)
    const tables = await prisma.$queryRaw`
      SELECT tablename 
      FROM pg_tables 
      WHERE schemaname = 'public' 
      AND tablename != '_prisma_migrations'
    `;

    // Step 4: Apply secure RLS based on table
    for (const { tablename } of tables) {
      // Enable RLS
      await prisma.$executeRawUnsafe(`ALTER TABLE "${tablename}" ENABLE ROW LEVEL SECURITY`);
      
      // Drop ALL existing policies for clean slate
      const dropPolicies = await prisma.$queryRawUnsafe(`
        SELECT policyname FROM pg_policies 
        WHERE tablename = '${tablename}' AND schemaname = 'public'
      `);
      
      for (const { policyname } of dropPolicies) {
        await prisma.$executeRawUnsafe(`DROP POLICY IF EXISTS "${policyname}" ON "${tablename}"`);
      }

      // Apply table-specific secure policies
      if (tablename === 'File') {
        // Users can only access their own files
        await prisma.$executeRawUnsafe(`
          CREATE POLICY "Users can view own files" ON "File"
          FOR SELECT USING (auth.uid()::text = "userId")
        `);
        await prisma.$executeRawUnsafe(`
          CREATE POLICY "Users can insert own files" ON "File"
          FOR INSERT WITH CHECK (auth.uid()::text = "userId")
        `);
        await prisma.$executeRawUnsafe(`
          CREATE POLICY "Users can update own files" ON "File"
          FOR UPDATE USING (auth.uid()::text = "userId")
          WITH CHECK (auth.uid()::text = "userId")
        `);
        await prisma.$executeRawUnsafe(`
          CREATE POLICY "Users can delete own files" ON "File"
          FOR DELETE USING (auth.uid()::text = "userId")
        `);
      } else if (tablename === 'User') {
        // Users can only view their own profile
        await prisma.$executeRawUnsafe(`
          CREATE POLICY "Users can view own profile" ON "User"
          FOR SELECT USING (auth.uid()::text = id)
        `);
        await prisma.$executeRawUnsafe(`
          CREATE POLICY "Users can update own profile" ON "User"
          FOR UPDATE USING (auth.uid()::text = id)
          WITH CHECK (auth.uid()::text = id)
        `);
        // Service role can do everything (admin operations use service role)
        // No additional policies needed for admin access since admin API routes
        // use the service role key which bypasses RLS
      } else if (tablename === 'MagicLink') {
        // No direct access to magic links table (API only)
        console.log(`  - ${tablename}: No direct access (API only)`);
      } else {
        // For any other tables, default to user-owned access
        if (await hasUserIdColumn(tablename)) {
          await prisma.$executeRawUnsafe(`
            CREATE POLICY "Users can view own records" ON "${tablename}"
            FOR SELECT USING (auth.uid()::text = "userId")
          `);
          await prisma.$executeRawUnsafe(`
            CREATE POLICY "Users can insert own records" ON "${tablename}"
            FOR INSERT WITH CHECK (auth.uid()::text = "userId")
          `);
          await prisma.$executeRawUnsafe(`
            CREATE POLICY "Users can update own records" ON "${tablename}"
            FOR UPDATE USING (auth.uid()::text = "userId")
            WITH CHECK (auth.uid()::text = "userId")
          `);
          await prisma.$executeRawUnsafe(`
            CREATE POLICY "Users can delete own records" ON "${tablename}"
            FOR DELETE USING (auth.uid()::text = "userId")
          `);
        }
      }
    }

    // Step 5: Apply storage policies (if storage schema exists)
    try {
      const storageExists = await prisma.$queryRaw`
        SELECT 1 FROM information_schema.schemata WHERE schema_name = 'storage'
      `;
      
      if (storageExists.length > 0) {
        // Drop ALL existing storage policies for clean slate
        const storagePolicies = await prisma.$queryRawUnsafe(`
          SELECT policyname FROM pg_policies 
          WHERE tablename = 'objects' AND schemaname = 'storage'
        `);
        
        for (const { policyname } of storagePolicies) {
          await prisma.$executeRawUnsafe(`DROP POLICY IF EXISTS "${policyname}" ON storage.objects`);
        }

        // Create secure user-specific policies
        await prisma.$executeRawUnsafe(`
          CREATE POLICY "Users can view own uploads"
          ON storage.objects
          FOR SELECT
          USING (
            bucket_id = 'uploads' AND 
            (storage.foldername(name))[1] = auth.uid()::text
          )
        `);
        
        await prisma.$executeRawUnsafe(`
          CREATE POLICY "Users can upload to own folder"
          ON storage.objects
          FOR INSERT
          WITH CHECK (
            bucket_id = 'uploads' AND 
            (storage.foldername(name))[1] = auth.uid()::text
          )
        `);
        
        await prisma.$executeRawUnsafe(`
          CREATE POLICY "Users can update own uploads"
          ON storage.objects
          FOR UPDATE
          USING (
            bucket_id = 'uploads' AND 
            (storage.foldername(name))[1] = auth.uid()::text
          )
          WITH CHECK (
            bucket_id = 'uploads' AND 
            (storage.foldername(name))[1] = auth.uid()::text
          )
        `);
        
        await prisma.$executeRawUnsafe(`
          CREATE POLICY "Users can delete own uploads"
          ON storage.objects
          FOR DELETE
          USING (
            bucket_id = 'uploads' AND 
            (storage.foldername(name))[1] = auth.uid()::text
          )
        `);
        
        console.log('✅ Secure storage policies applied');
      }
    } catch (error) {
      // Storage might not be available, which is OK
    }
    
    console.log('✅ Permissions and RLS policies applied\n');
    
  } catch (error) {
    console.error('⚠️  Warning: Could not apply all permissions:', error.message);
    console.log('   You may need to apply permissions manually in Supabase dashboard.\n');
  }
}

// Run the setup
setupDatabase();