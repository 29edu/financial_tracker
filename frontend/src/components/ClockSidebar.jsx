import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

const AUTH_PATHS = ["/login", "/register"];

function LiveClock() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const time = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const weekday = now.toLocaleDateString("en-IN", { weekday: "long" });
  const date = now.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 p-5 text-white shadow-lg shadow-blue-500/20">
      <p className="text-xs font-semibold uppercase tracking-widest text-blue-200 mb-3">
        Current Time
      </p>
      <p className="text-3xl font-bold tracking-tight tabular-nums leading-none">
        {time}
      </p>
      <div className="mt-3 pt-3 border-t border-white/20">
        <p className="text-sm font-semibold text-white">{weekday}</p>
        <p className="text-xs text-blue-200 mt-0.5">{date}</p>
      </div>
    </div>
  );
}

export default function ClockSidebar() {
  const location = useLocation();

  if (AUTH_PATHS.includes(location.pathname)) return null;

  return (
    <aside className="hidden lg:flex flex-col fixed left-0 top-16 h-[calc(100vh-4rem)] w-56 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 z-30 p-4">
      <LiveClock />
      <div className="mt-4 rounded-2xl bg-gray-50 dark:bg-gray-800/60 p-4 text-center">
        <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-widest font-semibold mb-2">
          Quick Tip
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
          Track every expense to stay on top of your finances.
        </p>
      </div>
    </aside>
  );
}
