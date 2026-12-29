// =============================
// Use Create Project
// =============================
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { createProjectRequest } from "../services/projectService.js";

const emptyProject = {
  name: "",
  description: "",
};

// Manages project form state and project creation.
export const useCreateProject = ({ onCreated }) => {
  const navigate = useNavigate();
  const [project, setProject] = useState(emptyProject);
  const [isCreating, setIsCreating] = useState(false);

  const handleInput = (event) => {
    const { name, value } = event.target;
    setProject((currentProject) => ({
      ...currentProject,
      [name]: value,
    }));
  };

  const createProject = async () => {
    if (isCreating) return;

    const name = project.name.trim();
    const description = project.description.trim();
    if (name.length < 2 || name.length > 100) {
      toast.error("Project name must be between 2 and 100 characters.");
      return;
    }
    if (description.length > 500) {
      toast.error("Project description cannot exceed 500 characters.");
      return;
    }

    setIsCreating(true);
    try {
      const response = await createProjectRequest({
        name,
        description,
      });
      const createdProject = response.data.data;

      onCreated(createdProject);
      setProject(emptyProject);
      toast.success("Project created successfully!");
      navigate(`/projects/${createdProject._id}`);
    } catch (error) {
      console.error(
        "Failed creating project!",
        error.response?.data ?? error,
      );
      toast.error("Project creation failed!");
    } finally {
      setIsCreating(false);
    }
  };

  const resetProject = () => setProject(emptyProject);

  return {
    project,
    isCreating,
    handleInput,
    createProject,
    resetProject,
  };
};
// Encapsulates project creation form state and requests.
