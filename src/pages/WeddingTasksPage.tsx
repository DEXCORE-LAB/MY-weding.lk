import { useState, useRef } from "react";
import CoupleNavigationBar from "../components/NavigationBar/CoupleNavigationBar";
import "./WeddingTasksPage.css";

export type TaskStatus = "done" | "in-progress" | "todo" | "ai-suggested";

export interface TaskItem {
  id: string;
  title: string;
  category: string;
  dueDateText: string;
  vendorName?: string;
  vendorStatus?: "Confirmed" | "Awaiting vendor" | "No vendor yet" | "AI suggested";
  isSelfTask?: boolean;
  budgetAmount?: string;
  budgetStatus: string;
  status: TaskStatus;
}

export interface AISuggestion {
  id: string;
  badge: string;
  title: string;
  description: string;
  estimatedBudget: string;
  deadlineText: string;
}

const INITIAL_TASKS: TaskItem[] = [
  {
    id: "task-1",
    title: "Book wedding venue",
    category: "Venue & hall",
    dueDateText: "Done Oct 12",
    vendorName: "Lagoon View Ballroom",
    vendorStatus: "Confirmed",
    budgetAmount: "LKR 450,000",
    budgetStatus: "Budget confirmed",
    status: "done",
  },
  {
    id: "task-2",
    title: "Confirm photographer & videographer",
    category: "Photography",
    dueDateText: "Due Oct 25",
    vendorName: "Kasun Photography",
    vendorStatus: "Awaiting vendor",
    budgetAmount: "LKR 180,000",
    budgetStatus: "Budget pending",
    status: "in-progress",
  },
  {
    id: "task-3",
    title: "Choose caterer & menu tasting",
    category: "Catering",
    dueDateText: "Due Oct 30",
    vendorName: "Spice Route Caterers",
    vendorStatus: "Awaiting vendor",
    budgetAmount: "LKR 875,000",
    budgetStatus: "Pending · 250 guests",
    status: "in-progress",
  },
  {
    id: "task-4",
    title: "Book florist & décor team",
    category: "Décor",
    dueDateText: "Due Nov 1",
    vendorName: "No vendor selected",
    vendorStatus: "No vendor yet",
    budgetAmount: "—",
    budgetStatus: "Task only",
    status: "todo",
  },
  {
    id: "task-5",
    title: "Order wedding cake",
    category: "Catering",
    dueDateText: "Due Nov 10",
    vendorName: "No vendor selected",
    vendorStatus: "No vendor yet",
    budgetAmount: "—",
    budgetStatus: "Task only",
    status: "todo",
  },
  {
    id: "task-6",
    title: "Finalise guest list",
    category: "Guests",
    dueDateText: "Due Oct 28",
    vendorName: "Self task",
    isSelfTask: true,
    budgetAmount: "—",
    budgetStatus: "No budget",
    status: "todo",
  },
  {
    id: "task-7",
    title: "Send digital invitations",
    category: "Invitations",
    dueDateText: "Due Nov 5",
    vendorName: "Self task",
    isSelfTask: true,
    budgetAmount: "—",
    budgetStatus: "No budget",
    status: "todo",
  },
  {
    id: "task-8",
    title: "Reserve a Poruwa ceremony team",
    category: "Ceremony",
    dueDateText: "AI suggested",
    vendorName: "No vendor selected",
    vendorStatus: "AI suggested",
    budgetAmount: "—",
    budgetStatus: "Task only",
    status: "ai-suggested",
  },
  {
    id: "task-9",
    title: "Arrange guest transport",
    category: "Logistics",
    dueDateText: "AI suggested",
    vendorName: "No vendor selected",
    vendorStatus: "AI suggested",
    budgetAmount: "—",
    budgetStatus: "Task only",
    status: "ai-suggested",
  },
];

