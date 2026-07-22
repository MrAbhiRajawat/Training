import { useState } from 'react';
import { NavLink } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, Book, Users, Repeat, FileBarChart, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

export const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Books', path: '/books', icon: Book },
    { name: 'Members', path: '/members', icon: Users, roles: ['admin', 'librarian'] },
    { name: 'Transactions', path: '/transactions', icon: Repeat },
    { name: 'Reports', path: '/reports', icon: FileBarChart, roles: ['admin', 'librarian'] },
  ];

  const filteredNav = navItems.filter(item => 
    !item.roles || (user && item.roles.includes(user.role))
  );

  return (
    <motion.div 
      initial={{ width: 240 }}
      animate={{ width: collapsed ? 80 : 240 }}
      className="h-full bg-card border-r border-border flex flex-col relative z-20"
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-border">
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="font-bold text-xl text-primary truncate"
            >
              Library MS
            </motion.div>
          )}
        </AnimatePresence>
        
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className={cn("p-1.5 rounded-md bg-secondary/20 text-secondary hover:bg-secondary/30 transition-colors", collapsed && "mx-auto")}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-2">
        {filteredNav.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group relative",
                isActive 
                  ? "bg-primary text-primary-foreground" 
                  : "text-muted-foreground hover:bg-secondary/10 hover:text-foreground"
              )
            }
          >
            <item.icon size={20} className="shrink-0" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  className="whitespace-nowrap overflow-hidden text-sm font-medium"
                >
                  {item.name}
                </motion.span>
              )}
            </AnimatePresence>
            {collapsed && (
               <div className="absolute left-14 px-2 py-1 bg-popover text-popover-foreground rounded-md shadow-md text-xs opacity-0 group-hover:opacity-100 pointer-events-none z-50 whitespace-nowrap transition-opacity">
                 {item.name}
               </div>
            )}
          </NavLink>
        ))}
      </div>
    </motion.div>
  );
};
