import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import BrandMark from '../BrandMark/BrandMark';
import './Footer.css';

const footerGroups = [
  {
    title: '探索',
    links: [
      { path: '/', label: '首頁' },
      { path: '/explore', label: '海洋深度探索' },
      { path: '/species', label: '海洋生物圖鑑' },
      { path: '/3d-models', label: '3D 模型圖鑑' },
      { path: '/ar', label: 'AR 體驗' },
    ],
  },
  {
    title: '研究與學習',
    links: [
      { path: '/simulation', label: '生態模擬' },
      { path: '/ai', label: 'AI 科普助手' },
    ],
  },
];

const Footer = () => {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Link to="/" className="footer__brand-link" aria-label="OceanLens 首頁">
            <BrandMark size={44} />
            <span className="footer__brand-copy">
              <span className="footer__title">OceanLens</span>
              <span className="footer__subtitle">海洋透視鏡</span>
            </span>
          </Link>
          <p className="footer__tagline">讓不能潛水的人，也能探索海洋。</p>
          <p className="footer__description">Interactive Ocean Exploration Platform</p>
        </div>

        {footerGroups.map((group) => (
          <div className="footer__links" key={group.title}>
            <h2 className="footer__heading">{group.title}</h2>
            <ul className="footer__nav">
              {group.links.map((link) => (
                <li key={link.path}>
                  <Link to={link.path} className="footer__link">
                    {link.label}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="footer__aside">
          <span className="footer__aside-label">A clearer view of the ocean</span>
          <p>互動探索、海洋科學與資料視覺化，在同一個地方發生。</p>
          <Link to="/explore" className="footer__cta">
            開始探索
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="footer__bottom">
          <p className="footer__copyright">© {year} OceanLens. All rights reserved.</p>
          <p className="footer__note">海洋科普內容僅供學習參考 · 模型授權依物種頁標示</p>
          <button type="button" className="footer__top" onClick={scrollToTop} aria-label="回到頁面頂端">
            回到頂端
            <ArrowUp size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
