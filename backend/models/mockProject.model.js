import mongoose from "mongoose";

const mockProjectSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    projectName: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Isme resources aur unka dummy data array save rahega
    // Example: { products: [{ id: "1", name: "Shoes", price: 1999 }], users: [...] }
    resources: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// TTL Index: 24 ghante (86400 seconds) baad purane mock projects MongoDB khud delete kar dega
mockProjectSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });

const MockProject = mongoose.model("MockProject", mockProjectSchema);
export default MockProject;