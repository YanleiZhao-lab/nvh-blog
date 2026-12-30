import { canonical, publishCatalog, sectionId } from './publication.mts'
import { defineConfig } from 'vitepress'
import mathjax3 from 'markdown-it-mathjax3'
import { generateSidebar } from 'vitepress-sidebar'

export default defineConfig({
  lang: 'zh-CN',
  title: 'NVH Lab 工程知识库',
  description: '全行业声学、振动模态、信号处理与多通道测试采集工程知识库',
  lastUpdated: true,
  router: { prefetchLinks: false },
  appearance: 'dark',
  base: '/blog/',
  cleanUrls: false,
  sitemap: {
    hostname: 'https://www.nvhtest.cn/blog/',
  },

  buildConcurrency: 4,
  buildEnd: publishCatalog,
  transformPageData({ relativePath, frontmatter }) {
    if (relativePath === '404.md') return
    frontmatter.head ??= []
    frontmatter.head.push(['link', { rel: 'canonical', href: canonical(relativePath) }])
    if (frontmatter.draft) frontmatter.head.push(['meta', { name: 'robots', content: 'noindex' }])
  },
  head: [
    ['link', { rel: 'alternate', type: 'application/rss+xml', href: 'https://www.nvhtest.cn/rss.xml' }],
    ['link', { rel: 'icon', href: '/blog/logo.svg', type: 'image/svg+xml' }],
    ['meta', { name: 'theme-color', media: '(prefers-color-scheme: light)', content: '#f5f2eb' }],
    ['meta', { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: '#0e0c0a' }],
  ],

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'NVH Lab°',

    // 未发布文章的预告链接白名单（写作 cron 分批发布系列文时防构建失败）
    // 发布后自动变真链接；真死链仍会被构建拦截
    ignoreDeadLinks: [
      // 写作管线分批发布系列文：姊妹篇预告链接发布前会短暂 404，全部豁免
      // 真死链（拼错路径/删除文章）不匹配 [a-z-]+ 的宽松规则，仍会被拦截
      /^\/posts\/[a-z-]+\/[a-z-]+\/[a-z-]+$/,
      /^\/posts\/[a-z-]+\/[a-z-]+$/,
    ],

    nav: [
      { text: '主站', link: 'https://www.nvhtest.cn/' },
      { text: '智能平台', link: 'https://www.nvhtest.cn/platform/' },
      { text: '在线分析', link: 'https://www.nvhtest.cn/engineering/' },
      { text: '知识社区', link: 'https://www.nvhtest.cn/community/' },
      { text: '文章目录', link: '/posts/' },
      { text: '工程论坛', link: 'https://forum.nvhtest.cn/' },
      { text: '技术前沿', link: 'https://news.nvhtest.cn/all' },
    ],

    // 自动侧边栏
    sidebar: generateSidebar({
      documentRootPath: '/docs',
      collapsed: false,
      collapseDepth: 2,
      useTitleFromFileHeading: true,
      useTitleFromFrontmatter: true,
      hyphenToSpace: true,
      // posts/index.md 生成可点击的「全部文章」入口（而不是仅作分组标题）
      manualIndexRoute: true,
    }),

    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonText: '搜索文章',
                buttonAriaLabel: '搜索文章',
              },
              modal: {
                noResultsText: '无法找到相关结果',
                resetButtonTitle: '清除查询条件',
                footer: {
                  selectText: '选择',
                  navigateText: '切换',
                },
              },
            },
          },
        },
      },
    },

    outline: {
      level: [2, 3],
      label: '本页目录',
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },

    lastUpdated: {
      text: '最后更新',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'medium',
      },
    },

    footer: {
      message: '全行业 NVH 声学与振动工程研究知识库',
      copyright: `© 2024-${new Date().getFullYear()} NVH Lab by NVH Test · 原创内容 © YanleiZhao · <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/">CC BY-NC-ND 4.0</a>`,
    },

    sidebarMenuLabel: '目录',
    returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '深浅模式',
  },

  markdown: {
    lineNumbers: true,
    math: true,
    image: {
      lazyLoading: true,
    },
    container: {
      tipLabel: '提示',
      warningLabel: '警告',
      dangerLabel: '危险',
      infoLabel: '信息',
      noteLabel: '备注',
      detailsLabel: '详细信息',
    },
    config: (md) => {
      md.use(mathjax3)
      const open = md.renderer.rules.heading_open
      md.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
        const html = open ? open(tokens, idx, options, env, self) : self.renderToken(tokens, idx, options)
        const id = env.relativePath === 'posts/index.md' && sectionId(tokens[idx + 1].content)
        return id ? `${html}<span class="topic-anchor" id="${id}"></span>` : html
      }
      md.renderer.rules.heading_close = (tokens, idx, options, env, slf) => {
        let htmlResult = slf.renderToken(tokens, idx, options)
        if (tokens[idx].tag === 'h1') htmlResult += `<ArticleMetadata />`
        return htmlResult
      }
    },
  },
})
