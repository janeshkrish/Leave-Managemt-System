const mongoose = require('mongoose');
const User = require('./models/User');
const LeaveBalance = require('./models/LeaveBalance');
require('dotenv').config();

const demoUsers = [
  {
    name: 'Demo Employee',
    email: 'employee@demo.com',
    password: 'demo123',
    department: 'IT',
    position: 'Software Developer',
    role: 'employee'
  },
  {
    name: 'Demo Manager', 
    email: 'manager@demo.com',
    password: 'demo123',
    department: 'Management',
    position: 'Team Lead',
    role: 'manager'
  },
  {
    name: 'Demo Admin',
    email: 'admin@demo.com',
    password: 'demo123',
    department: 'Administration',
    position: 'System Administrator',
    role: 'admin'
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/leave-management', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to MongoDB');

    // Clear existing demo users
    await User.deleteMany({ 
      email: { $in: ['employee@demo.com', 'manager@demo.com', 'admin@demo.com'] } 
    });

    // Create demo users
    for (const userData of demoUsers) {
      const user = new User(userData);
      await user.save();
      
      // Create leave balance for each user
      const leaveBalance = new LeaveBalance({
        user: user._id,
        casualLeave: 12,
        medicalLeave: 15, 
        annualLeave: 21
      });
      await leaveBalance.save();
      
      console.log(`Created user: ${user.email}`);
    }

    console.log('Demo data seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedDatabase();