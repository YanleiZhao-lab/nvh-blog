import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { load } from 'cheerio'
import type { SiteConfig } from 'vitepress'

const base = 'https://www.nvhtest.cn/blog/'
const sections = new Map([
  ['入门推荐', 'getting-started'], ['声学基础', 'acoustics'],
  ['模态分析', 'vibration-modal'], ['信号处理', 'signal-processing'],
  ['旋转机械', 'rotating-machinery'],
])

// The synced directory owns the headings, including their historical auto IDs.
export function sectionId(heading: string) {
  return sections.get(heading.replace(/^🚀\s*/, '').split(/[（：]/)[0].trim())
}

export function canonical(file: string) {
  return new URL(file.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html'), base).href
}

function xml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export async function publishCatalog({ outDir }: SiteConfig) {
  const directory = load(await readFile(join(outDir, 'posts/index.html'), 'utf8'))
  for (const id of sections.values()) {
    if (directory(`[id="${id}"]`).length !== 1) throw Error(`Missing or duplicate section: ${id}`)
  }
  const urls = new Set<string>()
  for (const a of directory('.vp-doc a[href]').toArray()) {
    const url = new URL(directory(a).attr('href')!, base + 'posts/')
    if (url.href.startsWith(base + 'posts/') && url.pathname.endsWith('.html') &&
        !url.pathname.endsWith('/index.html')) urls.add(url.origin + url.pathname)
  }
  if (!urls.size) throw Error('Empty article directory')
  const summaries = new Set<string>()
  const items = []
  for (const url of urls) {
    const file = decodeURIComponent(url.slice(base.length))
    const page = load(await readFile(join(outDir, file), 'utf8'))
    const title = page('.vp-doc h1').first().find('.header-anchor').remove().end().text().trim()
    // Only prose following the article title. Metadata, navigation, callouts and
    // the community footer also contain paragraphs, but are outside this scope.
    const body = page('.vp-doc h1 ~ p, .vp-doc h1 ~ blockquote > p').toArray()
      .filter(p => !page(p).closest('.word, .word__items, nav, footer, aside, .nvh-community-bridge').length)
      .map(p => page(p).text().replace(/\s+/g, ' ').trim())
      .find(t => t.length >= 20 && !/^(更新|字数|时长)\s*[:：]/.test(t))
    if (!title || !body || page('link[rel=canonical]').attr('href') !== url ||
        page('meta[http-equiv=refresh],meta[name=robots][content*=noindex]').length) {
      throw Error(`Invalid article: ${file}`)
    }
    const description = Array.from(body).slice(0, 240).join('').trimEnd()
    if (summaries.has(description)) throw Error(`Duplicate article description: ${file}`)
    summaries.add(description)
    items.push(`<item><title>${xml(title)}</title><link>${xml(url)}</link>` +
      `<guid isPermaLink="true">${xml(url)}</guid><description>${xml(description)}</description></item>`)
  }
  await writeFile(join(outDir, 'article-count.json'), JSON.stringify({ count: items.length }))
  await writeFile(join(outDir, 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>NVH Lab 工程知识库</title><link>${base}posts/</link>
<description>声学、振动与工程测试方法</description>
${items.join('\n')}
</channel></rss>\n`)
}
