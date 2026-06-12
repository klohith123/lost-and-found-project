const mongoose = require("mongoose");

const categoryList = [
  "Electronics",
  "Books",
  "ID Card",
  "Accessories",
  "Bags",
  "Clothing",
  "Documents",
  "Keys",
  "Others",
];

const departmentList = [
  "CSE",
  "ECE",
  "EEE",
  "MECH",
  "CIVIL",
  "IT",
  "MBA",
  "MCA",
  "ADMIN",
  "General",
];

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 1000,
    },
    category: {
      type: String,
      enum: categoryList,
      default: "Others",
    },
    status: {
      type: String,
      enum: ["lost", "found", "claimed"],
      required: true,
    },
    department: {
      type: String,
      enum: departmentList,
      default: "General",
    },
    location: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },
    eventDate: {
      type: Date,
      default: null,
    },
    imageUrl: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1574271143515-5cddf8e8f2f0?auto=format&fit=crop&w=900&q=70",
    },
    contactInfo: {
      type: String,
      required: true,
      trim: true,
      minlength: 4,
      maxlength: 200,
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

itemSchema.index({ title: "text", description: "text", location: "text" });

const Item = mongoose.model("Item", itemSchema);

module.exports = {
  Item,
  categoryList,
  departmentList,
};
