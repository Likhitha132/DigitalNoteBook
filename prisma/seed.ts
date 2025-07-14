import { PrismaClient } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';

const prisma = new PrismaClient();

// Create Supabase admin client for seeding
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function main() {
  console.log('🌱 Seeding database...');
  
  // Define admin users to seed
  const adminUsers = [
    {
      email: process.env.ADMIN_EMAIL || 'admin@example.com',
      name: 'Admin'
    },
    {
      email: 'jay@withgenerationai.com',
      name: 'Jay Shin'
    },
    {
      email: 'matt@withgenerationai.com',
      name: 'Matt Thomas'
    }
  ];
  
  // Create each admin user
  for (const adminData of adminUsers) {
    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminData.email }
    });
    
    if (!existingAdmin) {
      // Create admin in our database
      const admin = await prisma.user.create({
        data: {
          email: adminData.email,
          name: adminData.name,
          role: 'admin',
        }
      });
      
      // Also create in Supabase Auth
      const { error: supabaseError } = await supabase.auth.admin.createUser({
        email: adminData.email,
        email_confirm: true, // Auto-confirm for seed user
        user_metadata: {
          id: admin.id,
          name: adminData.name,
          role: 'admin'
        }
      });
      
      if (supabaseError && !supabaseError.message.includes('already registered')) {
        console.error(`⚠️  Failed to create Supabase auth user for ${adminData.email}:`, supabaseError.message);
      } else {
        console.log(`✅ Created admin user: ${admin.email}`);
      }
    } else {
      console.log(`ℹ️  Admin user already exists: ${adminData.email}`);
      
      // Ensure Supabase auth user exists too
      const { data: { users } } = await supabase.auth.admin.listUsers();
      const supabaseUser = users.find(u => u.email === adminData.email);
      
      if (!supabaseUser) {
        const { error } = await supabase.auth.admin.createUser({
          email: adminData.email,
          email_confirm: true,
          user_metadata: {
            id: existingAdmin.id,
            name: existingAdmin.name,
            role: existingAdmin.role
          }
        });
        
        if (error) {
          console.error(`⚠️  Failed to sync Supabase auth user for ${adminData.email}:`, error.message);
        } else {
          console.log(`✅ Synced admin user to Supabase Auth: ${adminData.email}`);
        }
      }
    }
  }
  
  console.log('✅ Seeding complete!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });