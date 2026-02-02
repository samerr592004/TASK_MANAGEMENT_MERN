import React from "react";
import { cn } from "@/lib/utils";
import { TaskStatus } from "@/features/tasks/task.types";

// Status badge component for task status display
interface StatusBadgeProps {
  status: TaskStatus;
  className?: string;
}

const statusConfig: Record<TaskStatus, { label: string; className: string }> = {
  pending: {
    label: "Pending",
    className: "status-pending",
  },
  "in-progress": {
    label: "In Progress",
    className: "status-progress",
  },
  done: {
    label: "Done",
    className: "status-done",
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  className,
}) => {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
};
