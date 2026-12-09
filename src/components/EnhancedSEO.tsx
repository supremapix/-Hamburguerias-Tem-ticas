import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { getPageMetadata } from '../pageMetadata';

interface EnhancedSEOProps {
  view: string;
}

export default function EnhancedSEO({ view }: EnhancedSEOProps) {
  const meta = getPageMetadata(view);

  // Unregister any legacy service worker to ensure real-time preview and updates
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister();
        }
      }).catch(() => {});
    }
  }, []);

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta name="keywords" content={meta.keywords} />
      <meta name="robots" content={view === 'not-found' || view === 'cardapio-imprimir' ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'} />
      {view !== 'not-found' && <link rel="canonical" href={meta.canonicalUrl} />}
      
      {/* Theme Color */}
      <meta name="theme-color" content="#1A1A1A" />

      {/* Open Graph / Facebook / WhatsApp / LinkedIn / Pinterest */}
      <meta property="og:type" content={view.startsWith("blog/")?"article":"website"} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:image" content={meta.ogImage || "https://www.burgerfilms.com.br/burger-films-capa-cinema.jpg"} />
      <meta property="og:image:secure_url" content={meta.ogImage || "https://www.burgerfilms.com.br/burger-films-capa-cinema.jpg"} />
      {!view.startsWith("blog/") && <meta property="og:image:type" content="image/jpeg" />}
      {meta.ogImageWidth && meta.ogImageHeight ? <>
        <meta property="og:image:width" content={String(meta.ogImageWidth)} />
        <meta property="og:image:height" content={String(meta.ogImageHeight)} />
      </> : !view.startsWith("blog/") && <><meta property="og:image:width" content="1376" /><meta property="og:image:height" content="768" /></>}
      <meta property="og:image:alt" content={meta.ogImageAlt || "Burger Films Penha SC — trio de hambúrgueres artesanais em brioche, pão preto e pão vermelho com batatas fritas em cenário de cinema 35 mm"} />
      <meta property="og:url" content={meta.canonicalUrl} />
      <meta property="og:site_name" content="Burger Films Pub & Delivery" />
      <meta property="og:locale" content="pt_BR" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={meta.title} />
      <meta name="twitter:description" content={meta.description} />
      <meta name="twitter:image" content={meta.ogImage || "https://www.burgerfilms.com.br/burger-films-capa-cinema.jpg"} />

      {/* Resource Hints */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="dns-prefetch" href="https://img.burgerfilms.com.br" />
      
      {/* Critical CSS Reset inline optimization */}
      <style>{`
        /* Critical CSS reset for fast FCP */
        body {
          margin: 0;
          font-family: 'Inter', sans-serif;
          background-color: #F8F5F0;
          color: #1A1A1A;
          -webkit-font-smoothing: antialiased;
        }
        /* Custom scrollbar for desktop design parity */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: #1A1A1A;
          border-radius: 9999px;
        }
      `}</style>

      {/* Structured Data completos JSON-LD */}
      {view !== 'not-found' && <script type="application/ld+json">
        {JSON.stringify(meta.structuredData)}
      </script>}
    </Helmet>
  );
}
