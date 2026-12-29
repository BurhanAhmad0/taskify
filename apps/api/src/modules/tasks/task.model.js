// =============================
// Task Model
// =============================
import { model, Schema } from "mongoose";

const TaskSchema = new Schema(
  {
    taskTitle: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      minlength: [3, "Task title must be at least 3 characters"],
      maxlength: [100, "Task title cannot exceed 100 characters"],
    },

    taskContent: {
      type: String,
      required: [true, "Task content is required"],
      trim: true,
      minlength: [5, "Task content must be at least 5 characters"],
      maxlength: [2000, "Task content cannot exceed 2000 characters"],
    },

    isCompleted: {
      type: Boolean,
      default: false,
      required: true,
    },

    taskDeadline: {
      type: Date,
      default: Date.now,
    },

    taskPriority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },

    author: {
      type: String,
      required: [true, "Author is required"],
      trim: true,
      maxlength: [100, "Author cannot exceed 100 characters"],
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "UserModel",
      required: [true, "Task creator is required"],
    },
  },
  {
    timestamps: true,
  },
);

TaskSchema.index({ createdBy: 1 }, { name: "task_created_by_idx" });

const TaskModel = model("TaskModel", TaskSchema);
export default TaskModel;
// Defines the MongoDB task document schema.
