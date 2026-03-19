"use client";

import { useState, useEffect, useRef } from "react";

type Task = {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
};

type Filter = "all" | "active" | "done";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("tasks");
    if (saved) setTasks(JSON.parse(saved));
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks, mounted]);

  const addTask = () => {
    const text = input.trim();
    if (!text) return;
    setTasks((prev) => [
      { id: crypto.randomUUID(), text, done: false, createdAt: Date.now() },
      ...prev,
    ]);
    setInput("");
    inputRef.current?.focus();
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  const activeCount = tasks.filter((t) => !t.done).length;

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-16 sm:py-24">
      {/* Header */}
      <div className="w-full max-w-md mb-10 text-center">
        <div className="inline-flex items-center gap-2 mb-2">
          <span className="text-3xl">✓</span>
          <h1 className="text-3xl font-bold tracking-tight text-stone-800">
            ToDo
          </h1>
        </div>
        <p className="text-sm text-stone-400">
          {mounted
            ? activeCount === 0
              ? "すべて完了！"
              : `残り ${activeCount} 件`
            : "　"}
        </p>
      </div>

      {/* Input */}
      <div className="w-full max-w-md mb-6">
        <div className="flex gap-2 bg-white rounded-2xl shadow-sm border border-stone-200 p-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && addTask()}
            placeholder="タスクを入力..."
            className="flex-1 bg-transparent px-3 py-2 text-stone-800 placeholder-stone-300 outline-none text-sm"
          />
          <button
            onClick={addTask}
            disabled={!input.trim()}
            className="bg-stone-800 hover:bg-stone-700 disabled:bg-stone-200 disabled:cursor-not-allowed text-white disabled:text-stone-400 rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-150"
          >
            追加
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="w-full max-w-md mb-4">
        <div className="flex gap-1 bg-stone-100 rounded-xl p-1">
          {(
            [
              { key: "all", label: "すべて" },
              { key: "active", label: "未完了" },
              { key: "done", label: "完了" },
            ] as { key: Filter; label: string }[]
          ).map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                filter === key
                  ? "bg-white text-stone-800 shadow-sm"
                  : "text-stone-400 hover:text-stone-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Task list */}
      <div className="w-full max-w-md space-y-2">
        {!mounted ? null : filtered.length === 0 ? (
          <div className="text-center py-16 text-stone-300 text-sm select-none">
            {filter === "done"
              ? "完了したタスクはありません"
              : filter === "active"
              ? "未完了のタスクはありません"
              : "タスクを追加してみましょう"}
          </div>
        ) : (
          filtered.map((task) => (
            <div
              key={task.id}
              className="task-enter group flex items-center gap-3 bg-white rounded-2xl border border-stone-100 px-4 py-3.5 shadow-sm hover:shadow-md transition-shadow duration-200"
            >
              {/* Checkbox */}
              <button
                onClick={() => toggleTask(task.id)}
                aria-label={task.done ? "未完了にする" : "完了にする"}
                className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                  task.done
                    ? "bg-emerald-400 border-emerald-400"
                    : "border-stone-300 hover:border-emerald-400"
                }`}
              >
                {task.done && (
                  <svg
                    className="w-3 h-3 text-white"
                    viewBox="0 0 12 12"
                    fill="none"
                  >
                    <path
                      d="M2 6l3 3 5-5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>

              {/* Text */}
              <span
                className={`flex-1 text-sm leading-snug transition-all duration-200 ${
                  task.done
                    ? "line-through text-stone-300"
                    : "text-stone-700"
                }`}
              >
                {task.text}
              </span>

              {/* Delete */}
              <button
                onClick={() => deleteTask(task.id)}
                aria-label="削除"
                className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-stone-300 hover:text-rose-400 transition-all duration-150 p-1 rounded-lg hover:bg-rose-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M4 4l8 8M12 4l-8 8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      {/* Clear done */}
      {mounted && tasks.some((t) => t.done) && (
        <div className="w-full max-w-md mt-6 text-center">
          <button
            onClick={() => setTasks((prev) => prev.filter((t) => !t.done))}
            className="text-xs text-stone-300 hover:text-rose-400 transition-colors duration-150"
          >
            完了済みをすべて削除
          </button>
        </div>
      )}
    </main>
  );
}
