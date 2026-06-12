// Setup script to create initial admin user
// Run this once to create an admin user for testing

const mongoose = require("mongoose");
const User = require("./models/User");

require("dotenv").config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/lost_found_portal");

    const adminExists = await User.findOne({ role: "admin" });
    if (adminExists) {
      console.log("Admin user already exists");
      return;
    }

    const admin = new User({
      username: "admin",
      email: "admin@university.edu",
      password: "admin123",
      role: "admin",
      department: "ADMIN",
    });

    await admin.save();
    console.log("Admin user created successfully!");
    console.log("Email: admin@university.edu");
    console.log("Password: admin123");

  } catch (error) {
    console.error("Error creating admin:", error);
  } finally {
    await mongoose.connection.close();
  }
};

createAdmin();