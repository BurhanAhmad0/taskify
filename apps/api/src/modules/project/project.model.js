// =============================
// Project Model
// =============================
import { model, Schema } from "mongoose";

const ProjectSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
      minlength: [2, "Project name must be at least 2 characters"],
      maxlength: [100, "Project name cannot exceed 100 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, "Project description cannot exceed 500 characters"],
    },

    tasks: [
      {
        type: Schema.Types.ObjectId,
        ref: "TaskModel",
      },
    ],

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "UserModel",
      required: [true, "Project creator is required"],
    },
  },
  {
    timestamps: true,
  },
);

ProjectSchema.index({ createdBy: 1 }, { name: "project_created_by_idx" });

const ProjectModel = model("ProjectModel", ProjectSchema);
export default ProjectModel;
// Defines the MongoDB project document schema.
