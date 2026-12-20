import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { BookOpen, Footprints, Heart, Home, Map, Route, User } from 'lucide-react';
import Toast from '@/components/ui/Toast';
import FloatingDock from '@/components/layout/FloatingDock';
import { useT } from '@/i18n';
import { AFDIAN_LINK_PROPS } from '@/config/support';

/** 导航项：桌面顶栏与移动底部栏共用（label 走 i18n key） */
const NAV = [
  { to: '/', key: 'nav.home', icon: Home },
  { to: '/map', key: 'nav.map', icon: Map },
  { to: '/spots', key: 'nav.spots', icon: Footprints },
  { to: '/notes', key: 'nav.notes', icon: BookOpen },
  { to: '/me', key: 'nav.me', icon: User },
] as const;

/** 全局布局：国风顶栏 + 内容 + 移动端底部导航 + 悬浮坞 + Toast */
export default function Layout() {
  const { pathname } = useLocation();
  const { t } = useT();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      {/* 顶栏：纸感半透明 + 手写 LOGO */}
      <header className="sticky top-0 z-40 border-b border-[#e8dcc8]/70 bg-paper-50/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link to="/map" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-2xl bg-gradient-to-br from-jade-400 to-jade-600 text-white shadow-soft">
              <Home size={16} />
            </span>
            <span className="font-hand text-xl font-bold tracking-wide text-ink-700">行迹</span>
            <span className="hidden text-[10px] tracking-widest text-ink-400/70 sm:inline">XINGJI</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map(({ to, key }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `rounded-2xl px-3.5 py-1.5 text-sm font-medium transition ${
                    isActive ? 'bg-jade-50 text-jade-700' : 'text-ink-400 hover:bg-paper-200 hover:text-ink-600'
                  }`
                }
              >
                {t(key)}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/plan"
            className="hidden items-center gap-1.5 rounded-2xl bg-jade-500 px-4 py-2 text-sm font-medium text-white shadow-soft transition hover:bg-jade-600 md:inline-flex"
          >
            <Route size={15} />
            {t('nav.plan')}
          </Link>
        </div>
      </header>

      {/* 内容区 */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-4 md:pb-12">
        <Outlet />
      </main>

      <footer className="hidden border-t border-[#e8dcc8]/70 py-6 text-center text-xs text-ink-400 md:block">
        {t('layout.footer')}
        <span className="mx-2 text-ink-300">·</span>
        <a
          {...AFDIAN_LINK_PROPS}
          className="inline-flex items-center gap-1 text-ink-400 transition-colors hover:text-rose-500"
        >
          <Heart size={12} className="text-rose-400" />
          {t('support.footer')}
        </a>
      </footer>

      {/* 移动端底部导航 */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e8dcc8]/70 bg-paper-50/95 backdrop-blur md:hidden">
        <div className="grid grid-cols-5 pb-[calc(env(safe-area-inset-bottom)+4px)]">
          {NAV.map(({ to, key, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2 text-[11px] transition ${
                  isActive ? 'font-semibold text-jade-600' : 'text-ink-400'
                }`
              }
            >
              <Icon size={20} />
              {t(key)}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* 右下角悬浮坞：音乐 / 形象装扮 / 语言 */}
      <FloatingDock />

      <Toast />
    </div>
  );
}
