import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Scale, Book, Calculator, BookOpen, type LucideIcon } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { trackTabChanged } from '@/utils/analytics';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  ariaLabel: string;
  badge?: number | string;
}

const navItems: NavItem[] = [
  {
    href: '/',
    label: 'Koti',
    icon: Home,
    ariaLabel: 'Siirry etusivulle',
  },
  {
    href: '/weight-tracker',
    label: 'Paino',
    icon: Scale,
    ariaLabel: 'Siirry painonseurantaan',
  },
  {
    href: '/calculator',
    label: 'Laskuri',
    icon: Calculator,
    ariaLabel: 'Siirry ruokalaskuriin',
  },
  {
    href: '/puppy-book',
    label: 'Kirja',
    icon: Book,
    ariaLabel: 'Siirry pentukirjaan',
  },
  {
    href: '/guides',
    label: 'Oppaat',
    icon: BookOpen,
    ariaLabel: 'Siirry oppaisiin',
  },
];

interface BottomNavigationProps {
  bookPath: '/puppy-book' | '/puppy-book-landing';
  badges?: Record<string, number | string>;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({ bookPath, badges = {} }) => {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const [previousTab, setPreviousTab] = useState<string>();

  const isActive = (path: string) => {
    if (path === '/puppy-book' && location.pathname === '/puppy-book-landing') return true;
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const handleTabClick = (tabLabel: string) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }

    // Track tab change
    trackTabChanged(tabLabel, previousTab);
    setPreviousTab(tabLabel);
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-stone-200/50 bg-white/95 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label="Alapalkin navigaatio"
    >
      <div className="grid grid-cols-5 items-center">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          const badge = badges[item.href];
          const href = item.href === '/puppy-book' ? bookPath : item.href;

          return (
            <Link
              key={item.href}
              to={href}
              onClick={() => handleTabClick(item.label)}
              className={cn(
                'relative flex min-h-[56px] touch-target flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500/60 focus-visible:ring-offset-2 active:bg-stone-100 active:scale-95',
                active
                  ? 'text-terracotta-600'
                  : 'text-stone-600 hover:text-terracotta-500',
              )}
              aria-label={item.ariaLabel}
              aria-current={active ? 'page' : undefined}
            >
              {active && (
                <span
                  aria-hidden="true"
                  data-active-indicator
                  className="pointer-events-none absolute left-1/2 top-0 h-1 w-10 -translate-x-1/2 rounded-full bg-terracotta-500"
                />
              )}
              <div className="relative">
                <motion.div
                  animate={{
                    scale: active && !reduceMotion ? 1.1 : 1,
                    rotate: active && !reduceMotion ? [0, -10, 10, 0] : 0,
                  }}
                  transition={{
                    scale: { type: "spring", stiffness: 400, damping: 17 },
                    rotate: { duration: 0.3 }
                  }}
                >
                  <Icon
                    className="h-5 w-5 transition-all duration-200"
                    aria-hidden={true}
                  />
                </motion.div>

                {/* Badge indicator */}
                <AnimatePresence>
                  {badge && (
                    <motion.span
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 25 }}
                      className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-md"
                      aria-label={`${badge} uutta`}
                    >
                      {typeof badge === 'number' && badge > 99 ? '99+' : badge}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <motion.span
                className="transition-all"
                animate={{
                  fontWeight: active ? 600 : 500,
                  scale: active && !reduceMotion ? 1.05 : 1
                }}
                transition={{ duration: 0.2 }}
              >
                {item.label}
              </motion.span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
