import { useCallback, useEffect, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { DirHandle } from './fs'
import { readText, writeBinary, writeText } from './fs'
import { linesToArray } from './md'
import { Field, Input, TextArea } from './fields'
import { archiveImage } from '../lib/images'
import type { WorldSnapshot } from '../data/site'
import { fileToWebp, formatBytes } from './image'
import styles from './admin.module.css'

type SiteInfo = {
  name: string
  shortName: string
  tagline: string
  taglineCn: string
  description: string
  est: string
  email: string
  location: string
}

type SocialLink = { label: string; value: string; href: string }

type HomeCopy = {
  kicker: string
  titleLines: string[]
  lede: string
  sub: string
  cta: string
  enterHint: string
  facts: string[]
}

const EMPTY_SITE: SiteInfo = {
  name: '',
  shortName: '',
  tagline: '',
  taglineCn: '',
  description: '',
  est: '',
  email: '',
  location: '',
}

const EMPTY_HOME: HomeCopy = {
  kicker: '',
  titleLines: ['', '', ''],
  lede: '',
  sub: '',
  cta: '',
  enterHint: '',
  facts: [],
}

const EMPTY_SNAPSHOT: WorldSnapshot = {
  image: '',
  imagePrompt: '',
  imageSize: 'portrait_4_3',
  alt: '',
  caption: '',
}

export function SiteAdmin({ dir, onChanged }: { dir: DirHandle; onChanged: () => void }) {
  const [site, setSite] = useState<SiteInfo>(EMPTY_SITE)
  const [socials, setSocials] = useState<SocialLink[]>([])
  const [home, setHome] = useState<HomeCopy>(EMPTY_HOME)
  const [snapshot, setSnapshot] = useState<WorldSnapshot>(EMPTY_SNAPSHOT)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      const [siteRaw, homeRaw] = await Promise.all([
        readText(dir, 'content/site.json'),
        readText(dir, 'content/home.json'),
      ])
      const siteData = JSON.parse(siteRaw) as {
        site: SiteInfo
        socialLinks: SocialLink[]
        world?: { snapshot?: WorldSnapshot }
      }
      const homeData = JSON.parse(homeRaw) as HomeCopy
      setSite(siteData.site)
      setSocials(siteData.socialLinks ?? [])
      setSnapshot({ ...EMPTY_SNAPSHOT, ...siteData.world?.snapshot })
      setHome({
        ...homeData,
        titleLines: [
          homeData.titleLines?.[0] ?? '',
          homeData.titleLines?.[1] ?? '',
          homeData.titleLines?.[2] ?? '',
        ],
        facts: homeData.facts ?? [],
      })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '读取站点配置失败')
    }
  }, [dir])

  useEffect(() => {
    void load()
  }, [load])

  const updateSite = <K extends keyof SiteInfo>(key: K, value: string) => {
    setSite((previous) => ({ ...previous, [key]: value }))
    setNotice('')
  }

  const updateHome = <K extends keyof HomeCopy>(key: K, value: HomeCopy[K]) => {
    setHome((previous) => ({ ...previous, [key]: value }))
    setNotice('')
  }

  const updateLine = (position: number, value: string) => {
    setHome((previous) => {
      const titleLines = [...previous.titleLines]
      titleLines[position] = value
      return { ...previous, titleLines }
    })
    setNotice('')
  }

  const updateSocial = (position: number, key: keyof SocialLink, value: string) => {
    setSocials((previous) =>
      previous.map((link, index) => (index === position ? { ...link, [key]: value } : link)),
    )
    setNotice('')
  }

  const updateSnapshot = <K extends keyof WorldSnapshot>(key: K, value: WorldSnapshot[K]) => {
    setSnapshot((previous) => ({ ...previous, [key]: value }))
    setNotice('')
  }

  const uploadSnapshot = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const blob = await fileToWebp(file, 'tall')
      const name = `world-snapshot-${Date.now()}.webp`
      await writeBinary(dir, `public/photos/${name}`, blob)
      updateSnapshot('image', `/photos/${name}`)
      setNotice(`已写入 /photos/${name} · ${formatBytes(blob.size)}，记得点保存。`)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '上传失败')
    } finally {
      setBusy(false)
    }
  }

  const save = async () => {
    if (!site.name.trim() || !site.email.trim()) {
      setError('站点名称与邮箱不能为空')
      return
    }
    setBusy(true)
    setError('')
    try {
      const links = socials.filter((link) => link.label.trim() || link.value.trim() || link.href.trim())
      await writeText(
        dir,
        'content/site.json',
        `${JSON.stringify({ site, socialLinks: links, world: { snapshot } }, null, 2)}\n`,
      )
      await writeText(dir, 'content/home.json', `${JSON.stringify(home, null, 2)}\n`)
      setSocials(links)
      setNotice('站点与首页文案已保存')
      onChanged()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '保存失败')
    } finally {
      setBusy(false)
    }
  }

  const placeholder = /yourname|personalarchive\.studio/.test(JSON.stringify({ site, socials }))
  const snapshotPreview =
    snapshot.image ||
    (snapshot.imagePrompt ? archiveImage(snapshot.imagePrompt, snapshot.imageSize) : '')

  return (
    <div className={styles.panel}>
      <header className={styles.panelHead}>
        <div>
          <p className={styles.eyebrow}>05 — SITE &amp; HOME</p>
          <h2 className={styles.panelTitle}>站点信息与首页文案</h2>
        </div>
        <div className={styles.editorActions}>
          <a className={styles.small} href="#/" target="_blank" rel="noreferrer">
            预览首页 ↗
          </a>
          <button type="button" className={styles.primary} onClick={() => void save()} disabled={busy}>
            {busy ? '保存中…' : '保存'}
          </button>
        </div>
      </header>

      {error ? <p className={styles.error}>{error}</p> : null}
      {notice ? <p className={styles.notice}>{notice}</p> : null}
      {placeholder ? <p className={styles.warnLine}>检测到 yourname / personalarchive.studio 占位内容，记得换成真实账号。</p> : null}

      <section className={styles.subPanel}>
        <h3 className={styles.notesTitle}>站点信息</h3>
        <div className={styles.formGrid}>
          <Field label="站点名称" wide>
            <Input value={site.name} onChange={(event) => updateSite('name', event.target.value)} />
          </Field>
          <Field label="短名称">
            <Input value={site.shortName} onChange={(event) => updateSite('shortName', event.target.value)} />
          </Field>
          <Field label="成立年份">
            <Input value={site.est} onChange={(event) => updateSite('est', event.target.value)} />
          </Field>
          <Field label="邮箱">
            <Input value={site.email} onChange={(event) => updateSite('email', event.target.value)} />
          </Field>
          <Field label="所在地">
            <Input value={site.location} onChange={(event) => updateSite('location', event.target.value)} />
          </Field>
          <Field label="英文标语" wide>
            <Input value={site.tagline} onChange={(event) => updateSite('tagline', event.target.value)} />
          </Field>
          <Field label="中文标语" wide>
            <Input value={site.taglineCn} onChange={(event) => updateSite('taglineCn', event.target.value)} />
          </Field>
          <Field label="SEO 描述" wide>
            <TextArea
              rows={2}
              value={site.description}
              onChange={(event) => updateSite('description', event.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className={styles.subPanel}>
        <h3 className={styles.notesTitle}>MY WORLD 手记照片</h3>
        <p className={styles.hint}>/world 页右侧那张图。上传照片会自动裁剪为竖版并转成 webp。</p>
        <div className={styles.formGrid}>
          <Field label="图片路径" hint="public 下的路径；留空则使用下方描述生成" wide>
            <Input
              value={snapshot.image}
              placeholder="/photos/world-snapshot.webp"
              onChange={(event) => updateSnapshot('image', event.target.value)}
            />
          </Field>
          <Field label="替换图片" wide>
            <div className={styles.uploadRow}>
              <input type="file" accept="image/*" onChange={(event) => void uploadSnapshot(event)} />
              {snapshotPreview ? (
                <span className={styles.thumbWrap}>
                  <img className={styles.thumb} src={snapshotPreview} alt="" />
                </span>
              ) : null}
            </div>
          </Field>
          <Field label="图注" wide>
            <Input
              value={snapshot.caption}
              onChange={(event) => updateSnapshot('caption', event.target.value)}
            />
          </Field>
          <Field label="图片描述" hint="alt 文本" wide>
            <Input
              value={snapshot.alt}
              onChange={(event) => updateSnapshot('alt', event.target.value)}
            />
          </Field>
          <Field label="AI 生成描述" hint="没有上传图片时用于生成占位图" wide>
            <TextArea
              rows={3}
              value={snapshot.imagePrompt}
              onChange={(event) => updateSnapshot('imagePrompt', event.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className={styles.subPanel}>
        <div className={styles.listHead}>
          <h3 className={styles.notesTitle}>社交与联系方式</h3>
          <button
            type="button"
            className={styles.small}
            onClick={() => setSocials((previous) => [...previous, { label: '', value: '', href: '' }])}
          >
            + 添加
          </button>
        </div>
        <div className={styles.socialList}>
          {socials.map((link, position) => (
            <div key={position} className={styles.socialRow}>
              <Input
                aria-label="标签"
                placeholder="GITHUB"
                value={link.label}
                onChange={(event) => updateSocial(position, 'label', event.target.value)}
              />
              <Input
                aria-label="显示文本"
                placeholder="github.com/yourname"
                value={link.value}
                onChange={(event) => updateSocial(position, 'value', event.target.value)}
              />
              <Input
                aria-label="链接"
                placeholder="https://github.com/yourname"
                value={link.href}
                onChange={(event) => updateSocial(position, 'href', event.target.value)}
              />
              <button
                type="button"
                className={styles.small}
                onClick={() => setSocials((previous) => previous.filter((_, index) => index !== position))}
              >
                移除
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.subPanel}>
        <h3 className={styles.notesTitle}>首页 Hero</h3>
        <div className={styles.formGrid}>
          <Field label="顶部小字">
            <Input value={home.kicker} onChange={(event) => updateHome('kicker', event.target.value)} />
          </Field>
          <Field label="按钮文字">
            <Input value={home.cta} onChange={(event) => updateHome('cta', event.target.value)} />
          </Field>
          {[0, 1, 2].map((position) => (
            <Field
              key={position}
              label={`标题第 ${position + 1} 行`}
              hint={position === 1 ? '带下划线与高亮' : undefined}
            >
              <Input
                value={home.titleLines[position] ?? ''}
                onChange={(event) => updateLine(position, event.target.value)}
              />
            </Field>
          ))}
          <Field label="中文副标题" wide>
            <Input value={home.lede} onChange={(event) => updateHome('lede', event.target.value)} />
          </Field>
          <Field label="英文副标题" wide>
            <Input value={home.sub} onChange={(event) => updateHome('sub', event.target.value)} />
          </Field>
          <Field label="进入提示" wide>
            <Input value={home.enterHint} onChange={(event) => updateHome('enterHint', event.target.value)} />
          </Field>
          <Field label="关注领域" hint="每行一个，建议 4 个" wide>
            <TextArea
              rows={4}
              value={home.facts.join('\n')}
              onChange={(event) => updateHome('facts', linesToArray(event.target.value))}
            />
          </Field>
        </div>
      </section>
    </div>
  )
}
