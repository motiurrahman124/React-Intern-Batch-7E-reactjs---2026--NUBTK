import {
  FaClock,
  FaEdit,
  FaEye,
  FaPlus,
  FaSearch,
  FaSyncAlt,
  FaTasks,
  FaTrash,
} from "react-icons/fa";

const SAMPLE_TASKS = [
  {
    _id: "1",
    title: "Design Task Management Page UI",
    description:
      "Create responsive task cards, status badges, and summary cards using Tailwind CSS.",
    status: "completed",
    priority: "high",
    createdAt: "2026-12-01",
  },
  {
    _id: "2",
    title: "Connect Express Backend Endpoints",
    description:
      "Integrate GET, POST, PUT, and DELETE endpoints with React state and loading indicators.",
    status: "in-progress",
    priority: "high",
    createdAt: "2026-12-02",
  },
  {
    _id: "3",
    title: "Add Search and Priority Filters",
    description:
      "Allow filtering tasks by status, priority level, and keyword matching.",
    status: "pending",
    priority: "medium",
    createdAt: "2026-12-03",
  },
  {
    _id: "4",
    title: "Review Component Folder Structure",
    description:
      "Organize pages, common components, and layouts cleanly for student practice.",
    status: "pending",
    priority: "low",
    createdAt: "2026-12-03",
  },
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

function TasksDesign() {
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
              Static UI design preview with sample task cards and layout.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-100 cursor-pointer transition"
            >
              <FaSyncAlt />
              Refresh
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 cursor-pointer transition shadow-sm"
            >
              <FaPlus />
              New Task
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Tasks
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-2">4</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-600">
              Pending
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-2">2</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
              In Progress
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-2">1</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
              Completed
            </p>
            <p className="text-3xl font-bold text-slate-900 mt-2">1</p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
            <input
              type="text"
              placeholder="Search tasks by title or description..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by status"
              defaultValue="all"
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <select
              aria-label="Filter by priority"
              defaultValue="all"
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        {/* Task Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SAMPLE_TASKS.map((task) => (
            <article
              key={task._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${
                      PRIORITY_STYLES[task.priority]
                    }`}
                  >
                    {task.priority} priority
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${
                      STATUS_STYLES[task.status]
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
                    {task.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`design-status-${task._id}`}
                    className="text-xs font-medium text-slate-500"
                  >
                    Status:
                  </label>
                  <select
                    id={`design-status-${task._id}`}
                    defaultValue={task.status}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <FaClock />
                    {task.createdAt}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      title="View details"
                      aria-label={`View ${task.title}`}
                      className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer transition"
                    >
                      <FaEye />
                    </button>
                    <button
                      type="button"
                      title="Edit task"
                      aria-label={`Edit ${task.title}`}
                      className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer transition"
                    >
                      <FaEdit />
                    </button>
                    <button
                      type="button"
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
      </div>
    </section>
  );
}

export default TasksDesign;
