// =============================
// Project Route
// =============================
import { Router } from "express";
import {
  createProject,
  getAllProjects,
  deleteProject,
  updateProject,
  addTaskInsideProject,
  removeTaskFromProject,
} from "./project.controller.js";
import { authMiddleware } from "../../middlewares/auth.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/", getAllProjects);
router.post("/", createProject);
router.delete("/:id", deleteProject);
router.patch("/:id", updateProject);
router.patch("/add/:id", addTaskInsideProject);
router.patch("/remove/:id", removeTaskFromProject);

export default router;
// Registers project HTTP routes.
