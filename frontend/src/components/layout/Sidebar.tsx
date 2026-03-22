import { Link, NavLink } from "react-router-dom";
import { LayoutDashboard, BookOpenText, ChartLine, Bot, Music2, Settings } from "lucide-react";

const items = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/journal", label: "Journal", icon: BookOpenText },
  { to: "/app/insights", label: "Mood Insights", icon: ChartLine },
  { to: "/app/companion", label: "AI Companion", icon: Bot },
  { to: "/app/music", label: "Music Therapy", icon: Music2 },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="h-screen w-[220px] flex-shrink-0 rounded-none border-r border-slate-700 bg-mm-card p-3">
      <Link to="/" className="mb-5 block px-2 pt-2 text-3xl font-bold tracking-tight text-mm-text-primary">
        MindMirror
      </Link>
      <nav className="space-y-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/app"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-3 py-2.5 text-base transition ${
                  isActive
                    ? "bg-mm-primary text-white"
                    : "text-mm-text-secondary hover:bg-slate-800 hover:text-mm-text-primary"
                }`
              }
            >
              <Icon size={19} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
