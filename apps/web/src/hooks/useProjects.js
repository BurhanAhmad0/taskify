// =============================
// Use Projects
// =============================
import { useEffect, useState } from "react";
import {
  fetchProjects,
  deleteProject as deleteProjectRequest,
  updateProjectRequest,
  addTaskInsideProjectRequest,
  removeTaskFromProjectRequest,
} from "../services/projectService.js";

// Loads projects and exposes project mutations.
export const useProjects = (projectId) => {
  const [projects, setProjects] = useState([]);
  const [singleProject, setSingleProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);

  useEffect(() => {
    const getAllProjects = async () => {
      try {
        const response = await fetchProjects();
        const fetchedProjects = response.data.data.projects;
        setProjects(fetchedProjects);
        setHasLoadError(false);

        if (projectId) {
          setSingleProject(
            fetchedProjects.find(
              (project) => project._id?.toString() === projectId.toString(),
            ) ?? null,
          );
        }
      } catch (error) {
        console.error("Error fetching projects!", error);
        setProjects([]);
        setSingleProject(null);
        setHasLoadError(true);
      } finally {
        setIsLoading(false);
      }
    };

    getAllProjects();
  }, [projectId]);

  const deleteProject = async (id) => {
    try {
      await deleteProjectRequest(id);
      setProjects((currentProjects) =>
        currentProjects.filter(
          (project) => project._id?.toString() !== id.toString(),
        ),
      );
      setSingleProject(null);
      return true;
    } catch (error) {
      console.error("Error deleting project!", error);
      throw error;
    }
  };

  const addProject = (project) => {
    setProjects((currentProjects) => [project, ...currentProjects]);
  };

  const updateProject = async (id, data) => {
    const projectId = id.toString();
    const previousProject = projects.find(
      (project) => project._id?.toString() === projectId,
    );
    if (!previousProject) {
      throw new Error("Project is not available to update.");
    }

    const applyChanges = (project, changes) =>
      project._id?.toString() === projectId ? { ...project, ...changes } : project;
    const optimisticProject = {
      name: data.name,
      description: data.description,
    };

    setProjects((currentProjects) =>
      currentProjects.map((project) => applyChanges(project, optimisticProject)),
    );
    setSingleProject((currentProject) =>
      currentProject
        ? applyChanges(currentProject, optimisticProject)
        : currentProject,
    );

    try {
      const response = await updateProjectRequest(id, data);
      const updatedProject = response.data.data.project ?? response.data.data;
      setProjects((currentProjects) =>
        currentProjects.map((project) =>
          project._id?.toString() === projectId
            ? { ...project, ...updatedProject }
            : project,
        ),
      );
      setSingleProject((currentProject) =>
        currentProject?._id?.toString() === projectId
          ? { ...currentProject, ...updatedProject }
          : currentProject,
      );
      return updatedProject;
    } catch (error) {
      const previousFields = {
        name: previousProject.name,
        description: previousProject.description,
      };
      setProjects((currentProjects) =>
        currentProjects.map((project) => applyChanges(project, previousFields)),
      );
      setSingleProject((currentProject) =>
        currentProject
          ? applyChanges(currentProject, previousFields)
          : currentProject,
      );
      throw error;
    }
  };

  const moveTaskIn = async (projectId, taskId) => {
    const projectKey = projectId.toString();
    const taskKey = taskId.toString();
    const alreadyInProject = (projects
      .find((project) => project._id?.toString() === projectKey)
      ?.tasks ?? []
    ).some(
      (task) =>
        (typeof task === "object" ? task._id : task)?.toString() === taskKey,
    );
    const addTaskToProject = (project) => {
      if (project._id?.toString() !== projectKey) return project;
      const currentTaskIds = (project.tasks ?? []).map((task) =>
        (typeof task === "object" ? task._id : task)?.toString(),
      );
      if (currentTaskIds.includes(taskKey)) return project;
      return { ...project, tasks: [...(project.tasks ?? []), taskId] };
    };

    setProjects((currentProjects) => currentProjects.map(addTaskToProject));
    setSingleProject((currentProject) => {
      return currentProject ? addTaskToProject(currentProject) : currentProject;
    });

    try {
      await addTaskInsideProjectRequest(projectId, taskId);
    } catch (error) {
      if (!alreadyInProject) {
        const removeTaskFromProject = (project) =>
          project._id?.toString() === projectKey
            ? {
                ...project,
                tasks: (project.tasks ?? []).filter(
                  (task) =>
                    (typeof task === "object" ? task._id : task)?.toString() !==
                    taskKey,
                ),
              }
            : project;
        setProjects((currentProjects) =>
          currentProjects.map(removeTaskFromProject),
        );
        setSingleProject((currentProject) =>
          currentProject ? removeTaskFromProject(currentProject) : currentProject,
        );
      }
      throw error;
    }
  };

  const moveTaskOut = async (projectId, taskId) => {
    const projectKey = projectId.toString();
    const taskKey = taskId.toString();
    const wasInProject = (projects
      .find((project) => project._id?.toString() === projectKey)
      ?.tasks ?? []
    ).some(
      (task) =>
        (typeof task === "object" ? task._id : task)?.toString() === taskKey,
    );
    const removeTaskFromProject = (project) => {
      if (project._id?.toString() !== projectKey) return project;
      return {
        ...project,
        tasks: (project.tasks ?? []).filter(
          (task) =>
            (typeof task === "object" ? task._id : task)?.toString() !==
            taskKey,
        ),
      };
    };

    setProjects((currentProjects) =>
      currentProjects.map(removeTaskFromProject),
    );
    setSingleProject((currentProject) => {
      return currentProject
        ? removeTaskFromProject(currentProject)
        : currentProject;
    });

    try {
      await removeTaskFromProjectRequest(projectId, taskId);
    } catch (error) {
      if (wasInProject) {
        const addTaskToProject = (project) => {
          if (project._id?.toString() !== projectKey) return project;
          const currentTaskIds = (project.tasks ?? []).map((task) =>
            (typeof task === "object" ? task._id : task)?.toString(),
          );
          return currentTaskIds.includes(taskKey)
            ? project
            : { ...project, tasks: [...(project.tasks ?? []), taskId] };
        };
        setProjects((currentProjects) =>
          currentProjects.map(addTaskToProject),
        );
        setSingleProject((currentProject) =>
          currentProject ? addTaskToProject(currentProject) : currentProject,
        );
      }
      throw error;
    }
  };

  return {
    projects,
    singleProject,
    isLoading,
    hasLoadError,
    deleteProject,
    addProject,
    updateProject,
    moveTaskIn,
    moveTaskOut,
  };
};
// Loads and manages the authenticated user's projects.
