import { CalendarDays, Home, Salad, TrendingUp, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const ITEMS = [
  { to: '/', label: 'Сегодня', Icon: Home, end: true },
  { to: '/plan', label: 'План', Icon: CalendarDays, end: false },
  { to: '/progress', label: 'Прогресс', Icon: TrendingUp, end: false },
  { to: '/nutrition', label: 'Питание', Icon: Salad, end: false },
  { to: '/profile', label: 'Профиль', Icon: User, end: false },
];

export function BottomNav() {
  return (
    <nav
      aria-label="Основная навигация"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-md px-3 pb-[calc(env(safe-area-inset-bottom,0px)+0.5rem)]"
    >
      <div className="glass-card flex items-center justify-around rounded-[28px] px-1 py-1.5 shadow-[0_-10px_44px_rgba(0,0,0,0.45)]">
        {ITEMS.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `tap flex min-w-14 flex-col items-center gap-0.5 rounded-3xl px-2.5 py-2 text-[11px] font-semibold transition ${
                isActive ? 'text-ink' : 'text-muted hover:text-ink'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={21}
                  strokeWidth={isActive ? 2.2 : 1.7}
                  className={isActive ? 'text-cyan' : ''}
                />
                <span>{label}</span>
                <span
                  className={`h-0.5 w-5 rounded-full transition ${
                    isActive ? 'bg-accent-gradient' : 'bg-transparent'
                  }`}
                />
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
