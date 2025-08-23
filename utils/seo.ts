/**
 * SEO and meta tag utilities
 */

export const useSEO = () => {
  const setPageMeta = (meta: {
    title?: string
    description?: string
    keywords?: string[]
    image?: string
    url?: string
    type?: string
  }) => {
    const route = useRoute()
    const baseUrl = 'https://your-habit-tracker.com' // Replace with actual domain
    
    const pageTitle = meta.title ? `${meta.title} - Habit Tracker` : 'Habit Tracker - Build Better Habits'
    const pageDescription = meta.description || 'Track your daily habits, build streaks, and unlock achievements on your journey to becoming your best self.'
    const pageImage = meta.image || `${baseUrl}/og-image.png`
    const pageUrl = meta.url || `${baseUrl}${route.path}`
    
    useHead({
      title: pageTitle,
      meta: [
        // Standard meta tags
        { name: 'description', content: pageDescription },
        { name: 'keywords', content: meta.keywords?.join(', ') || 'habits, productivity, self-improvement, tracking, goals' },
        
        // Open Graph tags
        { property: 'og:title', content: pageTitle },
        { property: 'og:description', content: pageDescription },
        { property: 'og:image', content: pageImage },
        { property: 'og:url', content: pageUrl },
        { property: 'og:type', content: meta.type || 'website' },
        { property: 'og:site_name', content: 'Habit Tracker' },
        
        // Twitter Card tags
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: pageTitle },
        { name: 'twitter:description', content: pageDescription },
        { name: 'twitter:image', content: pageImage },
        
        // Additional meta tags
        { name: 'author', content: 'Habit Tracker Team' },
        { name: 'robots', content: 'index, follow' },
        { name: 'theme-color', content: '#6366f1' },
        
        // Mobile optimization
        { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'apple-mobile-web-app-title', content: 'Habit Tracker' }
      ],
      link: [
        { rel: 'canonical', href: pageUrl },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
      ]
    })
  }

  const generateStructuredData = (type: 'WebSite' | 'WebApplication' | 'Article', data: any) => {
    const baseData = {
      '@context': 'https://schema.org',
      '@type': type
    }

    const schemas = {
      WebSite: {
        ...baseData,
        name: 'Habit Tracker',
        description: 'Track your daily habits, build streaks, and unlock achievements',
        url: 'https://your-habit-tracker.com',
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://your-habit-tracker.com/search?q={search_term_string}',
          'query-input': 'required name=search_term_string'
        }
      },
      WebApplication: {
        ...baseData,
        name: 'Habit Tracker',
        description: 'A Progressive Web App for tracking daily habits and building streaks',
        url: 'https://your-habit-tracker.com',
        applicationCategory: 'ProductivityApplication',
        operatingSystem: 'Any',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD'
        }
      },
      Article: {
        ...baseData,
        headline: data.title,
        description: data.description,
        author: {
          '@type': 'Organization',
          name: 'Habit Tracker Team'
        },
        publisher: {
          '@type': 'Organization',
          name: 'Habit Tracker',
          logo: {
            '@type': 'ImageObject',
            url: 'https://your-habit-tracker.com/logo.png'
          }
        },
        datePublished: data.datePublished,
        dateModified: data.dateModified || data.datePublished
      }
    }

    useHead({
      script: [
        {
          type: 'application/ld+json',
          children: JSON.stringify({ ...schemas[type], ...data })
        }
      ]
    })
  }

  return {
    setPageMeta,
    generateStructuredData
  }
}

export const generateSitemap = (routes: string[]) => {
  const baseUrl = 'https://your-habit-tracker.com'
  
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${routes.map(route => `
  <url>
    <loc>${baseUrl}${route}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${route === '/' ? '1.0' : '0.8'}</priority>
  </url>`).join('')}
</urlset>`

  return sitemap
}

export const generateRobotsTxt = () => {
  return `User-agent: *
Allow: /

Sitemap: https://your-habit-tracker.com/sitemap.xml`
}