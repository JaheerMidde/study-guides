registerGuide("seo-metadata-assets", {
  id: "seo-metadata-assets",
  track: "next",
  order: 6,
  level: "Medium",
  title: "SEO, metadata and assets in Next.js: metadata API, images, fonts and scripts",
  concepts: ["nextjs", "seo", "metadata", "next/image", "next/font", "next/script", "core web vitals"],
  goal: "You will be able to set page titles, descriptions, social previews, canonical URLs, sitemaps and robots rules with the Next.js Metadata API, and use `next/image`, `next/font` and `next/script` so pages are found by search engines and load quickly without layout jumps.",
  expects: "The interviewer wants to see that you connect SEO with performance. Explain how metadata is defined per route (static or generated from data), then how the built-in image, font and script components protect Core Web Vitals, which also affect search ranking.",
  ask: [
    "How do you set a different title and description for every product page?",
    "What does `next/image` do for you, and what must you provide?",
    "Why use `next/font` instead of a Google Fonts link?",
    "How do you load a third-party script without slowing the page down?"
  ],
  words: [
    ["SEO", "Search engine optimisation: making pages easy for search engines to find, understand and rank."],
    ["Metadata", "Information about a page in the `<head>`: title, description, social preview images, canonical URL and so on."],
    ["metadata export", "`export const metadata = { title: '...', description: '...' }` in a layout or page, for fixed values."],
    ["generateMetadata", "An async function in a page that builds metadata from data, such as the product name, for dynamic routes."],
    ["Title template", "A pattern in a layout, like `'%s | My Shop'`, applied to child page titles."],
    ["Open Graph", "Tags that control how a link looks when shared on social media and chat apps (title, description, image)."],
    ["Canonical URL", "The one official URL for a page, so search engines do not treat copies (with tracking parameters, for example) as duplicates."],
    ["sitemap.js / robots.js", "Special files that generate `/sitemap.xml` (the list of pages to index) and `/robots.txt` (crawler rules)."],
    ["next/image", "An image component that serves resized, modern-format images, lazy-loads below-the-fold images and reserves space to prevent layout shift."],
    ["next/font", "Loads fonts at build time and serves them from your own domain, with fallback sizing that avoids layout shift."],
    ["next/script", "A script component with loading strategies, such as loading analytics after the page is interactive."],
    ["Structured data (JSON-LD)", "A script tag describing the page in a standard format (product, price, rating) so search engines can show rich results."]
  ],
  like: [
    "A well-labelled shop window",
    "Metadata is the sign above the shop and the label on each product, telling passers-by (search engines) what is inside. next/image is a window display that shows the right size picture for each viewer. next/font is having your own sign paint instead of borrowing it from across town. next/script is letting the cleaners in after opening, not blocking the door.",
    [
      ["Title and description", "The shop sign and product label."],
      ["Open Graph image", "The photo used when someone shares your shop with a friend."],
      ["next/image", "Displays sized to each viewer, with space reserved before they arrive."],
      ["next/script lazyOnload", "Cleaners coming in once customers are already shopping."]
    ]
  ],
  flow: [
    "Set defaults and a title template in the root layout",
    "Static pages: export metadata; dynamic pages: generateMetadata from data",
    "Add canonical URLs, Open Graph images, sitemap and robots",
    "Use next/image with sizes, and preload only the main (LCP) image",
    "Load fonts with next/font and third-party scripts with next/script strategies"
  ],
  who: ["metadata per route", "generateMetadata", "canonical and OG", "next/image", "next/font and next/script"],
  read: "Define metadata in layouts and pages, using `generateMetadata` for data-driven routes, and add canonical URLs, social images, a sitemap and robots rules. Use `next/image` (with sizes, and preload only the main image), `next/font` for self-hosted fonts without layout shift, and `next/script` to load third-party scripts later.",
  explain: [
    "Search engines and social apps read the `<head>` of your HTML. In the App Router you do not write `<head>` by hand. Instead, a layout or page exports `metadata` for fixed values, or an async `generateMetadata` function when values come from data, such as a product's name and image. Next.js merges metadata from the root layout down to the page, so you can set site-wide defaults and a title template (`'%s | My Shop'`) once, and each page only provides its own part. Special files add more: `opengraph-image.js` can generate share images, `sitemap.js` builds `/sitemap.xml`, and `robots.js` builds `/robots.txt`.",
    "SEO is not only tags. Google also uses Core Web Vitals, and images, fonts and scripts are the usual culprits. `next/image` resizes images and serves modern formats like WebP or AVIF, lazy-loads images below the fold, and needs width and height (or `fill` with a sized parent) so the browser reserves space and the layout does not jump. Give it a `sizes` attribute so phones do not download desktop-sized images, and mark only the main above-the-fold image to load early (`priority`, renamed `preload` in Next.js 16), which helps LCP.",
    "Fonts loaded from Google's servers cost an extra connection and often cause text to jump when the real font arrives. `next/font` downloads the font at build time, serves it from your own domain and adjusts the fallback font's size so the switch barely moves anything. For third-party scripts such as analytics or chat widgets, `next/script` lets you choose when they load: `afterInteractive` (the default) for scripts needed soon, and `lazyOnload` for things like chat that can wait until the browser is idle, keeping the main thread free while the page loads."
  ],
  steps: [
    [
      "Set site-wide defaults in the root layout",
      "`export const metadata = { metadataBase: new URL('https://shop.example'), title: { default: 'My Shop', template: '%s | My Shop' }, description: 'Laptops and accessories' }`.",
      "`metadataBase` lets you write relative image and canonical URLs elsewhere."
    ],
    [
      "Generate metadata for dynamic pages",
      "In `app/laptops/[id]/page.js`: `export async function generateMetadata({ params }) { const { id } = await params; const laptop = await getLaptop(id); return { title: laptop.name, description: laptop.summary, alternates: { canonical: '/laptops/' + id }, openGraph: { images: [laptop.image] } }; }`.",
      "Requests made here and in the page are deduplicated, so loading the product twice does not hit the database twice when you use fetch or React cache()."
    ],
    [
      "Add sitemap, robots and structured data",
      "`app/sitemap.js` returns a list of `{ url, lastModified }`; `app/robots.js` returns rules and the sitemap URL. For products, render a `<script type=\"application/ld+json\">` with name, price and rating.",
      "Structured data can earn rich results such as star ratings and prices in search."
    ],
    [
      "Use next/image correctly",
      "`<Image src={laptop.image} alt={laptop.name} width={800} height={600} sizes=\"(max-width: 768px) 100vw, 50vw\" preload fetchPriority=\"high\" />` for the main product image; leave other images lazy (the default).",
      "Always write meaningful `alt` text: it helps accessibility and image search."
    ],
    [
      "Load fonts with next/font",
      "`import { Inter } from 'next/font/google'; const inter = Inter({ subsets: ['latin'], display: 'swap' });` and put `inter.className` on `<html>` or `<body>`.",
      "No request to Google at runtime, and almost no layout shift when the font loads."
    ],
    [
      "Load third-party scripts with a strategy",
      "`<Script src=\"https://chat.example/widget.js\" strategy=\"lazyOnload\" />` for a chat widget; `strategy=\"afterInteractive\"` for analytics you need soon. Avoid `beforeInteractive` except for scripts that truly must run first, such as consent managers.",
      "Check the result with Lighthouse and field Core Web Vitals; scripts are a common cause of poor INP."
    ]
  ],
  detail: {
    gives: "Pages with correct titles, descriptions, social previews and indexing rules, which also load fast and stay stable, both of which help search ranking and users.",
    not: "Metadata does not guarantee ranking. Useful content, good performance and links matter; the Metadata API just makes sure search engines read your pages correctly."
  },
  tables: [
    {
      at: 2,
      title: "Where metadata comes from",
      head: ["Need", "How"],
      rows: [
        ["Same title for a fixed page", "`export const metadata = { title: 'About' }`"],
        ["Title from data", "`export async function generateMetadata({ params })`"],
        ["Site name on every page", "Title template in the root layout"],
        ["Social share image", "`openGraph.images` or `opengraph-image.js`"],
        ["Sitemap and robots", "`app/sitemap.js`, `app/robots.js`"]
      ],
      note: "Metadata can only be exported from Server Components (layouts and pages)."
    },
    {
      at: 4,
      title: "Built-in components and the Core Web Vital they protect",
      head: ["Component", "What it does", "Helps"],
      rows: [
        ["next/image", "Resizes, modern formats, lazy loading, reserved space", "LCP and CLS"],
        ["next/font", "Self-hosted fonts, fallback size adjustment", "CLS and LCP"],
        ["next/script", "Load scripts after interactive or when idle", "INP and LCP"]
      ],
      note: "Preload only the single main image; preloading many images slows the important one."
    }
  ],
  more: {
    1: {
      how: "This is how a title template combines with each page's title:",
      lang: "js",
      code: "const template = '%s | My Shop';\nconst fallback = 'My Shop';\nconst pageTitle = (title) => (title ? template.replace('%s', title) : fallback);\nconsole.log(pageTitle('MacBook Air 13'));\nconsole.log(pageTitle(undefined));",
      out: "MacBook Air 13 | My Shop\nMy Shop",
      see: "Pages set only their own part; the layout's template adds the site name, and the default covers pages with no title."
    }
  },
  staff: [
    "Once you're comfortable with the API, automate checks: a test that every public route has a unique title, description and canonical URL, and that sitemap URLs return 200.",
    "Generate Open Graph images per product with `opengraph-image.js`, so shared links always look right without manual design work.",
    "Govern third-party scripts: keep a list of approved scripts with owners and strategies, and measure their cost on INP before adding new ones.",
    "Watch internationalised sites: use `alternates.languages` (hreflang) so search engines show the right language version, and keep canonical URLs consistent."
  ],
  deeper: {
    titles: [
      "Automated checks for titles, canonicals and sitemaps",
      "Per-product Open Graph images",
      "Governing third-party scripts",
      "hreflang and canonicals for international sites"
    ],
    next: ["core-web-vitals-lcp-inp-cls", "lcp-38s-nextjs-pdp", "tame-third-party-scripts"]
  },
  practice: {
    title: "Audit one product page",
    after: 3,
    points: [
      ["View source", "Unique title, description, canonical and og:image present."],
      ["Main image", "next/image with sizes and early loading."],
      ["Scripts", "Chat and marketing scripts use lazyOnload or afterInteractive."]
    ]
  },
  senior: {
    layers: {
      title: "SEO and asset problems",
      head: ["Symptom", "Cause", "Fix"],
      rows: [
        ["Every page has the same title", "Only root metadata set", "generateMetadata per dynamic page"],
        ["Duplicate pages in search", "No canonical URL", "alternates.canonical"],
        ["Ugly link previews", "Missing Open Graph image", "openGraph.images or opengraph-image.js"],
        ["Layout jumps as images load", "No width/height or sized parent", "Provide dimensions or fill with sizes"],
        ["Slow LCP", "Main image lazy-loaded or oversized", "Load it early, set sizes"],
        ["Poor INP", "Heavy third-party scripts during load", "next/script lazyOnload or afterInteractive"]
      ],
      note: "SEO problems are often performance problems in disguise."
    },
    groups: [
      [
        "Metadata rules",
        [
          ["Server only", "metadata and generateMetadata work in Server Components."],
          ["Merging", "Child pages override parent fields; templates apply to children."]
        ]
      ]
    ],
    measure: [
      "Search Console: indexed pages, rich result status.",
      "Field LCP, CLS and INP for key templates."
    ],
    code: {
      lang: "js",
      src: "const pages = [{ url: '/laptops/p1', title: 'MacBook Air' }, { url: '/laptops/p2', title: 'MacBook Air' }];\nconst titles = pages.map((p) => p.title);\nconsole.log('duplicate titles:', titles.length - new Set(titles).size);",
      see: "`duplicate titles: 1`. A simple automated check catches pages missing their own metadata."
    },
    add: "A strong answer covers route-level and data-driven metadata with templates, canonicals, social images, sitemap, robots and structured data, and explains how next/image, next/font and next/script protect Core Web Vitals."
  },
  verified: "2026-12-20",
  sources: [
    ["Next.js Docs: Metadata and OG images", "https://nextjs.org/docs/app/getting-started/metadata-and-og-images"],
    ["Next.js Docs: Image Optimization", "https://nextjs.org/docs/app/getting-started/images"],
    ["Next.js Docs: Font Optimization", "https://nextjs.org/docs/app/getting-started/fonts"]
  ],
  code: `// app/layout.js — defaults, template and font
import { Inter } from 'next/font/google';
const inter = Inter({ subsets: ['latin'], display: 'swap' });

export const metadata = {
  metadataBase: new URL('https://shop.example'),
  title: { default: 'My Shop', template: '%s | My Shop' },
  description: 'Laptops and accessories, delivered fast.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  );
}

// app/laptops/[id]/page.js — data-driven metadata, image and structured data
import Image from 'next/image';
import Script from 'next/script';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const laptop = await getLaptop(id);
  return {
    title: laptop.name,                                   // "MacBook Air 13 | My Shop"
    description: laptop.summary,
    alternates: { canonical: \`/laptops/\${id}\` },
    openGraph: { images: [{ url: laptop.image, width: 1200, height: 630 }] },
  };
}

export default async function LaptopPage({ params }) {
  const { id } = await params;
  const laptop = await getLaptop(id);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: laptop.name,
    offers: { '@type': 'Offer', price: laptop.price, priceCurrency: 'USD' },
  };
  return (
    <main>
      <h1>{laptop.name}</h1>
      <Image
        src={laptop.image}
        alt={laptop.name}
        width={800}
        height={600}
        sizes="(max-width: 768px) 100vw, 50vw"
        preload                                           // main LCP image only (called priority before Next.js 16)
        fetchPriority="high"
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Script src="https://chat.example/widget.js" strategy="lazyOnload" />
    </main>
  );
}

// app/sitemap.js
export default async function sitemap() {
  const laptops = await getAllLaptops();
  return laptops.map((l) => ({ url: \`https://shop.example/laptops/\${l.id}\`, lastModified: l.updatedAt }));
}`,
  walk: [
    "The root layout sets `metadataBase`, a default title and a template, and applies the `next/font` class so text uses a self-hosted font.",
    "`generateMetadata` builds the product's title, description, canonical URL and social image from data; the template turns the title into 'MacBook Air 13 | My Shop'.",
    "The main product image uses `next/image` with dimensions, `sizes` and early loading, which protects LCP and CLS.",
    "A JSON-LD script describes the product and price for rich search results.",
    "The chat widget loads with `lazyOnload`, so it does not compete with the page's first load.",
    "`sitemap.js` generates `/sitemap.xml` from the product list."
  ],
  blocks: {
    main: ["jsx", "Metadata, next/image, next/font, next/script, JSON-LD and a sitemap"],
    intro: "How the title template works, in a tiny model:",
    blocks: [
      "main",
      {
        lang: "js",
        title: "Title template plus page title",
        src: "const template = '%s | My Shop';\nconst fallback = 'My Shop';\nconst pageTitle = (title) => (title ? template.replace('%s', title) : fallback);\nconsole.log(pageTitle('MacBook Air 13'));\nconsole.log(pageTitle(undefined));",
        out: "MacBook Air 13 | My Shop\nMy Shop",
        notes: [
          "Next.js applies the template from the nearest layout to each child page's title."
        ]
      }
    ]
  },
  demo: {
    controls: [
      { id: "dims", label: "Image has width/height (0 = no, 1 = yes)", min: 0, max: 1, value: 0 },
      { id: "early", label: "Main image loads early (0 = lazy, 1 = early)", min: 0, max: 1, value: 0 },
      { id: "script", label: "Chat script strategy (0 = in head, blocking, 1 = lazyOnload)", min: 0, max: 1, value: 0 }
    ],
    run: v => {
      const cls = v.dims ? 'CLS stable' : 'CLS: layout jumps when the image arrives';
      const lcp = v.early ? 'LCP fast' : 'LCP slow: main image waits';
      const inp = v.script ? 'INP good' : 'INP and LCP hurt by the blocking script';
      const good = v.dims && v.early && v.script;
      return `<b style='color:${good ? '#4ade80' : '#f87171'}'>${cls} · ${lcp} · ${inp}</b>`;
    }
  },
  exercises: [
    [
      "Unique titles",
      "Every product page shows 'My Shop' as its title. How do you fix it?",
      "Metadata from data.",
      "Add `generateMetadata` to the product page returning `{ title: laptop.name }`; the layout's template adds the site name."
    ],
    [
      "Image causes layout shift",
      "A hero image pushes content down when it loads. What is missing?",
      "How does the browser know the space to reserve?",
      "Width and height (or `fill` inside a parent with a fixed size and a `sizes` attribute) on next/image."
    ],
    [
      "Chat widget slows the page",
      "A chat widget script is added in the root layout and INP is poor. What do you change?",
      "When does the chat need to load?",
      "Use `<Script strategy=\"lazyOnload\">` so it loads when the browser is idle, after the page is interactive."
    ]
  ],
  myths: [
    ["You write the head tag by hand in the App Router.", "Use the metadata export or generateMetadata; Next.js renders the head."],
    ["next/image makes every image load early.", "It lazy-loads by default; mark only the main image to load early."],
    ["Linking Google Fonts directly is just as fast.", "It adds connections and layout shift; next/font self-hosts and adjusts fallbacks."],
    ["Metadata can be set in Client Components.", "metadata and generateMetadata only work in Server Components."],
    ["SEO is only about tags.", "Core Web Vitals and content quality matter too."]
  ],
  mistakes: [
    "Same title and description on every dynamic page.",
    "Missing canonical URLs on pages reachable with query parameters.",
    "Images without dimensions or sizes.",
    "Marking many images to load early.",
    "Loading chat and marketing scripts before the page is interactive."
  ],
  say: "In the App Router, metadata is defined per route. The root layout sets metadataBase, defaults and a title template like '%s | My Shop'; static pages export metadata, and dynamic pages use generateMetadata to build the title, description, canonical URL and Open Graph image from data. Special files generate sitemap.xml, robots.txt and share images, and I add JSON-LD for products. Because Core Web Vitals affect ranking, I use next/image with width and height or fill and sizes so space is reserved and phones get smaller images, lazy loading by default and early loading only for the main LCP image. next/font self-hosts fonts at build time and sizes the fallback to avoid layout shift, and next/script loads third-party scripts afterInteractive or lazyOnload so they do not block the page. I verify with view source, Search Console and field Web Vitals.",
  follow: [
    "Close with: correct metadata gets you read properly; fast, stable pages help you rank and keep users.",
    ["How do metadata objects merge?", "From the root layout down; child fields override parent fields, and title templates apply to children."],
    ["Can generateMetadata and the page share a data request?", "Yes; fetch requests are memoised within a render, and React cache() does the same for other functions."],
    ["What is metadataBase for?", "It provides the base URL so relative URLs in metadata (images, canonical) become absolute."],
    ["When is beforeInteractive appropriate?", "Rarely, for scripts that must run before hydration, such as consent management or bot detection."]
  ],
  check: [
    ["How do you set a product-specific title?", "Export generateMetadata from the product page and return the title from data."],
    ["What must next/image know to prevent layout shift?", "The image's width and height, or fill inside a sized parent."]
  ],
  quiz: [
    ["Which file generates /sitemap.xml?", "app/sitemap.js."],
    ["Why does next/font reduce layout shift?", "It self-hosts the font and adjusts the fallback font's size to match."],
    ["Which next/script strategy suits a chat widget?", "lazyOnload."],
    ["What does a canonical URL tell search engines?", "Which URL is the official version of the page."]
  ],
  keys: [
    "Metadata per route: export metadata or generateMetadata; templates in layouts.",
    "Add canonicals, Open Graph images, sitemap, robots and structured data.",
    "next/image with dimensions and sizes; load only the main image early.",
    "next/font for self-hosted fonts; next/script strategies for third-party scripts."
  ],
  moreKeys: [
    "Metadata only in Server Components.",
    "Measure with Search Console and field Core Web Vitals."
  ],
  rule: "Label every page clearly, and keep it fast and still while it loads.",
  portal: {
    good: [
      "metadata or generateMetadata per route, title template in the layout, canonical, Open Graph, sitemap.js, robots.js, JSON-LD.",
      "next/image (dimensions, sizes, early-load only the LCP image), next/font (self-hosted, no shift), next/script (afterInteractive/lazyOnload)."
    ],
    code: {
      lang: "jsx",
      tags: ["nextjs", "seo", "metadata"],
      src: "export async function generateMetadata({ params }) {\n  const laptop = await getLaptop((await params).id);\n  return { title: laptop.name, alternates: { canonical: `/laptops/${laptop.id}` } };\n}"
    }
  }
});
