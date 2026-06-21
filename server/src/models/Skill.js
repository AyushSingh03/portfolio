import mongoose from "mongoose";

const skillSchema = new mongoose.Schema(
  {
    group: { type: String, required: true }, // e.g. "SQL & Databases"
    items: { type: String, default: "" },    // comma-separated skills
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Skill", skillSchema);
