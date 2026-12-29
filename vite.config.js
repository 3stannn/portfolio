import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import projects, { projectPath } from './src/components/Projects/projectsData.js'
import { links } from './src/components/Buddy/profile.js'
import aboutMe from './src/components/Buddy/about-me.json' with { type: 'json' }

const SITE_URL = 'https://thristanbumagat.vercel.app'

const escapeAttr = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Replace the content/href of a meta or link tag identified by `attr="key"`.
function setTag(html, attr, key, value, valueAttr = 'content') {
  const tag = new RegExp(`(<(?:meta|link)\\s[^>]*${attr}="${key}"[^>]*?${valueAttr}=")[^"]*(")`, 's')
  return html.replace(tag, `$1${escapeAttr(value)}$2`)
}

// Structured data (schema.org) that tells search engines who the site is about.
const PERSON_ID = `${SITE_URL}/#person`
const WEBSITE_ID = `${SITE_URL}/#website`

const homeSchema = (photo) => [
  {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: 'Thristan Bumagat',
    alternateName: aboutMe.name,
    inLanguage: 'en',
    publisher: { '@id': PERSON_ID },
  },
  {
    '@type': 'ProfilePage',
    '@id': `${SITE_URL}/#profile`,
    url: `${SITE_URL}/`,
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: { '@id': PERSON_ID },
  },
  {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: aboutMe.name,
    alternateName: ['Thristan Bumagat', 'kodekzz', '3stannn'],
    url: `${SITE_URL}/`,
    image: photo && `${SITE_URL}/${photo}`,
    jobTitle: 'Full-stack Developer',
    description: aboutMe.about,
    knowsAbout: aboutMe.skills,
    affiliation: { '@type': 'CollegeOrUniversity', name: aboutMe.education.school },
    sameAs: [links.github.href, links.x.href, links.linkedin.href],
  },
]

const projectSchema = (project, url, image) => [
  {
    '@type': 'CreativeWork',
    '@id': `${url}#project`,
    url,
    name: project.title,
    description: project.summary,
    keywords: project.tags.join(', '),
    image,
    sameAs: project.site,
    creator: { '@type': 'Person', '@id': PERSON_ID, name: aboutMe.name, url: `${SITE_URL}/` },
  },
  {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: project.title, item: url },
    ],
  },
]

// Add a JSON-LD block to the head. `<` is escaped so the data can't close the script tag.
function addSchema(html, graph) {
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
  return html.replace('</head>', () => `  <script type="application/ld+json">${json}</script>\n</head>`)
}

// Find the emitted file for a source asset so its hashed path can be used as an absolute preview image.
function findAssetFile(bundle, sourceUrl) {
  if (!sourceUrl?.startsWith('file:')) return undefined
  const name = decodeURIComponent(new URL(sourceUrl).pathname).split('/').pop()
  const asset = Object.values(bundle).find(
    (file) =>
      file.type === 'asset' &&
      [...(file.originalFileNames ?? []), ...(file.names ?? [])].some((n) => n.split('/').pop() === name),
  )
  return asset?.fileName
}

const projectPages = {
  name: 'project-pages',
  apply: 'build',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const page = String(bundle['index.html'].source)
      const siteName = 'Thristan Bumagat'
      const photo = findAssetFile(bundle, new URL('./src/assets/pfp.webp', import.meta.url).href)
      bundle['index.html'].source = addSchema(page, homeSchema(photo))

      // Give each project a real entry file so direct visits also work on static hosts,
      // with its own title, description, URL and preview image for link unfurls.
      for (const project of projects) {
        const path = projectPath(project.slug)
        const url = `${SITE_URL}${path}`
        const title = `${project.title} | ${siteName}`
        const imageFile = findAssetFile(bundle, project.shareImage ?? [project.image ?? []].flat()[0])

        let html = page.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(title)}</title>`)
        html = setTag(html, 'name', 'description', project.summary)
        html = setTag(html, 'rel', 'canonical', url, 'href')
        html = setTag(html, 'property', 'og:type', 'article')
        html = setTag(html, 'property', 'og:url', url)
        html = setTag(html, 'property', 'og:title', title)
        html = setTag(html, 'property', 'og:description', project.summary)
        html = setTag(html, 'name', 'twitter:title', title)
        html = setTag(html, 'name', 'twitter:description', project.summary)
        const image = imageFile && `${SITE_URL}/${imageFile}`
        if (image) {
          const alt = `${project.title} screenshot`
          const { width = 1920, height = 1080 } = project.coverSize ?? {}
          html = setTag(html, 'property', 'og:image', image)
          html = setTag(html, 'property', 'og:image:width', width)
          html = setTag(html, 'property', 'og:image:height', height)
          html = setTag(html, 'property', 'og:image:alt', alt)
          html = setTag(html, 'name', 'twitter:image', image)
          html = setTag(html, 'name', 'twitter:image:alt', alt)
        }

        html = addSchema(html, projectSchema(project, url, image))

        this.emitFile({ type: 'asset', fileName: `${path.slice(1)}index.html`, source: html })
      }

      // Playground gets its own entry file too, so /playground/ works on direct visits.
      const playgroundTitle = `Playground | ${siteName}`
      const playgroundUrl = `${SITE_URL}/playground/`
      let playground = page.replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(playgroundTitle)}</title>`)
      // Placeholder for now: keep it out of search until it has content (then add it to the sitemap below).
      playground = setTag(playground, 'name', 'robots', 'noindex, follow')
      playground = setTag(playground, 'rel', 'canonical', playgroundUrl, 'href')
      playground = setTag(playground, 'property', 'og:url', playgroundUrl)
      playground = setTag(playground, 'property', 'og:title', playgroundTitle)
      playground = setTag(playground, 'name', 'twitter:title', playgroundTitle)
      this.emitFile({ type: 'asset', fileName: 'playground/index.html', source: playground })

      // Crawl files, generated here so new projects are listed automatically.
      const pages = ['/', ...projects.map(({ slug }) => projectPath(slug))]
      const urls = pages.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
      })
    },
  },
}

// Vercel runs api/buddy.js in production; this serves the same handler from `npm run dev`.
// Put GEMINI_API_KEY in .env.local (git-ignored). It is read here only, never bundled.
const devApi = {
  name: 'dev-api',
  apply: 'serve',
  configureServer(server) {
    const env = loadEnv(server.config.mode, server.config.root, 'GEMINI_')
    for (const [key, value] of Object.entries(env)) process.env[key] ??= value

    server.middlewares.use('/api/buddy', async (req, res) => {
      try {
        const { POST } = await server.ssrLoadModule('/api/buddy.js')
        if (req.method !== 'POST') {
          res.statusCode = 405
          return res.end()
        }
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        const response = await POST(
          new Request(`http://${req.headers.host}/api/buddy`, {
            method: 'POST',
            headers: req.headers,
            body: Buffer.concat(chunks),
          }),
        )
        res.statusCode = response.status
        response.headers.forEach((value, key) => res.setHeader(key, value))
        res.end(await response.text())
      } catch (error) {
        server.config.logger.error(`[api/buddy] ${error.message}`)
        res.statusCode = 500
        res.end()
      }
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), projectPages, devApi],
})
