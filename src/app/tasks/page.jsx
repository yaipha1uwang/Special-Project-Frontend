import { useState, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, X, Calendar, Flag, RotateCcw, Trash2, Edit } from "lucide-react";

export default function TasksPage() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [draggedTask, setDraggedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);

  // Fetch tasks
  const { data: tasksData, isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const response = await fetch("/api/tasks");
      if (!response.ok) throw new Error("Failed to fetch tasks");
      return response.json();
    },
  });

  // Fetch subjects for the form
  const { data: subjectsData } = useQuery({
    queryKey: ["subjects"],
    queryFn: async () => {
      const response = await fetch("/api/subjects");
      if (!response.ok) throw new Error("Failed to fetch subjects");
      return response.json();
    },
  });

  const tasks = tasksData?.tasks || [];
  const subjects = subjectsData?.subjects || [];

  // Group tasks by status
  const groupedTasks = {
    todo: tasks.filter((t) => t.status === "todo"),
    in_progress: tasks.filter((t) => t.status === "in_progress"),
    completed: tasks.filter((t) => t.status === "completed"),
  };

  // Update task mutation with optimistic updates
  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, updates }) => {
      const response = await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      });
      if (!response.ok) throw new Error("Failed to update task");
      return response.json();
    },
    onMutate: async ({ id, updates }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["tasks"] });

      // Snapshot previous value
      const previousTasks = queryClient.getQueryData(["tasks"]);

      // Optimistically update
      queryClient.setQueryData(["tasks"], (old) => {
        if (!old?.tasks) return old;
        return {
          ...old,
          tasks: old.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task,
          ),
        };
      });

      // Track analytics if completing task
      if (updates.status === "completed") {
        fetch("/api/analytics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event_type: "task_completed",
            event_data: { task_id: id },
          }),
        }).catch(console.error);
      }

      return { previousTasks };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      queryClient.setQueryData(["tasks"], context.previousTasks);
      console.error("Failed to update task:", err);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });

  // Delete task mutation
  const deleteTaskMutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`/api/tasks?id=${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete task");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  // Drag handlers
  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e, newStatus) => {
    e.preventDefault();
    if (draggedTask && draggedTask.status !== newStatus) {
      updateTaskMutation.mutate({
        id: draggedTask.id,
        updates: { status: newStatus },
      });
    }
    setDraggedTask(null);
  };

  const handleDeleteTask = (id) => {
    if (confirm("Are you sure you want to delete this task?")) {
      deleteTaskMutation.mutate(id);
    }
  };

  const columns = [
    {
      id: "todo",
      title: "Pending",
      color: "#8B70F6",
      tasks: groupedTasks.todo,
    },
    {
      id: "in_progress",
      title: "In Progress",
      color: "#FFA07A",
      tasks: groupedTasks.in_progress,
    },
    {
      id: "completed",
      title: "Completed",
      color: "#4ECDC4",
      tasks: groupedTasks.completed,
    },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-libre-caslon">
              Tasks
            </h1>
            <p className="text-[#6F6E6B] dark:text-[#B0B0B0]">
              {tasks.length} total tasks
            </p>
          </div>
          <button
            onClick={() => setIsCreating(true)}
            className="px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors flex items-center gap-2"
          >
            <Plus size={20} />
            New Task
          </button>
        </div>

        {/* Kanban Board */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div
              className="w-16 h-16 border-4 border-[#8B70F6] border-t-transparent rounded-full"
              style={{ animation: "spin 1s linear infinite" }}
            ></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-8 overflow-x-auto">
            {columns.map((column) => (
              <div
                key={column.id}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column.id)}
                className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] min-w-[300px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: column.color }}
                    />
                    <h2 className="text-xl font-bold text-[#0D0D0D] dark:text-white">
                      {column.title}
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#F5F4F0] dark:bg-[#262626] text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0]">
                    {column.tasks.length}
                  </span>
                </div>

                {/* Tasks */}
                <div className="space-y-3 min-h-[400px]">
                  {column.tasks.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-[#6F6E6B] dark:text-[#B0B0B0] text-sm">
                        No tasks yet
                      </p>
                    </div>
                  ) : (
                    column.tasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onDragStart={handleDragStart}
                        onEdit={setEditingTask}
                        onDelete={handleDeleteTask}
                      />
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create/Edit Task Modal */}
        {(isCreating || editingTask) && (
          <TaskModal
            task={editingTask}
            subjects={subjects}
            onClose={() => {
              setIsCreating(false);
              setEditingTask(null);
            }}
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: ["tasks"] });
              setIsCreating(false);
              setEditingTask(null);
            }}
          />
        )}
      </div>

      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </DashboardLayout>
  );
}

function TaskCard({ task, onDragStart, onEdit, onDelete }) {
  const priorityColors = {
    low: "#4ECDC4",
    medium: "#FFA07A",
    high: "#FF6B6B",
  };

  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  const isOverdue =
    task.due_date &&
    new Date(task.due_date) < new Date() &&
    task.status !== "completed";

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      className="bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl p-4 cursor-move hover:bg-[#ECEAE7] dark:hover:bg-[#333333] transition-all group"
    >
      {/* Task Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-[#0D0D0D] dark:text-white mb-1 truncate">
            {task.title}
          </h3>
          {task.description && (
            <p className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0] line-clamp-2">
              {task.description}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg hover:bg-[#E0E0E0] dark:hover:bg-[#404040] transition-colors"
          >
            <Edit size={14} className="text-[#6F6E6B] dark:text-[#B0B0B0]" />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <Trash2 size={14} className="text-red-600 dark:text-red-400" />
          </button>
        </div>
      </div>

      {/* Task Metadata */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Subject Tag */}
        {task.subject_name && (
          <span
            className="px-2 py-1 rounded-lg text-xs font-medium text-white"
            style={{ backgroundColor: task.subject_color || "#8B70F6" }}
          >
            {task.subject_name}
          </span>
        )}

        {/* Priority */}
        <span
          className="px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1"
          style={{
            backgroundColor: priorityColors[task.priority] + "20",
            color: priorityColors[task.priority],
          }}
        >
          <Flag size={12} />
          {task.priority}
        </span>

        {/* Revision Badge */}
        {task.is_revision && (
          <span className="px-2 py-1 rounded-lg text-xs font-medium bg-[#8B70F6]/20 text-[#8B70F6] flex items-center gap-1">
            <RotateCcw size={12} />
            Rev {task.revision_number}
          </span>
        )}

        {/* Due Date */}
        {task.due_date && (
          <span
            className={`px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 ${
              isOverdue
                ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                : "bg-[#E0E0E0] dark:bg-[#404040] text-[#6F6E6B] dark:text-[#B0B0B0]"
            }`}
          >
            <Calendar size={12} />
            {formatDate(task.due_date)}
          </span>
        )}
      </div>
    </div>
  );
}

function TaskModal({ task, subjects, onClose, onSuccess }) {
  const isEditing = !!task;
  const [formData, setFormData] = useState({
    title: task?.title || "",
    description: task?.description || "",
    subject_id: task?.subject_id || "",
    due_date: task?.due_date || "",
    priority: task?.priority || "medium",
    status: task?.status || "todo",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const url = isEditing ? "/api/tasks" : "/api/tasks";
      const method = isEditing ? "PUT" : "POST";
      const body = isEditing ? { id: task.id, ...formData } : formData;

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) throw new Error("Failed to save task");

      onSuccess();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-[#0D0D0D] dark:text-white">
            {isEditing ? "Edit Task" : "New Task"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-colors"
          >
            <X size={24} className="text-[#6F6E6B] dark:text-[#B0B0B0]" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
              Task Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="e.g., Study Chapter 5 - Calculus"
              className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Add task details..."
              rows="3"
              className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
                Subject
              </label>
              <select
                value={formData.subject_id}
                onChange={(e) =>
                  setFormData({ ...formData, subject_id: e.target.value })
                }
                className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
              >
                <option value="">No subject</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
                Due Date
              </label>
              <input
                type="date"
                value={formData.due_date}
                onChange={(e) =>
                  setFormData({ ...formData, due_date: e.target.value })
                }
                className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) =>
                  setFormData({ ...formData, priority: e.target.value })
                }
                className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
              >
                <option value="todo">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white font-medium hover:bg-[#ECEAE7] dark:hover:bg-[#333333] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
