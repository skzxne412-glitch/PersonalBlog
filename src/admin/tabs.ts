export const TABS = [
  { id: 'overview', index: '00', label: '总览' },
  { id: 'journal', index: '01', label: '文章' },
  { id: 'works', index: '02', label: '项目' },
  { id: 'photos', index: '03', label: '相册' },
  { id: 'books', index: '04', label: '书籍' },
  { id: 'site', index: '05', label: '站点与首页' },
  { id: 'checks', index: '06', label: '发布前检查' },
] as const

export type TabId = (typeof TABS)[number]['id']
