import { createUser, createAdmin } from '../firebase';

// Seed initial users and admin data
export const seedDatabase = async () => {
  try {
    // Create demo artist user
    await createUser({
      email: 'artist@demo.com',
      name: 'Rahul Sharma',
      role: 'artist',
      phone: '9579681207',
      profileCompleted: true,
      pan: 'ABCDE1234F',
      aadhar: '123456789012',
      accountHolderName: 'Pranav Shinde',
      bankName: 'Bank of India',
      bankAccount: '943024205832408',
      ifsc: 'SBIN0003243'
    });

    // Create demo admin
    await createAdmin({
      email: 'admin@demo.com',
      name: 'Admin User',
      role: 'admin',
      phone: '1234567890'
    });

    console.log('✅ Database seeded successfully!');
    console.log('Users node created with artist data');
    console.log('Admin node created with admin data');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  }
};

// Call this function to seed the database
// seedDatabase();
