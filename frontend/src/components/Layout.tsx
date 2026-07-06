import { CalendarDays, Home, LogOut, MessageSquare, PawPrint, Users, KeyRound } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/AuthContext";

type Props = { onPassword: () => void };

export function Layout({ onPassword }: Props) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links =
    user?.role === "lojista"
      ? [
          { to: "/admin", label: "Dashboard", icon: Home },
          { to: "/clientes", label: "Clientes", icon: Users },
          { to: "/agenda", label: "Agenda", icon: CalendarDays },
          { to: "/mensagens", label: "Mensagens", icon: MessageSquare }
        ]
      : [
          { to: "/dashboard", label: "Dashboard", icon: Home },
          { to: "/agenda", label: "Agenda", icon: CalendarDays },
          { to: "/pets", label: "Pets", icon: PawPrint },
          { to: "/mensagens", label: "Mensagens", icon: MessageSquare }
        ];

  function exit() {
    logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-ink/10 bg-white/80 p-4 backdrop-blur md:block">
        <div className="mb-8 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-moss text-white">
            <PawPrint size={22} />
          </div>
          <div>
            <p className="text-lg font-bold">AgendaPet</p>
            <p className="text-xs text-ink/60">{user?.role === "lojista" ? "Painel Admin" : "Portal do cliente"}</p>
          </div>
        </div>
        <nav className="space-y-2">
          {links.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-4 left-4 right-4 space-y-2">
          <button className="nav-link w-full" onClick={onPassword}>
            <KeyRound size={18} />
            Alterar senha
          </button>
          <button className="nav-link w-full" onClick={exit}>
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </aside>
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-white/90 p-3 backdrop-blur md:hidden">
        <div className="mb-3 flex items-center justify-between">
          <strong>AgendaPet</strong>
          <button className="icon-button" onClick={exit} aria-label="Sair">
            <LogOut size={18} />
          </button>
        </div>
        <nav className="flex gap-2 overflow-x-auto">
          {links.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-link shrink-0 ${isActive ? "active" : ""}`}>
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="p-4 md:ml-64 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
