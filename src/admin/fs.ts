/**
 * 本地控制台的文件系统访问层。
 * 仅在支持 File System Access API 的浏览器（Chrome / Edge）中可用，
 * 直接读写项目目录，不经过任何服务器。
 */

export type PermissionName = 'granted' | 'denied' | 'prompt'

export type Writable = {
  write(data: string | Blob): Promise<void>
  close(): Promise<void>
}

export type FileHandle = {
  kind: 'file'
  name: string
  getFile(): Promise<File>
  createWritable(): Promise<Writable>
}

export type DirHandle = {
  kind: 'directory'
  name: string
  getDirectoryHandle(name: string, options?: { create?: boolean }): Promise<DirHandle>
  getFileHandle(name: string, options?: { create?: boolean }): Promise<FileHandle>
  removeEntry(name: string, options?: { recursive?: boolean }): Promise<void>
  values(): AsyncIterableIterator<DirHandle | FileHandle>
  queryPermission?(descriptor: { mode: 'read' | 'readwrite' }): Promise<PermissionName>
  requestPermission?(descriptor: { mode: 'read' | 'readwrite' }): Promise<PermissionName>
}

type Picker = (options?: { mode?: 'read' | 'readwrite'; id?: string }) => Promise<DirHandle>

export function supportsFileSystemAccess() {
  return typeof (window as unknown as { showDirectoryPicker?: Picker }).showDirectoryPicker === 'function'
}

export async function pickProjectDir(): Promise<DirHandle> {
  const picker = (window as unknown as { showDirectoryPicker?: Picker }).showDirectoryPicker
  if (!picker) throw new Error('当前浏览器不支持目录访问，请使用 Chrome 或 Edge。')
  return picker({ mode: 'readwrite', id: 'archive-project' })
}

/** 目录必须是这个项目的根目录：有 package.json 和 content/journal */
export async function verifyProjectDir(dir: DirHandle) {
  try {
    await dir.getFileHandle('package.json')
    const content = await dir.getDirectoryHandle('content')
    await content.getDirectoryHandle('journal')
    return true
  } catch {
    return false
  }
}

function parts(path: string) {
  return path.replace(/^\/+/, '').split('/').filter(Boolean)
}

async function parentOf(dir: DirHandle, path: string, create = false) {
  const segments = parts(path)
  const name = segments.pop() ?? ''
  let current = dir
  for (const segment of segments) {
    current = await current.getDirectoryHandle(segment, create ? { create: true } : undefined)
  }
  return { parent: current, name }
}

export async function readText(dir: DirHandle, path: string) {
  const { parent, name } = await parentOf(dir, path)
  const handle = await parent.getFileHandle(name)
  return (await handle.getFile()).text()
}

export async function writeText(dir: DirHandle, path: string, content: string) {
  const { parent, name } = await parentOf(dir, path, true)
  const handle = await parent.getFileHandle(name, { create: true })
  const writable = await handle.createWritable()
  await writable.write(content)
  await writable.close()
}

export async function writeBinary(dir: DirHandle, path: string, blob: Blob) {
  const { parent, name } = await parentOf(dir, path, true)
  const handle = await parent.getFileHandle(name, { create: true })
  const writable = await handle.createWritable()
  await writable.write(blob)
  await writable.close()
}

export async function removeFile(dir: DirHandle, path: string) {
  const { parent, name } = await parentOf(dir, path)
  await parent.removeEntry(name)
}

export async function fileExists(dir: DirHandle, path: string) {
  try {
    const { parent, name } = await parentOf(dir, path)
    await parent.getFileHandle(name)
    return true
  } catch {
    return false
  }
}

export async function listFiles(dir: DirHandle, path: string, extension: string) {
  const segments = parts(path)
  let current = dir
  for (const segment of segments) current = await current.getDirectoryHandle(segment)
  const files: FileHandle[] = []
  for await (const entry of current.values()) {
    if (entry.kind === 'file' && entry.name.toLowerCase().endsWith(extension.toLowerCase())) {
      files.push(entry)
    }
  }
  return files.sort((a, b) => a.name.localeCompare(b.name))
}

export async function readAllText(dir: DirHandle, path: string, extension: string) {
  const files = await listFiles(dir, path, extension)
  return Promise.all(
    files.map(async (file) => ({ name: file.name, text: await (await file.getFile()).text() })),
  )
}

/* ---------------- 记住上次选择的目录 ---------------- */

const DB_NAME = 'archive-admin'
const STORE = 'handles'
const KEY = 'project'

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function saveProjectHandle(handle: DirHandle) {
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put(handle, KEY)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
  db.close()
}

export async function loadProjectHandle() {
  const db = await openDb()
  const value = await new Promise<DirHandle | null>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const request = tx.objectStore(STORE).get(KEY)
    request.onsuccess = () => resolve((request.result as DirHandle | undefined) ?? null)
    request.onerror = () => reject(request.error)
  })
  db.close()
  return value
}

export async function forgetProjectHandle() {
  const db = await openDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).delete(KEY)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
  db.close()
}

export async function permissionState(dir: DirHandle): Promise<PermissionName> {
  if (!dir.queryPermission) return 'granted'
  return dir.queryPermission({ mode: 'readwrite' })
}

export async function requestPermission(dir: DirHandle): Promise<PermissionName> {
  if (!dir.requestPermission) return 'granted'
  return dir.requestPermission({ mode: 'readwrite' })
}
