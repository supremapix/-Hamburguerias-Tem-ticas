import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HelmetProvider } from 'react-helmet-async';
import Header from './components/Header';
import MobileMenu from './components/MobileMenu';
import Hero from './components/Hero';
import HolidayHours from './components/HolidayHours';
import TravelGuidePage from './components/pages/TravelGuide';
import { TRAVEL_HUB, getTravelGuide } from './travelGuides';
import AgendaSection from './components/AgendaSection';
import MenuSection from './components/MenuSection';
import FAQSection from './components/FAQSection';
import InstagramFeed from './components/InstagramFeed';
import Footer from './components/Footer';
import { SupremaCredit } from './components/SupremaCredit';
import BackToTop from './components/BackToTop';
import ShareButton from './components/ShareButton';
import EnhancedSEO from './components/EnhancedSEO';
import Celebration from './components/Celebration';
import BurgerFilmsAnalytics from './components/BurgerFilmsAnalytics';
import ButtonEffectsEngine from './components/ButtonEffectsEngine';

// Import newly created page components
import QuemSomos from './components/pages/QuemSomos';
import Contato from './components/pages/Contato';
import UnidadeAlfredo from './components/pages/UnidadeAlfredo';
import UnidadeEugenio from './components/pages/UnidadeEugenio';
import Sitemap from './components/pages/Sitemap';
import CardapioImprimir from './components/pages/CardapioImprimir';
import Blog from './components/pages/Blog';
import {getBlogPostForView} from './blogArticles';
import NotFound from './components/pages/NotFound';

// Import newly created neighborhood pages
import BairroCentro from './components/pages/BairroCentro';
import BairroArmacao from './components/pages/BairroArmacao';
import BairroPraiaGrande from './components/pages/BairroPraiaGrande';
import BairroGravata from './components/pages/BairroGravata';
import BairroSantaLidia from './components/pages/BairroSantaLidia';
import BairroSaoCristovao from './components/pages/BairroSaoCristovao';
import BairroSaoMiguel from './components/pages/BairroSaoMiguel';

type ViewType = 
  | 'home' 
  | 'quem-somos' 
  | 'contato' 
  | 'unidade-alfredo' 
  | 'unidade-eugenio' 
  | 'sitemap'
  | 'cardapio-imprimir'
  | 'bairro-centro'
  | 'bairro-armacao'
  | 'bairro-praia-grande'
  | 'bairro-gravata'
  | 'bairro-santa-lidia'
  | 'bairro-sao-cristovao'
  | 'bairro-sao-miguel'
  | 'blog'
  | `blog/${string}`
  | 'guia-beto-carrero'
  | `guia-beto-carrero/de-${string}`
  | 'praia-alegre-penha'
  | 'nossa-senhora-de-fatima-penha'
  | 'sao-francisco-de-assis-penha'
  | 'sao-nicolau-penha'
  | 'not-found';

const getInitialView = (): ViewType => {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.replace(/^\/|\/$/g, ''); // strip leading/trailing slashes
  if (!path) return 'home';

  const validViews: ViewType[] = [
    'home', 'quem-somos', 'contato', 'unidade-alfredo', 'unidade-eugenio', 'sitemap', 'cardapio-imprimir',
    'bairro-centro', 'bairro-armacao', 'bairro-praia-grande', 'bairro-gravata', 
    'bairro-santa-lidia', 'bairro-sao-cristovao', 'bairro-sao-miguel', 'blog', 'not-found'
  ];

  if (validViews.includes(path as ViewType) || getBlogPostForView(path) || path === TRAVEL_HUB || getTravelGuide(path)) {
    return path as ViewType;
  }
  return 'not-found';
};

