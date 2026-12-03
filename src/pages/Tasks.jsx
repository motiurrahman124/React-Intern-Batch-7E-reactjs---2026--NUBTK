import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaCheckCircle,
  FaClock,
  FaEdit,
  FaExclamationTriangle,
  FaEye,
  FaPlus,
  FaSearch,
  FaSpinner,
  FaSyncAlt,
  FaTasks,
  FaTrash,
} from "react-icons/fa";
import { IoMdClose } from "react-icons/io";
import {
  createTask,
  deleteTask,
  fetchTaskById,
  fetchTasks,
  updateTask,
} from "../services/taskApi";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "in-progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  "in-progress": "bg-blue-100 text-blue-800 border-blue-200",
  completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

const PRIORITY_STYLES = {
  low: "bg-slate-100 text-slate-700 border-slate-200",
  medium: "bg-orange-100 text-orange-800 border-orange-200",
  high: "bg-rose-100 text-rose-800 border-rose-200",
};

const INITIAL_FORM = {
  title: "",
  description: "",
  status: "pending",
  priority: "medium",
};

function formatDate(dateString) {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [viewingTask, setViewingTask] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const showFeedback = useCallback((type, text) => {
    setFeedback({ type, text });
  }, []);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 3500);
    return () => clearTimeout(timer);
  }, [feedback]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchTasks();
      setTasks(Array.isArray(data.tasks) ? data.tasks : []);
    } catch (err) {
      setError(
        err.message ||
          "Could not load tasks. Make sure the Express server is running on port 5000."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    fetchTasks()
      .then((data) => {
        if (!active) return;
        setTasks(Array.isArray(data.tasks) ? data.tasks : []);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.message ||
            "Could not load tasks. Make sure the Express server is running on port 5000."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    return tasks.reduce(
      (acc, task) => {
        acc.total += 1;
        if (task.status === "pending") acc.pending += 1;
        if (task.status === "in-progress") acc.inProgress += 1;
        if (task.status === "completed") acc.completed += 1;
        return acc;
      },
      { total: 0, pending: 0, inProgress: 0, completed: 0 }
    );
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesStatus =
        statusFilter === "all" || task.status === statusFilter;
      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;
      const matchesSearch =
        !query ||
        task.title?.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query);

      return matchesStatus && matchesPriority && matchesSearch;
    });
  }, [tasks, searchQuery, statusFilter, priorityFilter]);

  function openCreateModal() {
    setEditingTask(null);
    setFormData(INITIAL_FORM);
    setFormError("");
    setIsFormOpen(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setFormData({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "pending",
      priority: task.priority || "medium",
    });
    setFormError("");
    setIsFormOpen(true);
  }

  function closeFormModal() {
    if (submitting) return;
    setIsFormOpen(false);
    setEditingTask(null);
    setFormError("");
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    const trimmedTitle = formData.title.trim();
    if (!trimmedTitle) {
      setFormError("Title is required.");
      return;
    }

    const payload = {
      title: trimmedTitle,
      description: formData.description.trim(),
      status: formData.status,
      priority: formData.priority,
    };

    setSubmitting(true);
    setFormError("");
    try {
      if (editingTask) {
        const data = await updateTask(editingTask._id, payload);
        setTasks((prev) =>
          prev.map((item) =>
            item._id === editingTask._id ? data.task : item
          )
        );
        showFeedback("success", data.message || "Task updated successfully");
      } else {
        const data = await createTask(payload);
        setTasks((prev) => [data.task, ...prev]);
        showFeedback("success", data.message || "Task created successfully");
      }
      setIsFormOpen(false);
      setEditingTask(null);
    } catch (err) {
      setFormError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQuickStatusChange(task, newStatus) {
    if (task.status === newStatus) return;
    setUpdatingStatusId(task._id);
    try {
      const data = await updateTask(task._id, { status: newStatus });
      setTasks((prev) =>
        prev.map((item) => (item._id === task._id ? data.task : item))
      );
      showFeedback("success", `Status updated to "${newStatus}"`);
    } catch (err) {
      showFeedback("error", err.message || "Failed to update task status");
    } finally {
      setUpdatingStatusId(null);
    }
  }

  async function handleViewTask(taskId) {
    setLoadingDetail(true);
    setViewingTask({ _id: taskId });
    try {
      const data = await fetchTaskById(taskId);
      setViewingTask(data.task);
    } catch (err) {
      setViewingTask(null);
      showFeedback("error", err.message || "Failed to load task details");
    } finally {
      setLoadingDetail(false);
    }
  }

  async function handleConfirmDelete() {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      const data = await deleteTask(taskToDelete._id);
      setTasks((prev) =>
        prev.filter((item) => item._id !== taskToDelete._id)
      );
      showFeedback("success", data.message || "Task deleted successfully");
      setTaskToDelete(null);
    } catch (err) {
      showFeedback("error", err.message || "Failed to delete task");
    } finally {
      setDeleting(false);
    }
  }

  function resetFilters() {
    setSearchQuery("");
    setStatusFilter("all");
    setPriorityFilter("all");
  }

  return (
    <section className="min-h-[calc(100vh-140px)] bg-slate-50 py-10 px-4">
      <div className="max-w-[1320px] mx-auto space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-orange-600 text-sm font-semibold uppercase tracking-wider">
              <FaTasks />
              <span>Workspace</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
              Task Management
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Create, track, filter, and manage tasks connected to your Express
              API.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadTasks}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-100 disabled:opacity-50 cursor-pointer transition"
            >
              <FaSyncAlt className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 cursor-pointer transition shadow-sm"
            >
              <FaPlus />
              New Task
            </button>
          </div>
        </div>

        {/* Feedback Toast Banner */}
        {feedback && (
          <div
            role="status"
            className={`flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-medium ${
              feedback.type === "error"
                ? "bg-rose-50 border-rose-200 text-rose-700"
                : "bg-emerald-50 border-emerald-200 text-emerald-700"
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss notification"
              className="p-1 hover:opacity-70 cursor-pointer"
            >
              <IoMdClose className="text-lg" />
            </button>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Tasks
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {stats.total}
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-600">
              Pending
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {stats.pending}
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              In Progress
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {stats.inProgress}
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
              Completed
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {stats.completed}
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by title or description..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              <option value="all">All Priorities</option>
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {(searchQuery ||
              statusFilter !== "all" ||
              priorityFilter !== "all") && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3 py-2.5 text-sm font-medium text-orange-600 hover:text-orange-700 cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Main Content: Loading / Error / Empty / Task Grid */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
            <FaSpinner className="animate-spin text-3xl text-orange-500 mx-auto" />
            <p className="text-slate-600 mt-3 text-sm font-medium">
              Loading tasks from API...
            </p>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center">
            <FaExclamationTriangle className="text-3xl text-rose-500 mx-auto" />
            <h2 className="text-lg font-semibold text-rose-800 mt-3">
              Unable to connect to Task API
            </h2>
            <p className="text-sm text-rose-600 mt-1 max-w-md mx-auto">
              {error}
            </p>
            <button
              type="button"
              onClick={loadTasks}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-medium hover:bg-rose-700 cursor-pointer"
            >
              <FaSyncAlt />
              Try Again
            </button>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <FaCheckCircle className="text-4xl text-slate-300 mx-auto" />
            <h2 className="text-lg font-semibold text-slate-800 mt-3">
              {tasks.length === 0
                ? "No tasks created yet"
                : "No tasks match your filters"}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {tasks.length === 0
                ? "Click 'New Task' to add your first task."
                : "Try adjusting your search or filter selections."}
            </p>
            {tasks.length === 0 ? (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 cursor-pointer"
              >
                <FaPlus />
                Create First Task
              </button>
            ) : (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-100 cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTasks.map((task) => (
              <article
                key={task._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${
                        PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium
                      }`}
                    >
                      {task.priority} priority
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${
                        STATUS_STYLES[task.status] || STATUS_STYLES.pending
                      }`}
                    >
                      {task.status.replace("-", " ")}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-slate-900 line-clamp-2">
                      {task.title}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1.5 line-clamp-3">
                      {task.description || "No description provided."}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`status-${task._id}`}
                      className="text-xs font-medium text-slate-500"
                    >
                      Status:
                    </label>
                    <select
                      id={`status-${task._id}`}
                      value={task.status}
                      disabled={updatingStatusId === task._id}
                      onChange={(e) =>
                        handleQuickStatusChange(task, e.target.value)
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-orange-400 disabled:opacity-60"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <FaClock />
                      {formatDate(task.createdAt)}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleViewTask(task._id)}
                        title="View details"
                        aria-label={`View ${task.title}`}
                        className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer transition"
                      >
                        <FaEye />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(task)}
                        title="Edit task"
                        aria-label={`Edit ${task.title}`}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer transition"
                      >
                        <FaEdit />
                      </button>
                      <button
                        type="button"
                        onClick={() => setTaskToDelete(task)}
                        title="Delete task"
                        aria-label={`Delete ${task.title}`}
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer transition"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-title"
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2
                id="task-modal-title"
                className="text-lg font-bold text-slate-900"
              >
                {editingTask ? "Edit Task" : "Create New Task"}
              </h2>
              <button
                type="button"
                onClick={closeFormModal}
                aria-label="Close modal"
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <IoMdClose className="text-xl" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="task-title"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Title <span className="text-rose-500">*</span>
                </label>
                <input
                  id="task-title"
                  type="text"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g., Build Task Management UI"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>

              <div>
                <label
                  htmlFor="task-description"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Description
                </label>
                <textarea
                  id="task-description"
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Add details or acceptance criteria..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="task-status"
                    className="block text-sm font-medium text-slate-700 mb-1"
                  >
                    Status
                  </label>
                  <select
                    id="task-status"
                    value={formData.status}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        status: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="task-priority"
                    className="block text-sm font-medium text-slate-700 mb-1"
                  >
                    Priority
                  </label>
                  <select
                    id="task-priority"
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        priority: e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
                  >
                    {PRIORITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeFormModal}
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 disabled:opacity-60 cursor-pointer"
                >
                  {submitting && <FaSpinner className="animate-spin" />}
                  {editingTask ? "Save Changes" : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Details Modal */}
      {viewingTask && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-detail-title"
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2
                id="task-detail-title"
                className="text-lg font-bold text-slate-900"
              >
                Task Details
              </h2>
              <button
                type="button"
                onClick={() => setViewingTask(null)}
                aria-label="Close details"
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <IoMdClose className="text-xl" />
              </button>
            </div>

            <div className="p-6">
              {loadingDetail ? (
                <div className="py-8 text-center">
                  <FaSpinner className="animate-spin text-2xl text-orange-500 mx-auto" />
                  <p className="text-sm text-slate-500 mt-2">
                    Fetching latest task details...
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${
                        STATUS_STYLES[viewingTask.status] ||
                        STATUS_STYLES.pending
                      }`}
                    >
                      {viewingTask.status?.replace("-", " ")}
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${
                        PRIORITY_STYLES[viewingTask.priority] ||
                        PRIORITY_STYLES.medium
                      }`}
                    >
                      {viewingTask.priority} priority
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      {viewingTask.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 whitespace-pre-wrap">
                      {viewingTask.description || "No description provided."}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-xs text-slate-500">
                    <div>
                      <span className="font-semibold text-slate-700 block">
                        Created
                      </span>
                      {formatDate(viewingTask.createdAt)}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700 block">
                        Last Updated
                      </span>
                      {formatDate(viewingTask.updatedAt)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {taskToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <h2
              id="delete-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              Delete Task?
            </h2>
            <p className="text-sm text-slate-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-900">
                "{taskToDelete.title}"
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setTaskToDelete(null)}
                disabled={deleting}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
              >
                {deleting && <FaSpinner className="animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Tasks;