const INITIAL_SUGGESTIONS: AISuggestion[] = [
  {
    id: "sug-1",
    badge: "Recommended",
    title: "Book a florist & décor team",
    description:
      "Couples planning a Poruwa ceremony usually book décor 8–10 weeks ahead. You have 54 days left.",
    estimatedBudget: "Est. LKR 90,000 – 140,000",
    deadlineText: "Book within 2 weeks",
  },
  {
    id: "sug-2",
    badge: "High demand",
    title: "Reserve a Poruwa ceremony team",
    description:
      "Ashtaka reader, Kandyan dancers and drummers are in demand in December.",
    estimatedBudget: "Est. LKR 55,000 – 70,000",
    deadlineText: "Book within 3 weeks",
  },
  {
    id: "sug-3",
    badge: "Often missed",
    title: "Arrange guest transport",
    description:
      "250 guests from Colombo to Negombo: plan coaches for the venue transfer.",
    estimatedBudget: "Est. LKR 60,000",
    deadlineText: "Book within 4 weeks",
  },
];

type FilterType = "all" | "todo" | "in-progress" | "done" | "ai-suggested";
type SortType = "due-date" | "title" | "status";

export default function WeddingTasksPage() {
  const [tasks, setTasks] = useState<TaskItem[]>(INITIAL_TASKS);
  const [suggestions, setSuggestions] = useState<AISuggestion[]>(INITIAL_SUGGESTIONS);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [newTaskInput, setNewTaskInput] = useState("");
  const [sortBy, setSortBy] = useState<SortType>("due-date");
  const taskInputRef = useRef<HTMLInputElement>(null);
  const nextIdRef = useRef(100);

  // Status toggle handler
  const handleToggleStatus = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        if (t.status === "done") {
          return { ...t, status: "todo", budgetStatus: t.budgetAmount && t.budgetAmount !== "—" ? "Budget pending" : t.budgetStatus };
        } else if (t.status === "todo") {
          return { ...t, status: "in-progress" };
        } else if (t.status === "in-progress") {
          return { ...t, status: "done", budgetStatus: t.budgetAmount && t.budgetAmount !== "—" ? "Budget confirmed" : t.budgetStatus };
        } else if (t.status === "ai-suggested") {
          return { ...t, status: "todo", dueDateText: "Due Nov 20", vendorStatus: "No vendor yet" };
        }
        return t;
      })
    );
  };

  // Convert AI suggested row to a regular active task
  const handleAcceptAISuggestedTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        return {
          ...t,
          status: "todo",
          dueDateText: "Due Nov 25",
          vendorStatus: "No vendor yet",
        };
      })
    );
  };

  // Add task from AI suggestion card
  const handleAddSuggestionToTasks = (sug: AISuggestion) => {
    const newTask: TaskItem = {
      id: `task-${nextIdRef.current++}`,
      title: sug.title,
      category: sug.title.includes("Poruwa") ? "Ceremony" : sug.title.includes("transport") ? "Logistics" : "Décor",
      dueDateText: "Due in 2 weeks",
      vendorName: "No vendor selected",
      vendorStatus: "No vendor yet",
      budgetAmount: "—",
      budgetStatus: "Task only",
      status: "todo",
    };
    setTasks((prev) => [newTask, ...prev]);
    setSuggestions((prev) => prev.filter((s) => s.id !== sug.id));
  };

  // Dismiss suggestion
  const handleDismissSuggestion = (id: string) => {
    setSuggestions((prev) => prev.filter((s) => s.id !== id));
  };

  // Add new task manually from input
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskInput.trim();
    if (!trimmed) return;

    const newTask: TaskItem = {
      id: `task-${nextIdRef.current++}`,
      title: trimmed,
      category: "General",
      dueDateText: "Due soon",
      vendorName: "Self task",
      isSelfTask: true,
      budgetAmount: "—",
      budgetStatus: "Task only",
      status: "todo",
    };

    setTasks((prev) => [newTask, ...prev]);
    setNewTaskInput("");
  };

  const handleFocusTaskInput = () => {
    taskInputRef.current?.focus();
    taskInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleToggleSort = () => {
    if (sortBy === "due-date") setSortBy("title");
    else if (sortBy === "title") setSortBy("status");
    else setSortBy("due-date");
  };

  // Dynamic counts for filters
  const countAll = 32; // Matches screenshot exact design badge "32 tasks"
  const countTodo = tasks.filter((t) => t.status === "todo").length;
  const countInProgress = tasks.filter((t) => t.status === "in-progress").length;
  const countDone = tasks.filter((t) => t.status === "done").length;
  const countAISuggested = tasks.filter((t) => t.status === "ai-suggested").length;

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    if (activeFilter === "all") return true;
    return t.status === activeFilter;
  });

  // Sort tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "title") return a.title.localeCompare(b.title);
    if (sortBy === "status") return a.status.localeCompare(b.status);
    return 0; // default order preserved
  });

  return (
    <div className="wedding-tasks-page">
      {/* Couple Sidebar */}
      <CoupleNavigationBar activeId="tasks" />

      {/* Main Content Area */}
      <main className="tasks-main-content">
        {/* Header Maroon Banner */}
        <header className="tasks-header-banner">
          {/* Subtle decorative curved shape overlay */}
          <div className="tasks-header-wave-overlay" aria-hidden="true">
            <svg
              className="tasks-header-wave-svg"
              viewBox="0 0 400 200"
              preserveAspectRatio="none"
              fill="none"
            >
              <path
                d="M100 0 C160 40 220 120 200 200 L400 200 L400 0 Z"
                fill="rgba(255, 255, 255, 0.04)"
              />
            </svg>
          </div>

          <div className="tasks-header-top-row">
            <div className="tasks-header-left">
              {/* Badge */}
              <div className="tasks-header-badge">
                WEDDING TASKS · 32 TASKS
              </div>
              <h1 className="tasks-header-title">Wedding task list</h1>
              <p className="tasks-header-subtitle">
                Add tasks yourself or let the AI planner suggest what is next. Budget stays pending until your vendor confirms.
              </p>
            </div>

            <div className="tasks-header-right">
              {/* Top utility row: Bell and AK Profile */}
              <div className="tasks-header-actions-row">
                <button
                  type="button"
                  className="tasks-header-bell-btn"
                  aria-label="Notifications"
                >
                  <svg
                    className="tasks-header-bell-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                  <span className="tasks-bell-dot" />
                </button>

                <div className="tasks-header-avatar" title="Amaya & Kavindu">
                  AK
                </div>
              </div>

              {/* Action Buttons */}
              <div className="tasks-header-buttons-stack">
                <button
                  type="button"
                  className="tasks-header-pill-btn"
                  onClick={() => alert("AI Wedding Planner is analyzing your tasks...")}
                >
                  <svg
                    className="tasks-btn-sparkle-icon"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                  </svg>
                  Ask AI planner
                </button>

                <button
                  type="button"
                  className="tasks-header-pill-btn"
                  onClick={handleFocusTaskInput}
                >
                  <svg
                    className="tasks-btn-list-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="8" y1="6" x2="21" y2="6" />
                    <line x1="8" y1="12" x2="21" y2="12" />
                    <line x1="8" y1="18" x2="21" y2="18" />
                    <line x1="3" y1="6" x2="3.01" y2="6" />
                    <line x1="3" y1="12" x2="3.01" y2="12" />
                    <line x1="3" y1="18" x2="3.01" y2="18" />
                  </svg>
                  Add task manually
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* 4 Stat Cards Row */}
        <section className="tasks-stats-grid" aria-label="Wedding Overview Metrics">
          {/* Card 1: Days to go (Maroon) */}
          <div className="tasks-stat-card card-maroon">
            <div className="stat-card-header">
              <div className="stat-icon-circle icon-circle-white">
                <svg
                  className="stat-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#3e0a12"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <span className="stat-badge badge-maroon-translucent">On track</span>
            </div>
            <div className="stat-label">DAYS TO GO</div>
            <div className="stat-value">54 days</div>
            <div className="stat-subtext">Dec 12, 2026 · Negombo</div>
          </div>

          {/* Card 2: Tasks Completed */}
          <div className="tasks-stat-card card-white">
            <div className="stat-card-header">
              <div className="stat-icon-circle icon-circle-beige">
                <svg
                  className="stat-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#3e0a12"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3.5 6l1.8 1.8 3.2-3.2" />
                  <path d="M12 6.5h8.5" />
                  <path d="M3.5 12l1.8 1.8 3.2-3.2" />
                  <path d="M12 12.5h8.5" />
                </svg>
              </div>
              <span className="stat-badge badge-beige">56%</span>
            </div>
            <div className="stat-label">TASKS COMPLETED</div>
            <div className="stat-value">18 / 32</div>
            <div className="stat-subtext">14 left · 3 due this week</div>
          </div>

          {/* Card 3: Budget Confirmed */}
          <div className="tasks-stat-card card-white">
            <div className="stat-card-header">
              <div className="stat-icon-circle icon-circle-beige">
                <svg
                  className="stat-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#3e0a12"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
                  <path d="M2.5 10h19" />
                  <circle cx="16.5" cy="14.5" r="1" fill="#3e0a12" />
                </svg>
              </div>
              <span className="stat-badge badge-beige">43%</span>
            </div>
            <div className="stat-label">BUDGET CONFIRMED</div>
            <div className="stat-value">LKR 1,070,000</div>
            <div className="stat-subtext">of LKR 2,500,000 planned</div>
          </div>

          {/* Card 4: Budget Pending */}
          <div className="tasks-stat-card card-white">
            <div className="stat-card-header">
              <div className="stat-icon-circle icon-circle-beige">
                <svg
                  className="stat-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#3e0a12"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 22h14M5 2h14M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
                </svg>
              </div>
              <span className="stat-badge badge-beige">2 vendors</span>
            </div>
            <div className="stat-label">BUDGET PENDING</div>
            <div className="stat-value">LKR 1,128,000</div>
            <div className="stat-subtext">2 vendors yet to confirm</div>
          </div>
        </section>

        {/* 2-Column Split: All Tasks & AI Suggestions */}
        <div className="tasks-columns-grid">
          {/* Left Column: All Tasks Container */}
          <section className="tasks-list-panel" aria-label="Task Management List">
            {/* Top Row: Title & Sort */}
            <div className="tasks-panel-top">
              <h2 className="tasks-panel-heading">All tasks</h2>
              <button
                type="button"
                className="tasks-sort-btn"
                onClick={handleToggleSort}
                title="Click to toggle sorting"
              >
                Sort: {sortBy === "due-date" ? "due date" : sortBy === "title" ? "name" : "status"}
                <span className="tasks-sort-arrow" aria-hidden="true">→</span>
              </button>
            </div>

            {/* Filter Tabs */}
            <div className="tasks-filter-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeFilter === "all"}
                className={`task-filter-pill ${activeFilter === "all" ? "active" : ""}`}
                onClick={() => setActiveFilter("all")}
              >
                All ({countAll})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeFilter === "todo"}
                className={`task-filter-pill ${activeFilter === "todo" ? "active" : ""}`}
                onClick={() => setActiveFilter("todo")}
              >
                To do ({countTodo})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeFilter === "in-progress"}
                className={`task-filter-pill ${activeFilter === "in-progress" ? "active" : ""}`}
                onClick={() => setActiveFilter("in-progress")}
              >
                In progress ({countInProgress})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeFilter === "done"}
                className={`task-filter-pill ${activeFilter === "done" ? "active" : ""}`}
                onClick={() => setActiveFilter("done")}
              >
                Done ({countDone})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeFilter === "ai-suggested"}
                className={`task-filter-pill ${activeFilter === "ai-suggested" ? "active" : ""}`}
                onClick={() => setActiveFilter("ai-suggested")}
              >
                AI suggested ({countAISuggested})
              </button>
            </div>

            {/* Add Task Input Row */}
            <form className="add-task-form-row" onSubmit={handleCreateTask}>
              <input
                ref={taskInputRef}
                type="text"
                className="add-task-input"
                placeholder='Add a task, e.g. "Book hair & makeup artist"'
                value={newTaskInput}
                onChange={(e) => setNewTaskInput(e.target.value)}
              />
              <button type="submit" className="add-task-submit-btn">
                Add task
              </button>
            </form>

            {/* Tasks List */}
            <div className="task-rows-container">
              {sortedTasks.map((task) => {
                const isAi = task.status === "ai-suggested";
                return (
                  <div
                    key={task.id}
                    className={`task-item-row ${isAi ? "task-row-ai-suggested" : ""}`}
                  >
                    {/* Status Icon */}
                    <div className="task-col-status">
                      <button
                        type="button"
                        className="task-status-btn"
                        onClick={() => handleToggleStatus(task.id)}
                        aria-label={`Toggle task status for ${task.title}`}
                      >
                        {task.status === "done" && (
                          <div className="task-icon-done">
                            <svg viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </div>
                        )}
                        {task.status === "in-progress" && (
                          <div className="task-icon-progress">
                            <div className="task-icon-progress-dot" />
                          </div>
                        )}
                        {task.status === "todo" && (
                          <div className="task-icon-todo" />
                        )}
                        {task.status === "ai-suggested" && (
                          <div className="task-icon-ai">
                            <svg viewBox="0 0 24 24" fill="#ffffff">
                              <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                            </svg>
                          </div>
                        )}
                      </button>
                    </div>

                    {/* Task Title and Category */}
                    <div className="task-col-main">
                      <div className="task-title-text">{task.title}</div>
                      <div className="task-category-text">
                        {task.category} · {task.dueDateText}
                      </div>
                    </div>

                    {/* Vendor Column */}
                    <div className="task-col-vendor">
                      <div className="task-vendor-name">{task.vendorName}</div>
                      {task.vendorStatus && (
                        <div className={`vendor-badge badge-${task.vendorStatus.toLowerCase().replace(/\s+/g, "-")}`}>
                          <span className="vendor-badge-dot" />
                          {task.vendorStatus}
                        </div>
                      )}
                    </div>

                    {/* Budget Column */}
                    <div className="task-col-budget">
                      <div className="task-budget-amount">{task.budgetAmount}</div>
                      <div className="task-budget-status">{task.budgetStatus}</div>
                    </div>

                    {/* Action Circle Button */}
                    <div className="task-col-action">
                      {isAi ? (
                        <button
                          type="button"
                          className="task-ai-plus-btn"
                          onClick={() => handleAcceptAISuggestedTask(task.id)}
                          aria-label={`Add AI suggested task ${task.title}`}
                          title="Add to tasks"
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                          </svg>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="task-chevron-btn"
                          aria-label={`View details for ${task.title}`}
                          title="View details"
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right Column: AI Suggestions Panel */}
          <aside className="ai-suggestions-panel" aria-label="AI Planner Suggestions">
            {/* Header */}
            <div className="ai-suggestions-header">
              <h2 className="ai-suggestions-title">AI suggestions</h2>
              <button
                type="button"
                className="ai-open-planner-link"
                onClick={() => alert("Opening AI Wedding Planner...")}
              >
                Open planner
                <span className="ai-planner-arrow" aria-hidden="true">→</span>
              </button>
            </div>

            <p className="ai-suggestions-subtitle">
              Based on your date, guest count and budget, here is what couples like you usually need next.
            </p>

            {/* List of Suggestion Cards */}
            <div className="ai-suggestion-cards-list">
              {suggestions.map((sug) => (
                <div key={sug.id} className="ai-suggestion-card">
                  {/* Card Header */}
                  <div className="ai-card-top-row">
                    <div className="ai-card-sparkle-circle">
                      <svg viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
                        <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                      </svg>
                    </div>
                    <span className="ai-card-tag">{sug.badge}</span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="ai-card-title">{sug.title}</h3>
                  <p className="ai-card-desc">{sug.description}</p>

                  {/* Budget & Timing Row */}
                  <div className="ai-card-meta-row">
                    <span className="ai-card-budget">{sug.estimatedBudget}</span>
                    <span className="ai-card-deadline">{sug.deadlineText}</span>
                  </div>

                  {/* Action Buttons */}
                  <div className="ai-card-actions">
                    <button
                      type="button"
                      className="ai-card-add-btn"
                      onClick={() => handleAddSuggestionToTasks(sug)}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      Add to tasks
                    </button>
                    <button
                      type="button"
                      className="ai-card-dismiss-btn"
                      onClick={() => handleDismissSuggestion(sug.id)}
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Ask AI Planner Full Width CTA */}
            <button
              type="button"
              className="ai-ask-full-btn"
              onClick={() => alert("Launching AI Planner Assistant...")}
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
              </svg>
              Ask the AI planner
            </button>
          </aside>
        </div>
      </main>
    </div>
  );
}
