import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: function () {
        return !this.googleId;
      },
      select: false,
    },
    googleId: {
      type: String,
      default: null,
    },
    refreshToken: {
      type: String,
      default: null,
      select: false,
    },
    // AI Quota control ke liye (taaki koi spam karke Gemini API limit exhaust na kare)
    aiGenerationsToday: {
      type: Number,
      default: 0,
    },
    lastGenerationDate: {
      type: Date,
      default: null,
    },
    storageUsedBytes: {
      type: Number,
      default: 0,
    },
    storageLimitBytes: {
      type: Number,
      default: 20 * 1024 * 1024, // 50 MB Free Tier Limit
    },
  },
  {
    timestamps: true,
  },
);

// Note: Event ka naam hamesha "save" hota hai, field ka naam nahi
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Controller ko clean rakhne ke liye password compare method yahin bana diya
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;