import data from '../../content/books.json'

export type Book = {
  id: string
  title: string
  titleEn?: string
  author: string
  year: string
  /** Open Library 真实封面；留空则使用档案式排版封面 */
  isbn: string
  /** 本地封面图路径（优先于 ISBN，放在 public/books/ 下） */
  cover?: string
  jacket: 'forest' | 'clay' | 'sand' | 'ink'
  status: '在读' | '已读'
  progress?: number
  note: string
  excerpt: string
}

/** 顶部大卡：最近读完的一本。数据在 content/books.json，可通过 /admin 编辑。 */
export const currentlyReading = data.currentlyReading

export const books: Book[] = data.books as Book[]
