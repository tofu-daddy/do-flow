import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Check, Settings, Moon, Sun, Trash, Download } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

function parseStoredJson(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

const App = () => {
  // Tasks state
  const [tasks, setTasks] = useState(() => {
    return parseStoredJson('do-flow-tasks', []);
  });

  // Notes state
  const [notes, setNotes] = useState(() => {
    return localStorage.getItem('do-flow-notes') || '';
  });

  // Settings state
  const [settings, setSettings] = useState(() => {
    return parseStoredJson('do-flow-settings', { clearAfter24h: false });
  });

  const [inputValue, setInputValue] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('do-flow-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('do-flow-notes', notes);
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('do-flow-settings', JSON.stringify(settings));
  }, [settings]);

  // Auto-clear logic
  useEffect(() => {
    if (settings.clearAfter24h) {
      const interval = setInterval(() => {
        const now = Date.now();
        const simplifiedTasks = tasks.filter(task => {
          if (!task.completed || !task.completedAt) return true;
          const completedAt = new Date(task.completedAt).getTime();
          return now - completedAt < 24 * 60 * 60 * 1000;
        });
        if (simplifiedTasks.length !== tasks.length) {
          setTasks(simplifiedTasks);
        }
      }, 60000); // Check every minute
      return () => clearInterval(interval);
    }
  }, [settings.clearAfter24h, tasks]);

  const addTask = (e) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;

    const newTask = {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks([newTask, ...tasks]);
    setInputValue('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => {
      if (t.id === id) {
        const completed = !t.completed;
        return {
          ...t,
          completed,
          completedAt: completed ? new Date().toISOString() : null
        };
      }
      return t;
    }));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const clearCompleted = () => {
    setTasks(tasks.filter(t => !t.completed));
  };

  const downloadNotes = () => {
    const blob = new Blob([notes], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `do-flow-notes-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 font-sans selection:bg-neutral-100 dark:selection:bg-neutral-800 transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-6 py-16 space-y-12">

        <header className="flex justify-between items-start">
          <div className="space-y-2">
            <h1 className="text-6xl font-serif italic tracking-tight">do.flow</h1>
            <p className="text-neutral-400 dark:text-neutral-500 font-medium uppercase tracking-widest text-[10px]">Simple focus</p>
          </div>
          <div className="relative">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={cn(
                "p-2 rounded-full transition-colors",
                showSettings ? "bg-neutral-100 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100" : "hover:bg-neutral-50 dark:hover:bg-neutral-900 text-neutral-400"
              )}
            >
              <Settings size={20} />
            </button>

            {showSettings && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowSettings(false)}
                />
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-sm shadow-xl z-20 p-5 space-y-4 animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                  <h3 className="font-serif text-lg italic border-b border-neutral-100 dark:border-neutral-900 pb-2">Settings</h3>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] text-neutral-600 dark:text-neutral-400 font-medium leading-tight">Clear completed after 24h</span>
                      <button
                        onClick={() => setSettings(s => ({ ...s, clearAfter24h: !s.clearAfter24h }))}
                        className={cn(
                          "w-8 h-4 rounded-full transition-colors relative flex-shrink-0",
                          settings.clearAfter24h ? "bg-black dark:bg-white" : "bg-neutral-200 dark:bg-neutral-800"
                        )}
                      >
                        <div className={cn(
                          "absolute top-0.5 w-3 h-3 rounded-full transition-all",
                          settings.clearAfter24h ? "right-0.5 bg-white dark:bg-black" : "left-0.5 bg-white dark:bg-neutral-600"
                        )} />
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        clearCompleted();
                        setShowSettings(false);
                      }}
                      className="w-full py-2 bg-neutral-50 dark:bg-neutral-900 text-[10px] font-bold uppercase tracking-widest border border-neutral-100 dark:border-neutral-800 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all"
                    >
                      Clear Completed Now
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 lg:gap-24">
          {/* TASKS SECTION */}
          <section className="space-y-8">
            <div className="flex items-baseline justify-between border-b border-neutral-100 dark:border-neutral-900 pb-2">
              <h2 className="text-2xl font-serif">Tasks</h2>
              <span className="font-mono text-xs text-neutral-400">{tasks.filter(t => !t.completed).length} active</span>
            </div>

            <form onSubmit={addTask} className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Add a task..."
                className="flex-1 bg-transparent border-b border-neutral-200 dark:border-neutral-800 py-2 focus:outline-none focus:border-neutral-900 dark:focus:border-neutral-100 transition-colors placeholder:text-neutral-300 dark:placeholder:text-neutral-700 text-lg font-notes-mono"
              />
              <button
                type="submit"
                className="p-2 hover:bg-neutral-50 dark:hover:bg-neutral-900 rounded-full transition-colors"
              >
                <Plus size={24} className="text-neutral-400" />
              </button>
            </form>

            <div className="space-y-1">
              {tasks.length === 0 ? (
                <p className="text-neutral-300 dark:text-neutral-800 italic py-12 text-center font-serif text-2xl">Clear mind.</p>
              ) : (
                tasks.map(task => (
                  <div
                    key={task.id}
                    className={cn(
                      "group flex items-center gap-4 py-4 border-b border-neutral-50 dark:border-neutral-900/50 transition-all",
                      task.completed && "opacity-30"
                    )}
                  >
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={cn(
                        "w-5 h-5 border rounded-full flex items-center justify-center transition-all",
                        task.completed
                          ? "bg-neutral-900 dark:bg-neutral-100 border-neutral-900 dark:border-neutral-100 text-white dark:text-black"
                          : "border-neutral-200 dark:border-neutral-800 group-hover:border-neutral-900 dark:group-hover:border-neutral-100"
                      )}
                    >
                      {task.completed && <Check size={12} />}
                    </button>
                    <span className={cn(
                      "flex-1 text-lg transition-all font-notes-mono",
                      task.completed && "line-through"
                    )}>
                      {task.text}
                    </span>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="opacity-0 group-hover:opacity-100 text-neutral-300 dark:text-neutral-700 hover:text-black dark:hover:text-white transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* NOTES SECTION */}
          <section className="space-y-8">
            <div className="flex items-baseline justify-between border-b border-neutral-100 dark:border-neutral-900 pb-2">
              <div className="flex items-baseline gap-4">
                <h2 className="text-2xl font-serif">Notes</h2>
                <span className="font-mono text-xs text-neutral-400">Jot things down</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={downloadNotes}
                  className="p-1.5 text-neutral-400 hover:text-black dark:hover:text-white transition-colors"
                  title="Download Notes"
                >
                  <Download size={16} />
                </button>
              </div>
            </div>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What's on your mind?"
              className="w-full h-full min-h-[400px] bg-neutral-50 dark:bg-neutral-900/30 p-6 border border-neutral-100 dark:border-neutral-900 rounded-sm focus:outline-none focus:border-neutral-300 dark:focus:border-neutral-800 transition-colors resize-none font-notes-mono text-base text-neutral-700 dark:text-neutral-300 leading-relaxed placeholder:text-neutral-300 dark:placeholder:text-neutral-800"
            />
          </section>
        </div>
      </div>
    </div>
  );
};

export default App;
