'use strict';

const {
  SCHOOL,
  GOOGLE_SITE_VERIFICATION,
  BING_SITE_VERIFICATION,
  CSS_VERSION,
} = require('./config');

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeAttr(str) {
  return escapeHtml(str);
}

function safeJsonLd(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

function buildSchoolSchema(siteUrl) {
  return {
    '@type': ['School', 'EducationalOrganization', 'LocalBusiness'],
    '@id': `${siteUrl}/#school`,
    name: SCHOOL.name,
    alternateName: SCHOOL.brandFull,
    slogan: SCHOOL.motto,
    url: `${siteUrl}/`,
    parentOrganization: {
      '@type': 'Organization',
      name: SCHOOL.society,
    },
    identifier: {
      '@type': 'PropertyValue',
      name: 'UDISE No.',
      value: SCHOOL.udise,
    },
    logo: {
      '@type': 'ImageObject',
      url: `${siteUrl}/assets/images/school-logo.png`,
      width: 900,
      height: 600,
    },
    image: [
      `${siteUrl}/assets/images/og-image.svg`,
      `${siteUrl}/assets/images/school-campus.jpg`,
      `${siteUrl}/assets/images/school-logo.png`,
    ],
    description:
      'Model Highschool And Junior College, Karanja Ghadge (Dist. Wardha, Maharashtra), managed by Bharat Education Society, Arvi and established in 1960 (UDISE No.: 27080501213). Offering School education up to 10th Standard, Junior College in Arts, Commerce and Science, and HSC Vocational Courses in Electrical, Construction and Automobile Technology.',
    foundingDate: SCHOOL.founded,
    email: SCHOOL.email,
    numberOfEmployees: {
      '@type': 'QuantitativeValue',
      value: 61,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: SCHOOL.address.street,
      addressLocality: SCHOOL.address.locality,
      addressRegion: SCHOOL.address.region,
      postalCode: SCHOOL.address.postalCode,
      addressCountry: SCHOOL.address.countryCode,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: Number(SCHOOL.geo.latitude),
      longitude: Number(SCHOOL.geo.longitude),
    },
    areaServed: SCHOOL.areaServed.map((name) => ({
      '@type': 'AdministrativeArea',
      name,
    })),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Academic Programs & HSC Vocational Courses',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Course',
            name: 'School Education (Up to 10th Standard)',
            description: 'Maharashtra State Board curriculum up to Class 10 (SSC) including Languages, Mathematics, Science, Social Science, Music, and Physical Education.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Course',
            name: 'Junior College — Arts',
            description: 'Higher Secondary Arts stream covering Marathi, English, History, Political Science, Sociology, and Economics.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Course',
            name: 'Junior College — Commerce',
            description: 'Higher Secondary Commerce stream covering Account & Management, Economics, Languages, and Information Technology.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Course',
            name: 'Junior College — Science',
            description: 'Higher Secondary Science stream covering Physics, Chemistry, Biology, Mathematics, Languages, and Information Technology.',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Course',
            name: 'HSC Vocational Courses (Electrical, Construction & Automobile Technology)',
            description: 'Career-focused Maharashtra State Board HSC Vocational courses in Electrical Technology, Construction Technology, and Automobile Technology.',
          },
        },
      ],
    },
  };
}

function buildStaffDirectorySchema(siteUrl, management = [], staff = []) {
  const members = [
    ...management.map((m) => ({
      '@type': 'Person',
      name: m.name,
      jobTitle: m.designation,
      affiliation: { '@type': 'Organization', name: SCHOOL.society },
    })),
    ...staff.map((s) => ({
      '@type': 'Person',
      name: s.name,
      jobTitle: `${s.designation} — ${s.subject_role}`,
      worksFor: { '@id': `${siteUrl}/#school` },
    })),
  ];

  return {
    '@type': 'ItemList',
    name: `Management Committee & Staff Directory — ${SCHOOL.name}`,
    numberOfItems: members.length,
    itemListElement: members.map((person, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: person,
    })),
  };
}

