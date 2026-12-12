import mongoose from "mongoose";

export const enquiryTypes = [
  "Residential Plots",
  "NA Plots",
  "Commercial",
  "Industrial",
  "Agricultural Land",
  "Land Development",
  "Other"
];

const enquirySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  phone: {
    type: String,
    required: true,
    trim: true,
    match: /^\+?[0-9\s()-]{7,20}$/
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    maxlength: 254,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  type: {
    type: String,
    required: true,
    enum: enquiryTypes
  },
  message: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ""
  }
}, {
  timestamps: true,
  versionKey: false
});

export default mongoose.model("Enquiry", enquirySchema);
