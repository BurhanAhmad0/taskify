// =============================
// Task Route
// =============================
import { Router } from "express";
import {
  createTask,
  deleteTask,
  getAllTasks,
  getTaskById,
  updateCompletionStatus,
  updateTask,
  createTaskInProject,
  deleteTaskInProject,
} from "./task.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(authMiddleware); // Apply authMiddleware to all routes in this router

router.get("/", getAllTasks);
router.get("/:id", getTaskById);
router.post("/", createTask);
router.delete("/:id", deleteTask);
router.put("/:id", updateCompletionStatus);
router.patch("/:id", updateTask);

router.post("/project/:id", createTaskInProject);
router.delete("/project/:projectId/tasks/:taskId", deleteTaskInProject);

export default router;
// Registers task HTTP routes.