function buildWebSiteSchema(siteUrl) {
  return {
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: `${siteUrl}/`,
    name: SCHOOL.brandFull,
    inLanguage: 'en-IN',
    publisher: { '@id': `${siteUrl}/#school` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/blogs?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

function buildBreadcrumbs(siteUrl, items) {
  if (!Array.isArray(items) || items.length === 0) return null;
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${siteUrl}${item.url}`,
    })),
  };
}

function buildFaqSchema(faqs) {
  if (!Array.isArray(faqs) || faqs.length === 0) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };
}

function buildBlogPostingSchema(siteUrl, post) {
  return {
    '@type': 'BlogPosting',
    '@id': `${siteUrl}/blogs/${post.slug}#article`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteUrl}/blogs/${post.slug}`,
    },
    headline: post.title,
    description: post.meta_description,
    image: `${siteUrl}/${String(post.cover_image || 'assets/images/campus-hero.svg').replace(/^\/+/, '')}`,
    datePublished: post.published_at,
    dateModified: (post.updated_at || post.published_at).slice(0, 10),
    inLanguage: 'en-IN',
    articleSection: post.category,
    keywords: post.meta_keywords,
    author: {
      '@type': 'Organization',
      name: post.author || SCHOOL.name,
      url: `${siteUrl}/about`,
    },
    publisher: {
      '@type': 'EducationalOrganization',
      name: SCHOOL.brandFull,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/assets/images/school-logo.png`,
      },
    },
  };
}

function renderSeoHead({
  siteUrl,
  pathname,
  title,
  description,
  keywords,
  ogImage = 'assets/images/og-image.svg',
  ogType = 'website',
  robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
  breadcrumbs = [],
  extraSchemas = [],
  publishedTime = '',
  modifiedTime = '',
  relPrefix = '',
}) {
  const canonical = `${siteUrl}${pathname === '/' ? '/' : pathname}`;
  const fullOgImage = ogImage.startsWith('http')
    ? ogImage
    : `${siteUrl}/${ogImage.replace(/^\/+/, '')}`;
  const keywordString = Array.isArray(keywords)
    ? keywords.join(', ')
    : keywords || SCHOOL.keywordsBase.join(', ');

  const graph = [buildSchoolSchema(siteUrl), buildWebSiteSchema(siteUrl)];
  const bcSchema = buildBreadcrumbs(siteUrl, breadcrumbs);
  if (bcSchema) graph.push(bcSchema);
  for (const s of extraSchemas) {
    if (s) graph.push(s);
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': graph,
  };

  const verificationTags = [
    GOOGLE_SITE_VERIFICATION
      ? `<meta name="google-site-verification" content="${escapeAttr(GOOGLE_SITE_VERIFICATION)}">`
      : '',
    BING_SITE_VERIFICATION
      ? `<meta name="msvalidate.01" content="${escapeAttr(BING_SITE_VERIFICATION)}">`
      : '',
  ]
    .filter(Boolean)
    .join('\n  ');

  const articleTags =
    ogType === 'article' && publishedTime
      ? `\n  <meta property="article:published_time" content="${escapeAttr(publishedTime)}">` +
        (modifiedTime
          ? `\n  <meta property="article:modified_time" content="${escapeAttr(modifiedTime)}">`
          : '')
      : '';

  return `
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeAttr(description)}">
  <meta name="keywords" content="${escapeAttr(keywordString)}">
  <meta name="author" content="${escapeAttr(SCHOOL.name)}">
  <meta name="robots" content="${escapeAttr(robots)}">
  <meta name="googlebot" content="${escapeAttr(robots)}">
  <meta name="bingbot" content="${escapeAttr(robots)}">
  <meta name="theme-color" content="#0F2942">
  ${verificationTags}

  <!-- Canonical & Hreflang -->
  <link rel="canonical" href="${escapeAttr(canonical)}">
  <link rel="alternate" hreflang="en-IN" href="${escapeAttr(canonical)}">
  <link rel="alternate" hreflang="x-default" href="${escapeAttr(canonical)}">

  <!-- Local SEO & Geo Meta -->
  <meta name="geo.region" content="IN-MH">
  <meta name="geo.placename" content="Karanja Ghadge, Wardha, Maharashtra">
  <meta name="geo.position" content="${SCHOOL.geo.latitude};${SCHOOL.geo.longitude}">
  <meta name="ICBM" content="${SCHOOL.geo.latitude}, ${SCHOOL.geo.longitude}">

  <!-- Open Graph / Facebook / WhatsApp -->
  <meta property="og:type" content="${escapeAttr(ogType)}">
  <meta property="og:site_name" content="${escapeAttr(SCHOOL.brandFull)}">
  <meta property="og:locale" content="en_IN">
  <meta property="og:title" content="${escapeAttr(title)}">
  <meta property="og:description" content="${escapeAttr(description)}">
  <meta property="og:url" content="${escapeAttr(canonical)}">
  <meta property="og:image" content="${escapeAttr(fullOgImage)}">
  <meta property="og:image:alt" content="${escapeAttr(`${SCHOOL.name} — ${SCHOOL.society}`)}">${articleTags}

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeAttr(title)}">
  <meta name="twitter:description" content="${escapeAttr(description)}">
  <meta name="twitter:image" content="${escapeAttr(fullOgImage)}">

  <!-- Favicons & Manifest (relative paths) -->
  <link rel="icon" type="image/png" href="${relPrefix}assets/images/school-favicon.png">
  <link rel="apple-touch-icon" href="${relPrefix}assets/images/school-favicon.png">
  <link rel="manifest" href="${relPrefix}site.webmanifest">

  <!-- Speed-Optimized Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">

  <!-- Compiled Tailwind CSS & Motion System -->
  <link rel="stylesheet" href="${relPrefix}assets/css/styles.css?v=${CSS_VERSION}">

  <!-- Progressive Enhancement class before paint -->
  <script>document.documentElement.classList.add('js-enabled');</script>

  <!-- Structured Data (JSON-LD @graph) -->
  <script type="application/ld+json">${safeJsonLd(jsonLd)}</script>`.trim();
}

module.exports = {
  escapeHtml,
  escapeAttr,
  safeJsonLd,
  buildBreadcrumbs,
  buildFaqSchema,
  buildBlogPostingSchema,
  buildStaffDirectorySchema,
  renderSeoHead,
};
