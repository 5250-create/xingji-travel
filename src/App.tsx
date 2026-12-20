import { Navigate, Route, Routes } from 'react-router-dom';
import TravelerFX from '@/components/layout/TravelerFX';
import Layout from '@/components/layout/Layout';
import HomePage from './pages/HomePage';
import MapPage from './pages/MapPage';
import IntroPage from './pages/IntroPage';
import SpotsPage from './pages/SpotsPage';
import SpotDetailPage from './pages/SpotDetailPage';
import NotesPage from './pages/NotesPage';
import NoteDetailPage from './pages/NoteDetailPage';
import PlanPage from './pages/PlanPage';
import MePage from './pages/MePage';
import PayPage from './pages/PayPage';
import PayReturnPage from './pages/PayReturnPage';
import OrdersPage from './pages/OrdersPage';
import NotFoundPage from './pages/NotFoundPage';

/**
 * 路由表
 * /intro 开场交互动画（拉绳 → 粒子地球 → 旋转定位中国 → 手绘地图展开），独立于 Layout
 *        每次打开网页都会进入此页完整播放，不可跳过（/ 强制重定向到 /intro）
 * /map   手绘地图导航主页（含撕拉片面板）
 * 其余业务页面统一套在 Layout（顶栏 + 移动端底部导航）内
 */
export default function App() {
  return (
    <>
      {/* 全站旅行者特效：脚印鼠标指针 + 脚印拖尾 + 装扮弹窗（首次进入自动弹出一次） */}
      <TravelerFX />
      <Routes>
      {/* 每次打开网页必须完整执行开场动画：根路径强制重定向 */}
      <Route path="/" element={<Navigate to="/intro" replace />} />
      <Route path="/intro" element={<IntroPage />} />

      <Route element={<Layout />}>
        <Route path="/home" element={<HomePage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/spots" element={<SpotsPage />} />
        <Route path="/spots/:id" element={<SpotDetailPage />} />
        <Route path="/notes" element={<NotesPage />} />
        <Route path="/notes/:id" element={<NoteDetailPage />} />
        <Route path="/plan" element={<PlanPage />} />
        <Route path="/me" element={<MePage />} />
        {/* 支付：/pay 收银台 · /pay/return 支付宝同步回跳（.env 的 ALIPAY_RETURN_URL 指向它） */}
        <Route path="/pay" element={<PayPage />} />
        <Route path="/pay/return" element={<PayReturnPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      </Routes>
    </>
  );
}