export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentView, setCurrentView] = useState<ViewType>(getInitialView);

  const guide = getTravelGuide(currentView);

  // Links to the public agenda keep the same fragment before and after mounting.
  useEffect(() => {
    const fragment = window.location.hash;
    if (currentView !== 'home' || !['#agenda', '#karate-burgers'].includes(fragment)) return;
    const frame = window.requestAnimationFrame(() => document.getElementById(fragment.slice(1))?.scrollIntoView({ block: 'start' }));
    return () => window.cancelAnimationFrame(frame);
  }, [currentView]);

  // Sync state with back/forward history buttons
  useEffect(() => {
    const handlePopState = () => {
      setCurrentView(getInitialView());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleOpenMobileMenu = () => {
    setIsMobileMenuOpen(true);
  };

  const handleCloseMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  // Safe navigation that updates the HTML5 history path for SPA route fidelity
  const handleNavigate = (view: ViewType) => {
    setCurrentView(view);
    if (typeof window !== 'undefined') {
      const newPath = view === 'home' ? '/' : `/${view}`;
      window.history.pushState(null, '', newPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <HelmetProvider>
      <div className="relative min-h-screen bg-bf-cream text-bf-black overflow-x-hidden flex flex-col justify-between">
        
        {/* Central Enhanced SEO component handling metadata, JSON-LD schemas & service worker */}
        <EnhancedSEO view={currentView} />

        {/* Sticky Header with navigation handler */}
        <Header 
          onOpenMobileMenu={handleOpenMobileMenu} 
          isMobileMenuOpen={isMobileMenuOpen} 
          onNavigate={handleNavigate}
        />

        {/* Mobile Menu ClipPath overlay */}
        <MobileMenu 
          isOpen={isMobileMenuOpen} 
          onClose={handleCloseMobileMenu} 
          onNavigate={handleNavigate}
        />

        {/* Main Content Area with Page Router */}
        <main className="flex-grow">
          <AnimatePresence mode="wait">
            {currentView === 'home' && (
              <motion.div
                key="home"
                initial={false}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {/* Hero Section */}
                <Hero />
                <HolidayHours menuOpen={isMobileMenuOpen} />

                {/* Menu listing section */}
                <MenuSection />

                {/* Weekly Agenda digital flyer card */}
                <AgendaSection />

                {/* Internal links: blog, unidades e guias (plano de crescimento 09/12) */}
                <section aria-label="Explore a Burger Films" className="mx-auto w-full max-w-6xl px-4 py-10">
                  <h2 className="mb-2 text-center font-display text-2xl uppercase text-bf-black md:text-3xl">Onde comer em Penha depois do Beto Carrero?</h2>
                  <p className="mx-auto mb-6 max-w-2xl text-center text-sm text-gray-700 md:text-base">A Burger Films é a hamburgueria temática de cinema de Penha–SC, com duas unidades na Armação. Escolha por onde começar:</p>
                  <nav className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <a href="/blog/onde-comer-em-penha-a-noite-depois-do-beto-carrero" className="flex min-h-14 items-center justify-center rounded-2xl border-2 border-bf-black bg-bf-yellow px-4 py-3 text-center font-bold text-bf-black shadow-[3px_3px_0_#1a1a1a]">Onde comer à noite em Penha</a>
                    <a href="/unidade-alfredo" className="flex min-h-14 items-center justify-center rounded-2xl border-2 border-bf-black bg-bf-white px-4 py-3 text-center font-bold text-bf-black shadow-[3px_3px_0_#1a1a1a]">Unidade Alfredo Brunetti, 631</a>
                    <a href="/unidade-eugenio" className="flex min-h-14 items-center justify-center rounded-2xl border-2 border-bf-black bg-bf-white px-4 py-3 text-center font-bold text-bf-black shadow-[3px_3px_0_#1a1a1a]">Unidade Eugênio Krause, 3045</a>
                    <a href="/guia-beto-carrero" className="flex min-h-14 items-center justify-center rounded-2xl border-2 border-bf-black bg-bf-white px-4 py-3 text-center font-bold text-bf-black shadow-[3px_3px_0_#1a1a1a]">Guia do Beto Carrero</a>
                    <a href="/blog" className="flex min-h-14 items-center justify-center rounded-2xl border-2 border-bf-black bg-bf-white px-4 py-3 text-center font-bold text-bf-black shadow-[3px_3px_0_#1a1a1a] sm:col-span-2 lg:col-span-4">Blog: novidades e guias de Penha</a>
                  </nav>
                </section>

                {/* FAQ Section */}
                <FAQSection />

                {/* Instagram Feed Section */}
                <InstagramFeed />
              </motion.div>
            )}

            {currentView === 'quem-somos' && (
              <QuemSomos key="quem-somos" onNavigate={handleNavigate} />
            )}

            {currentView === 'contato' && (
              <Contato key="contato" onNavigate={handleNavigate} />
            )}

            {currentView === 'unidade-alfredo' && (
              <UnidadeAlfredo key="unidade-alfredo" onNavigate={handleNavigate} />
            )}

            {currentView === 'unidade-eugenio' && (
              <UnidadeEugenio key="unidade-eugenio" onNavigate={handleNavigate} />
            )}

            {currentView === 'sitemap' && (
              <Sitemap key="sitemap" onNavigate={handleNavigate} />
            )}

            {currentView === 'cardapio-imprimir' && (
              <CardapioImprimir key="cardapio-imprimir" onNavigate={handleNavigate} />
            )}

            {(currentView === 'blog' || currentView.startsWith('blog/')) && (
              <Blog key={currentView} initialSlug={currentView==='blog'?new URLSearchParams(window.location.search).get('post')??undefined:currentView.slice(5)} onNavigate={handleNavigate} />
            )}

            {(currentView === TRAVEL_HUB || guide) && (
              <TravelGuidePage key={currentView} guide={guide} />
            )}

            {currentView === 'not-found' && (
              <NotFound key="not-found" onNavigate={handleNavigate} />
            )}

            {/* Neighborhood Pages */}
            {currentView === 'bairro-centro' && (
              <BairroCentro key="bairro-centro" onNavigate={handleNavigate} />
            )}

            {currentView === 'bairro-armacao' && (
              <BairroArmacao key="bairro-armacao" onNavigate={handleNavigate} />
            )}

            {currentView === 'bairro-praia-grande' && (
              <BairroPraiaGrande key="bairro-praia-grande" onNavigate={handleNavigate} />
            )}

            {currentView === 'bairro-gravata' && (
              <BairroGravata key="bairro-gravata" onNavigate={handleNavigate} />
            )}

            {currentView === 'bairro-santa-lidia' && (
              <BairroSantaLidia key="bairro-santa-lidia" onNavigate={handleNavigate} />
            )}

            {currentView === 'bairro-sao-cristovao' && (
              <BairroSaoCristovao key="bairro-sao-cristovao" onNavigate={handleNavigate} />
            )}

            {currentView === 'bairro-sao-miguel' && (
              <BairroSaoMiguel key="bairro-sao-miguel" onNavigate={handleNavigate} />
            )}
          </AnimatePresence>
        </main>

        {/* Footer component shared across all views */}
        <Footer onNavigate={handleNavigate} />

        {/* Suprema Credit Badge persistent on footer */}
        <SupremaCredit />

        {/* Premium BackToTop floating film reel button */}
        <BackToTop />

        {/* Persistent share button on the left side with social media sharing options */}
        <ShareButton />

        {/* Global JavaScript button magnetic/glint/sparkle engine */}
        <ButtonEffectsEngine />

        {/* Global premium order & menu party celebration engine */}
        <Celebration />
        <BurgerFilmsAnalytics />

      </div>
    </HelmetProvider>
  );
}
