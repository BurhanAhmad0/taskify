// =============================
// Use Task Card
// =============================
import { useState } from "react";

// Manages task-card completion and deletion behavior.
export const useTaskCard = (taskId, handleTaskCompletionStatus) => {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleCompletionChange = async () => {
    if (isUpdating) {
      return;
    }

    setIsUpdating(true);
    try {
      await handleTaskCompletionStatus(taskId);
    } finally {
      setIsUpdating(false);
    }
  };

  return { isUpdating, handleCompletionChange };
};
// Encapsulates task-card completion and deletion actions.
