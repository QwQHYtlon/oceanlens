import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  Lightbulb,
  Play,
  Smartphone,
  Users,
  Waves,
} from 'lucide-react';
import BrandMark from '../components/BrandMark/BrandMark';
import Button from '../components/Button/Button';
import SectionTitle from '../components/SectionTitle/SectionTitle';
import OceanAiMark from '../components/OceanAiMark/OceanAiMark';
import Loading3D from '../components/3d/Loading3D';
import Fallback3D from '../components/3d/Fallback3D';
import ErrorBoundary from '../components/ErrorBoundary/ErrorBoundary';
import { oceanData } from '../data/oceanData';
import { oceanFacts } from '../data/oceanFacts';
import { simulationData } from '../data/simulationData';
import useDocumentTitle from '../hooks/useDocumentTitle';
import humpbackImage from '../assets/home/humpback-whale.jpg';
import humpbackMobileImage from '../assets/home/humpback-whale-mobile.jpg';
import './Home.css';

const MarineCreatureViewer = lazy(() => import('../components/3d/MarineCreatureViewer'));
const FeaturedSpecies = lazy(() => import('../components/FeaturedSpecies/FeaturedSpecies'));

const HERO_PARTICLES = [
  { left: '5%', top: '78%', size: 3, duration: 19, delay: -7 },
  { left: '14%', top: '58%', size: 2, duration: 16, delay: -11 },
  { left: '29%', top: '86%', size: 4, duration: 23, delay: -3 },
  { left: '45%', top: '68%', size: 2, duration: 18, delay: -13 },
  { left: '59%', top: '82%', size: 3, duration: 21, delay: -5 },
  { left: '70%', top: '47%', size: 2, duration: 15, delay: -9 },
  { left: '82%', top: '73%', size: 4, duration: 25, delay: -17 },
  { left: '93%', top: '61%', size: 2, duration: 17, delay: -2 },
];

const heroSpecies = {
  id: 'humpback-whale',
  name: '座頭鯨',
  englishName: 'Humpback Whale',
  depth: '0-300m',
};
const maxDepth = Math.max(...oceanData.depths.map((depth) => depth.depth));
const initialMetrics = simulationData.calculate(
  simulationData.initial.temperature,
  simulationData.initial.pollution,
  simulationData.initial.plastic,
);

const stats = [
  {
    value: oceanData.coverage.percentage,
    unit: '%',
    label: '地球表面被海洋覆蓋',
    description: oceanData.coverage.description,
  },
  {
    value: oceanData.unexplored.percentage,
    unit: '%+',
    label: '海洋仍未被充分探索',
    description: oceanData.unexplored.description,
  },
  {
    value: oceanFacts.speciesCount,
    unit: '種',
    label: '海洋生物收錄於圖鑑',
    description: `其中 ${oceanFacts.modeledCount} 種配備可旋轉的 3D 模型，可依分類、海域與深度分層探索。`,
  },
  {
    value: maxDepth.toLocaleString('en-US'),
    unit: 'm',
    label: '已知海洋最深處',
    description: '馬里亞納海溝・挑戰者深淵，光線無法抵達的極端環境。',
  },
];

const coreFeatures = [
  {
    id: 'explore',
    number: '01',
    path: '/explore',
    title: '3D Ocean Exploration',
    chinese: '3D 海洋探索',
    description: `潛入 ${oceanData.depths.length} 個深度站點，從透光表層到 ${maxDepth.toLocaleString('en-US')} 公尺的挑戰者深淵，觀察光線、壓力與生物的變化。`,
    meta: `${oceanData.depths.length} 個深度站點 · Live 3D`,
    cta: '開始下潛',
    tone: 'reef',
    icon: Compass,
    art: 'explore',
  },
  {
    id: 'ar',
    number: '02',
    path: '/ar',
    title: 'WebAR Experience',
    chinese: 'WebAR 體驗',
    description: '把精選海洋生物放進你的空間。旋轉、縮放，從每個角度近距離觀察牠，讓海洋不再只隔著一層螢幕。',
    meta: '8th Wall SLAM · 手機與平板',
    cta: '走進 AR',
    tone: 'sonar',
    icon: Smartphone,
    art: 'ar',
  },
  {
    id: 'ai',
    number: '03',
    path: '/ai',
    title: 'AI Marine Assistant',
    chinese: 'AI 海洋助手',
    description: '海洋知識限定的 DeepSeek 助手，從深海生物到氣候變遷，陪你一步步把問題問得更深。',
    meta: '海洋知識限定 · 示範模式可試用',
    cta: '開始對話',
    tone: 'mind',
    icon: null,
    art: 'ai',
  },
  {
    id: 'simulation',
    number: '04',
    path: '/simulation',
    title: 'Ecosystem Simulation',
    chinese: '生態模擬',
    description: '調整水溫、污染與塑膠，立即看見珊瑚、生物多樣性與魚群如何回應。每一個變數，都是一條理解海洋壓力的線索。',
    meta: '3 個變數 · 4 組即時反應曲線',
    cta: '進入實驗室',
    tone: 'lab',
    icon: Activity,
    art: 'simulation',
  },
];

