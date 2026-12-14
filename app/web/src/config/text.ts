import { site } from "./site";

// 界面文案只在这一份文件里出现：改字改这里，组件只负责摆位置
const brand = site.wordmark;

// 两个分馆的名字只写这一处：页签、区块标题、返回链接、报错串都从这儿取
export const shelf = {
  notes: "私家笔记",
  treasure: "珍藏馆",
};

export const text = {
  // 几个页面共用的动作和兜底句，别在各处再抄一遍
  common: {
    search: "搜一下",
    home: "回到首页",
    readFailed: "内容读取失败",
  },

  header: {
    tabs: {
      notes: shelf.notes,
      treasure: shelf.treasure,
    },
    search: "搜索",
    searchKey: "/",
    menu: "打开菜单",
    themeToDark: "切换到深色",
    themeToLight: "切换到浅色",
    shelf: "书架",
    chapters: (count: number) => `${count} 章`,
  },

  // 赞赏入口：顶栏那个词、弹层里的三行字都在这儿
  support: {
    entry: "请我喝咖啡",
    inline: "读到这里，如果这些笔记帮到了你，",
    inlineLink: "可以请我喝杯咖啡",
    title: "请我喝咖啡",
    desc: ["这里没有广告，也没有付费墙", "写下的东西帮到你，可以请我喝咖啡"],
    note: "全凭心意，不影响阅读",
    qrAlt: "赞赏码",
    close: "关闭",
  },

  footer: {
    tagline: site.name,
    copyright: (year: number) => `© ${year} ${brand}`,
    contentLicense: `内容以 ${site.license.content} 发布`,
    hosting: "GitHub · Cloudflare",
    friends: "友链",
    links: {
      github: "GitHub",
      source: "源码",
    },
  },

  home: {
    // 两个页签共用这一段，改一次两边都变
    hero: {
      eyebrow: "开源 · 免登录 · 随手可读",
      title: site.name,
      desc: site.description,
    },
    stats: {
      categories: "个分类",
      resources: "个条目",
      books: "本书籍",
      chapters: "章成稿",
      since: "建站",
    },
    section: {
      notes: shelf.notes,
      treasure: shelf.treasure,
      updates: "最近更新",
    },
    meta: {
      categories: (count: number) => `${count} 个分类`,
      books: (count: number) => `${count} 本书`,
      updates: (count: number) => `${count} 条`,
    },
    empty: "还没有收录，等第一条进门。",
  },

  card: {
    chapters: (count: number) => `${count} 章`,
    resources: (count: number) => `${count} 个条目`,
    updated: (monthDay: string) => `${monthDay} 更新`,
    pending: "待更新",
  },

  book: {
    missingTitle: "没有这本书",
    missingDesc: (project: string) =>
      `路径里的「${project}」对不上书架上的任何一本。搜一下书名，或者回首页看看都有哪些。`,
    meta: (volumes: number, chapters: number) =>
      `${volumes} 卷 · ${chapters} 章`,
    title: {
      missing: `这本书不在书架上 · ${brand}`,
    },
  },

  chapter: {
    toc: "目录",
    crumbLabel: "位置",
    pagerLabel: "章翻页",
    prev: "← 上一章",
    next: "下一章 →",
    asideToc: "本页目录",
    navLabel: "本书目录",
    closeToc: "关闭目录",
    copy: "复制",
    copied: "已复制",
    copyHint: "按 Ctrl+C",
    title: {
      missing: `页面不存在 · ${brand}`,
    },
    missingBook: (project: string) => `书架上没有「${project}」这一本`,
    notWritten: "这一章还没写，或者这一卷还没有内容",
    fallback: "这一章还没写",
  },

  treasure: {
    name: shelf.treasure,
    empty: "这一类还没收东西，过几天再来。",
    back: `回${shelf.treasure}`,
    meta: (count: number) => `${count} 个条目`,
    error: {
      category: "分类读取失败",
      resource: "条目读取失败",
    },
    title: {
      missingCategory: `没有这个分类 · ${shelf.treasure}`,
      missingResource: `没有这个条目 · ${shelf.treasure}`,
    },
  },

  pan: {
    title: "百度网盘",
    sub: "免登录可下载",
    code: "提取码",
    open: "打开网盘",
    copyUrl: "复制链接",
    copyCode: "复制提取码",
    // 复制成功后拼在"已复制"前面的短名，别拿按钮整句去拼
    labels: {
      url: "链接",
      code: "提取码",
    },
    copied: (label: string) => `${label}已复制`,
    copyFailed: "复制失败，手动选一下",
    collected: (date: string) => `收录于 ${date}`,
    folder: "文件夹",
  },

  search: {
    dialogLabel: "站内搜索",
    placeholder: "搜书名、章名，或者摘要里的词",
    clear: "清空",
    empty: (keyword: string) =>
      `没有找到「${keyword}」，换个词，或者只留两个字试试`,
    loading: "正在取索引…",
    hint: "试试 网盘、Workflow、目录命名",
    keys: "↑ ↓ 选择 · Enter 打开 · Esc 关闭",
    esc: "Esc",
    count: (total: number) => `${total} 条`,
    error: "索引读取失败",
    // 命中项右侧的小徽章，按来源区分
    badge: {
      book: "整本书",
      notes: "章",
      treasure: "条目",
    },
    path: {
      book: "全部章节",
      notes: (volume: string) => volume,
      treasure: "百度网盘 · 站外链接",
    },
  },

  notFound: {
    title: "这页不在书架上",
    desc: "链接可能被挪过位置。搜一下书名或章名，或者回到首页重新找一遍。",
    meta: `页面不存在 · ${brand}`,
  },

  offline: {
    notice: "当前离线，看到的是已经缓存过的章",
  },

  // 章正文里的演示组件，文字也归这里
  demo: {
    batch: {
      title: "批量写入",
      note: "点一次提交一批，两行一起成功，或者一起回滚",
      batches: "批次",
      rows: "写入行数",
      empty: "还没提交过",
      done: (round: number) => `第 ${round} 批：2 行写入成功`,
      submit: "写入一批",
      reset: "重置",
    },
    containers: {
      title: "容器预览",
      note: "点标签切换，左右是同一段内容的源码与页面",
      source: "源码",
      preview: "页面",
      tabs: [
        {
          id: "lead",
          label: "导语",
          code: ":::lead\n这一章讲怎么把正文写清楚。\n:::",
          left: "这一章讲怎么把正文写清楚。",
          right: "",
        },
        {
          id: "compare",
          label: "对照",
          code: ":::compare\n以前的习惯：写完再回头补标题。\n\n---\n\n这里的做法：先把标题列出来，再填正文。\n:::",
          left: "以前的习惯：写完再回头补标题。",
          right: "这里的做法：先把标题列出来，再填正文。",
        },
        {
          id: "quota",
          label: "配额",
          code: ":::quota\n一章 600 到 900 字，按 5 节算，每节最多 180 字。\n:::",
          left: "一章 600 到 900 字，按 5 节算，每节最多 180 字。",
          right: "",
        },
        {
          id: "pit",
          label: "坑位",
          code: ":::pit\n:::lead 写在头信息上面，构建读不到第一行的 ---。\n:::",
          left: ":::lead 写在头信息上面，构建读不到第一行的 ---。",
          right: "",
        },
      ],
    },
  },
};
