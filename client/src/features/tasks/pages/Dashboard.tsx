import React, { useState, useEffect, useCallback } from "react";
import { Task, CreateTaskPayload, TaskStatus } from "../task.types";
import { taskService } from "../services/taskService";
import { TaskList } from "../components/TaskList";
import { TaskForm } from "../components/TaskForm";
import { Button, Select, Modal } from "@/shared/components";
import { useAuth } from "@/shared/hooks/useAuth";
import { Plus, LogOut, Filter, CheckCircle2 } from "lucide-react";
import { TASK_STATUS_OPTIONS } from "@/shared/constants";

// Dashboard page for task management
export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Fetch tasks on mount
  const fetchTasks = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await taskService.getTasks();
      setTasks(data);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
      setError("Failed to load tasks. Please try again.");
      // Use mock data for demo when API fails
      setTasks(getMockTasks());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Handle task creation
  const handleCreateTask = async (values: CreateTaskPayload) => {
    try {
      const newTask = await taskService.createTask(values);
      setTasks((prev) => [newTask, ...prev]);
    } catch (err) {
      console.error("Failed to create task:", err);
      // Create mock task for demo
      const mockTask: Task = {
        id: crypto.randomUUID(),
        ...values,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [mockTask, ...prev]);
    }
  };

  // Handle task update
  const handleUpdateTask = async (values: CreateTaskPayload) => {
    if (!editingTask) return;

    try {
      const updatedTask = await taskService.updateTask({
        id: editingTask.id,
        ...values,
      });
      setTasks((prev) =>
        prev.map((task) => (task.id === editingTask.id ? updatedTask : task))
      );
    } catch (err) {
      console.error("Failed to update task:", err);
      // Update mock task for demo
      setTasks((prev) =>
        prev.map((task) =>
          task.id === editingTask.id
            ? { ...task, ...values, updatedAt: new Date().toISOString() }
            : task
        )
      );
    }
    setEditingTask(null);
  };

  // Handle task deletion
  const handleDeleteTask = async () => {
    if (!deleteTaskId) return;

    try {
      await taskService.deleteTask(deleteTaskId);
      setTasks((prev) => prev.filter((task) => task.id !== deleteTaskId));
    } catch (err) {
      console.error("Failed to delete task:", err);
      // Delete mock task for demo
      setTasks((prev) => prev.filter((task) => task.id !== deleteTaskId));
    }
    setDeleteTaskId(null);
  };

  // Open edit modal
  const handleEditClick = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  // Close form modal
  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  // Filter tasks by status
  const filteredTasks =
    filterStatus === "all"
      ? tasks
      : tasks.filter((task) => task.status === filterStatus);

  // Task stats
  const stats = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === "pending").length,
    inProgress: tasks.filter((t) => t.status === "in-progress").length,
    done: tasks.filter((t) => t.status === "done").length,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-semibold text-foreground">TaskFlow</h1>
                <p className="text-xs text-muted-foreground">
                  Welcome, {user?.name || "User"}
                </p>
              </div>
            </div>

            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline ml-2">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Tasks" value={stats.total} />
          <StatCard
            label="Pending"
            value={stats.pending}
            className="status-pending"
          />
          <StatCard
            label="In Progress"
            value={stats.inProgress}
            className="status-progress"
          />
          <StatCard label="Completed" value={stats.done} className="status-done" />
        </div>

        {/* Actions bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select
              options={[
                { value: "all", label: "All Tasks" },
                ...TASK_STATUS_OPTIONS.map((opt) => ({
                  value: opt.value,
                  label: opt.label,
                })),
              ]}
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-40"
            />
          </div>

          <Button onClick={() => setIsFormOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
            Add Task
          </Button>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-destructive/10 text-destructive text-sm">
            {error}
          </div>
        )}

        {/* Task list */}
        <TaskList
          tasks={filteredTasks}
          onEdit={handleEditClick}
          onDelete={setDeleteTaskId}
          isLoading={isLoading}
        />

        {/* Task form modal */}
        <TaskForm
          isOpen={isFormOpen}
          onClose={handleCloseForm}
          onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
          task={editingTask}
        />

        {/* Delete confirmation modal */}
        <Modal
          isOpen={!!deleteTaskId}
          onClose={() => setDeleteTaskId(null)}
          title="Delete Task"
          description="Are you sure you want to delete this task? This action cannot be undone."
        >
          <div className="flex gap-3 mt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setDeleteTaskId(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1"
              onClick={handleDeleteTask}
            >
              Delete
            </Button>
          </div>
        </Modal>
      </main>
    </div>
  );
};

// Stat card sub-component
interface StatCardProps {
  label: string;
  value: number;
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, className }) => (
  <div className={`card-elevated p-4 ${className || ""}`}>
    <p className="text-2xl font-bold text-foreground">{value}</p>
    <p className="text-xs text-muted-foreground">{label}</p>
  </div>
);

// Mock data for demo purposes when API is not available
const getMockTasks = (): Task[] => [
  {
    id: "1",
    title: "Design new landing page",
    description: "Create wireframes and mockups for the new marketing landing page",
    status: "in-progress",
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "Review pull requests",
    description: "Review and merge pending PRs from the team",
    status: "pending",
    dueDate: new Date(Date.now() + 86400000).toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    title: "Update documentation",
    description: "Update API docs with new endpoints",
    status: "done",
    dueDate: new Date().toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

export default Dashboard;
