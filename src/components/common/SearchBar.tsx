import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useT } from '@/i18n';

/** 顶部搜索框：搜索城市 / 景点，回车或点击跳转景点列表 */
export default function SearchBar({
  defaultValue = '',
  className = '',
}: {
  placeholder?: string;
  defaultValue?: string;
  className?: string;
}) {
  const { t } = useT();
  const [kw, setKw] = useState(defaultValue);
  const navigate = useNavigate();

  const go = () => {
    const q = kw.trim();
    navigate(q ? `/spots?kw=${encodeURIComponent(q)}` : '/spots');
  };

  return (
    <div className={`flex items-center gap-1 rounded-full bg-paper-50 p-1.5 shadow-paper ${className}`}>
      <Search size={18} className="ml-3 shrink-0 text-ink-400" />
      <input
        value={kw}
        onChange={(e) => setKw(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && go()}
        placeholder={t('search.placeholder')}
        className="h-9 min-w-0 flex-1 bg-transparent text-sm text-ink-700 outline-none placeholder:text-ink-400"
      />
      <button
        onClick={go}
        className="h-9 shrink-0 rounded-full bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600 active:scale-95"
      >
        {t('search.button')}
      </button>
    </div>
  );
}