const aboutUses = [
  {
    icon: BookOpen,
    title: '課堂共學',
    description: '用 3D 場景與即時模擬，把課本上的名詞變成可以一起討論的畫面。',
  },
  {
    icon: Lightbulb,
    title: '自主探究',
    description: `從 ${oceanFacts.speciesCount} 種生物圖鑑到 AI 問答，讓每一個好奇心都能找到下一條線索。`,
  },
  {
    icon: Users,
    title: '科普展示',
    description: '用 AR 與互動體驗，讓海洋議題在博物館、教室與家中都更容易被看見。',
  },
];

// The home hero 3D whale is the most expensive asset on the landing page
// (Three.js + WebGL + GLB). Phones and reduced-motion users get a static
// poster first and can opt in to the interactive model; desktop autoloads it.
const canAutoLoadHero3D = () => {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.connection?.saveData) return false;
  return !window.matchMedia('(max-width: 768px)').matches;
};

const Home = () => {
  useDocumentTitle('');
  const reduceMotion = useReducedMotion();
  const [loadHero3D, setLoadHero3D] = useState(canAutoLoadHero3D);

  const fadeUp = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <div className="home">
      {/* 1. HERO */}
      <section className="home-hero" aria-labelledby="home-hero-title">
        <div className="home-hero__bg" aria-hidden="true">
          {/* Decorative CSS background: discoverable from the stylesheet (not
              a JS import) and paint-only, so it does not become the LCP image. */}
          <div className="home-hero__bg-image" />
          <div className="home-hero__shade" />
          <div className="home-hero__rays" />
          <div className="home-hero__particles">
            {HERO_PARTICLES.map((particle, index) => (
              <span
                key={index}
                className="home-hero__particle"
                style={{
                  left: particle.left,
                  top: particle.top,
                  width: `${particle.size}px`,
                  height: `${particle.size}px`,
                  animationDuration: `${particle.duration}s`,
                  animationDelay: `${particle.delay}s`,
                }}
              />
            ))}
          </div>
        </div>

        <div className="container home-hero__inner">
          <div className="home-hero__copy">
            <motion.div className="home-hero__brand" {...fadeUp(0)}>
              <BrandMark size={46} />
              <span className="home-hero__brand-copy">
                <strong>OceanLens</strong>
                <small>海洋透視鏡 · Interactive Ocean Exploration</small>
              </span>
            </motion.div>

            <motion.h1 className="home-hero__title" id="home-hero-title" {...fadeUp(0.06)}>
              <span>探索未知的</span>
              <span className="home-hero__title-accent">海洋世界</span>
            </motion.h1>

            <motion.p className="home-hero__subtitle" {...fadeUp(0.12)}>
              透過 3D、AR 與 AI 科技，重新認識海洋生命。
            </motion.p>

            <motion.p className="home-hero__motto" {...fadeUp(0.16)}>
              讓不能潛水的人，也能探索海洋。
            </motion.p>

            <motion.div className="home-hero__actions" {...fadeUp(0.2)}>
              <Button to="/explore" variant="primary" size="large">
                開始探索
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button href="#about" variant="secondary" size="large">
                認識 OceanLens
                <ArrowDown size={17} aria-hidden="true" />
              </Button>
            </motion.div>
          </div>

          <motion.div className="home-hero__stage" {...fadeUp(0.12)}>
            <div className="home-hero__stage-hud">
              <span className="home-hero__stage-label">
                Specimen 01 · {loadHero3D ? '3D' : 'Preview'}
              </span>
              <span className="home-hero__stage-live">
                <span aria-hidden="true" />
                {loadHero3D ? 'Live' : 'Lite'}
              </span>
            </div>

            <div className="home-hero__stage-aura" aria-hidden="true" />
            <div className="home-hero__stage-rings" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>

            <div className="home-hero__stage-viewer">
              {loadHero3D ? (
                <ErrorBoundary
                  fallback={({ reset }) => (
                    <Fallback3D
                      message="3D 座頭鯨暫時無法載入，請再試一次。"
                      onRetry={reset}
                    />
                  )}
                >
                  <Suspense
                    fallback={
                      <div className="home-hero__stage-loading">
                        <Loading3D message="正在載入座頭鯨 3D 模型…" />
                      </div>
                    }
                  >
                    <MarineCreatureViewer
                      speciesId={heroSpecies.id}
                      creatureType="whale"
                      variant="hero"
                    />
                  </Suspense>
                </ErrorBoundary>
              ) : (
                <div className="home-hero__stage-poster">
                  <img
                    className="home-hero__stage-poster-image"
                    src={humpbackMobileImage}
                    alt="座頭鯨在深藍海水中游動的靜態預覽"
                    fetchPriority="high"
                    decoding="async"
                  />
                  <button
                    type="button"
                    className="home-hero__stage-load"
                    onClick={() => setLoadHero3D(true)}
                  >
                    <Play size={15} aria-hidden="true" />
                    載入互動 3D 模型
                  </button>
                  <p className="home-hero__stage-poster-note">
                    此裝置預設使用輕量預覽，避免下載 3D 引擎拖慢首頁。
                  </p>
                </div>
              )}
            </div>

            <div className="home-hero__stage-meta">
              <div>
                <span>{heroSpecies.englishName}</span>
                <strong>{heroSpecies.name} <em>{heroSpecies.depth}</em></strong>
              </div>
              <span className="home-hero__stage-hint">
                {loadHero3D ? '拖曳旋轉 · 滾輪／雙指縮放' : '輕量預覽 · 可載入 3D'}
              </span>
            </div>
          </motion.div>
        </div>

        <a className="home-hero__scroll" href="#stats" aria-label="向下探索海洋統計">
          <span>向下探索</span>
          <ArrowDown size={15} aria-hidden="true" />
        </a>
      </section>

      {/* 2. OCEAN STATISTICS */}
      <section className="home-stats" id="stats" aria-label="海洋統計">
        <div className="container">
          <SectionTitle
            eyebrow="Ocean statistics"
            title="海洋，比想像中更大。"
            subtitle="從海洋覆蓋率到已知最深處，用四個有根據的數字，建立你對這片藍色星球的尺度感。"
            align="left"
          />

          <ul className="home-stats__grid">
            {stats.map((stat, index) => (
              <li className="home-stats__item" key={stat.label}>
                <div className="home-stats__index" aria-hidden="true">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <i />
                </div>
                <div className="home-stats__figure">
                  <strong>{stat.value}</strong>
                  <span>{stat.unit}</span>
                </div>
                <h3 className="home-stats__label">{stat.label}</h3>
                <p className="home-stats__desc">{stat.description}</p>
              </li>
            ))}
          </ul>

          <p className="home-stats__source">
            資料依據 OceanLens 海洋科普資料集；探索比例為既有海洋科普資料的整體估計。
          </p>
        </div>
      </section>

      {/* 3. CORE FEATURES */}
      <section className="home-features" id="features" aria-label="核心功能">
        <div className="container">
          <SectionTitle
            eyebrow="Core features"
            title="四種方式，走進同一片海。"
            subtitle="從第一人稱探索到科學模擬，四個入口，一個共同的目標：讓海洋變得可以理解、可以感受。"
            align="left"
          />

          <div className="home-features__grid">
            {coreFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.id}
                  to={feature.path}
                  className={`home-features__card home-features__card--${feature.tone}`}
                >
                  <div className="home-features__card-head">
                    <span className="home-features__icon" aria-hidden="true">
                      {Icon ? <Icon size={24} strokeWidth={1.65} /> : <OceanAiMark size={44} />}
                    </span>
                    <span className="home-features__number" aria-hidden="true">
                      {feature.number}
                    </span>
                  </div>

                  <div className="home-features__card-copy">
                    <span className="home-features__kicker">{feature.chinese}</span>
                    <h3 className="home-features__title">{feature.title}</h3>
                    <p className="home-features__desc">{feature.description}</p>
                  </div>

                  <div className={`home-features__art home-features__art--${feature.art}`} aria-hidden="true">
                    {feature.art === 'explore' && (
                      <div className="home-features__depth-scale">
                        {oceanData.depths.map((depth) => (
                          <span key={depth.depth} style={{ '--zone-color': depth.color }}>
                            <i />
                            {depth.depth === 0 || depth.depth === 200 ? (
                              <small>{depth.depth.toLocaleString('en-US')}m</small>
                            ) : null}
                          </span>
                        ))}
                      </div>
                    )}
                    {feature.art === 'ar' && (
                      <div className="home-features__sonar">
                        <span />
                        <span />
                        <span />
                        <i />
                      </div>
                    )}
                    {feature.art === 'ai' && <OceanAiMark size={176} className="home-features__ai-mark" />}
                    {feature.art === 'simulation' && (
                      <div className="home-features__mini-bars">
                        {[
                          { label: '珊瑚', value: initialMetrics.coralHealth, tone: 'mint' },
                          { label: '多樣性', value: initialMetrics.biodiversity, tone: 'sand' },
                          { label: '魚群', value: initialMetrics.fishPopulation, tone: 'coral' },
                        ].map((metric) => (
                          <div key={metric.label} className="home-features__mini-bar">
                            <span>{metric.label}</span>
                            <div>
                              <i
                                className={`home-features__mini-fill home-features__mini-fill--${metric.tone}`}
                                style={{ width: `${metric.value}%` }}
                              />
                            </div>
                            <strong>{metric.value}%</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="home-features__card-foot">
                    <span className="home-features__meta">{feature.meta}</span>
                    <span className="home-features__link">
                      {feature.cta}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. FEATURED SPECIES */}
      <Suspense
        fallback={
          <section className="home-species" aria-label="精選海洋生物載入中">
            <div className="container">
              <p className="sr-only" role="status">正在整理精選海洋生物…</p>
              <div className="home-species__loading" aria-hidden="true">
                {Array.from({ length: 6 }).map((_, index) => (
                  <span key={index} className="home-species__skeleton" />
                ))}
              </div>
            </div>
          </section>
        }
      >
        <FeaturedSpecies />
      </Suspense>

      {/* 5. OCEANLENS INTRODUCTION */}
      <section className="home-about" id="about" aria-label="關於 OceanLens">
        <div className="container home-about__grid">
          <figure className="home-about__media">
            <img
              className="home-about__media-image"
              src={humpbackImage}
              alt="一頭座頭鯨在深藍海水中游動"
              loading="lazy"
              decoding="async"
              onError={(event) => {
                event.currentTarget.style.display = 'none';
              }}
            />
            <div className="home-about__media-shade" aria-hidden="true" />
            <figcaption className="home-about__caption">
              <span className="home-about__caption-kicker">Field note · 太平洋</span>
              <strong>座頭鯨 <em>Humpback Whale</em></strong>
              <small>Photo: E. Lyman / HIHWNMS / NOAA</small>
            </figcaption>
          </figure>

          <div className="home-about__copy">
            <span className="eyebrow home-about__eyebrow">OceanLens introduction</span>
            <h2 className="home-about__title">
              <span>讓不能潛水的人，</span>
              <span className="home-about__title-accent">也能探索海洋。</span>
            </h2>

            <p className="home-about__lead">
              OceanLens 是一個為海洋教育而生的互動探索平台。我們相信，理解海洋最好的方式，不是背下更多名詞，而是親眼看見、親手操作，然後問出下一個問題。
            </p>
            <p className="home-about__text">
              從 3D 深度探索、WebAR 觀察，到生態模擬與 AI 問答，所有內容都圍繞同一個目標：把抽象的海洋科學，變成人人都能進入的直覺體驗。
            </p>

            <ul className="home-about__uses" aria-label="OceanLens 的教育用途">
              {aboutUses.map(({ icon: Icon, title, description }) => (
                <li key={title} className="home-about__use">
                  <span className="home-about__use-icon" aria-hidden="true">
                    <Icon size={18} strokeWidth={1.7} />
                  </span>
                  <div>
                    <strong>{title}</strong>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="home-about__footer">
              <span className="home-about__footer-label">
                <Waves size={14} aria-hidden="true" />
                Interactive Ocean Exploration Platform
              </span>
              <Button to="/explore" variant="primary" size="medium">
                開始探索
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
