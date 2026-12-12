import { useCallback, useEffect, useState } from 'react'
import type { DirHandle } from './fs'
import {
  forgetProjectHandle,
  loadProjectHandle,
  permissionState,
  pickProjectDir,
  requestPermission,
  saveProjectHandle,
  supportsFileSystemAccess,
  verifyProjectDir,
} from './fs'

export type DirStatus = 'loading' | 'unsupported' | 'empty' | 'locked' | 'ready' | 'error'

export function useProjectDir() {
  const [dir, setDir] = useState<DirHandle | null>(null)
  const [status, setStatus] = useState<DirStatus>('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true

    const restore = async () => {
      if (!supportsFileSystemAccess()) {
        if (alive) setStatus('unsupported')
        return
      }
      const stored = await loadProjectHandle()
      if (!alive) return
      if (!stored || !(await verifyProjectDir(stored))) {
        if (alive) setStatus('empty')
        return
      }
      const permission = await permissionState(stored)
      if (!alive) return
      setDir(stored)
      setStatus(permission === 'granted' ? 'ready' : 'locked')
    }

    restore().catch((reason: unknown) => {
      if (!alive) return
      setError(reason instanceof Error ? reason.message : '读取项目目录失败')
      setStatus('error')
    })

    return () => {
      alive = false
    }
  }, [])

  const connect = useCallback(async () => {
    try {
      const picked = await pickProjectDir()
      if (!(await verifyProjectDir(picked))) {
        setError('这不是项目根目录。请选择包含 package.json 与 content/journal 的文件夹。')
        return false
      }
      await saveProjectHandle(picked)
      setDir(picked)
      setError('')
      setStatus('ready')
      return true
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === 'AbortError') return false
      setError(reason instanceof Error ? reason.message : '打开目录失败')
      return false
    }
  }, [])

  const unlock = useCallback(async () => {
    if (!dir) return
    const permission = await requestPermission(dir)
    if (permission === 'granted') {
      setError('')
      setStatus('ready')
    } else {
      setError('没有获得写入权限，请重新授权或重新选择目录。')
    }
  }, [dir])

  const disconnect = useCallback(async () => {
    await forgetProjectHandle()
    setDir(null)
    setStatus('empty')
    setError('')
  }, [])

  return { dir, status, error, connect, unlock, disconnect }
}
