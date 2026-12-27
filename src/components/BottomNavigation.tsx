import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Scale, Book, Calculator, BookOpen, type LucideIcon } from 'lucide-react';
import { CurrentSection } from './CurrentSection';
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
    label: 'Ruoka',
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
  const [previousTab, setPreviousTab] = useState<string>();

  const isActive = (path: string) => {
    if (path === '/puppy-book' && location.pathname === '/puppy-book-landing') return true;
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const handleTabClick = (tabLabel: string) => {
    // Track tab change
    trackTabChanged(tabLabel, previousTab);
    setPreviousTab(tabLabel);
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bottom-tabs border-t md:hidden"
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
                'relative flex min-h-[56px] touch-target flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500/60 focus-visible:ring-offset-2 active:bg-stone-100',
                active
                  ? 'text-terracotta-600'
                  : 'text-stone-600 hover:text-terracotta-500',
              )}
              aria-label={item.ariaLabel}
              aria-current={active ? 'page' : undefined}
            >
              {active && <CurrentSection bar="mobile" />}
              <div className="relative">
                <Icon className="h-5 w-5" aria-hidden="true" />
                {badge && (
                  <span className="tab-badge" aria-label={`${badge} uutta`}>
                    {typeof badge === 'number' && badge > 99 ? '99+' : badge}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
