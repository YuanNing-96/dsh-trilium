/**
 * The dsh-trilium configuration card for the Plugins page
 * (plugins.bundle.config). The plugin manager supplies the title, icon and
 * breadcrumb, and dispatches this slot with view: 'page'; the card renders the
 * form directly.
 *
 * Data path: reads/writes the host JSON store directly through the
 * /api/dsh-trilium/config routes — deliberately NOT the settings-namespace
 * document, which is allowlist-gated for third-party namespaces. The JSON
 * store (~/.dsh/dsh-trilium.json, 0600) is the single runtime source.
 */

import { useEffect, useState, type CSSProperties } from 'react'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client'
import type { TriliumApi } from './api.ts'
import type { TriliumConfigView } from '../protocol.ts'

/** The registration-side face the slot entry injects. */
export interface TriliumSettingsFace {
  api: TriliumApi
}

/** Props the plugin-page renderer binds for the card. */
export type TriliumSettingsCardProps =
  PropsRuntime<'plugins.bundle.config'>
  & PropsLocale<'dsh-trilium'>
  & InjectFace<TriliumSettingsFace>

interface Form {
  baseUrl: string
  token: string
  memoryEnabled: boolean
  memoryNoteId: string
  timeoutMs: string
  autoInject: boolean
  deleteConfirm: boolean
  tokenSet: boolean
}

const EMPTY: Form = {
  baseUrl: '',
  token: '',
  memoryEnabled: true,
  memoryNoteId: '',
  timeoutMs: '15000',
  autoInject: true,
  deleteConfirm: true,
  tokenSet: false,
}

const fieldStyle: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 0', borderTop: '1px solid var(--dsw-alias-border-l2)' }
const labelStyle: CSSProperties = { fontSize: 13, fontWeight: 500, color: 'var(--dsw-alias-label-primary)' }
const inputStyle: CSSProperties = {
  border: '1px solid var(--dsw-alias-border-l2)',
  background: 'var(--dsw-alias-bg-layer-2)',
  height: 34,
  borderRadius: 8,
  padding: '0 12px',
  fontSize: 13,
  color: 'var(--dsw-alias-label-primary)',
}
const hintStyle: CSSProperties = { color: 'var(--dsw-alias-label-secondary)', margin: 0, fontSize: 12, lineHeight: 1.5 }
const descriptionStyle: CSSProperties = { color: 'var(--dsw-alias-label-secondary)', margin: '0 0 4px', fontSize: 13, lineHeight: 1.5 }
const successStyle: CSSProperties = { color: 'var(--dsw-alias-state-success-primary)', fontSize: 12, margin: '8px 0 0' }
const errorStyle: CSSProperties = { color: 'var(--dsw-alias-state-error-primary)', fontSize: 12, margin: '8px 0 0' }
const buttonStyle: CSSProperties = {
  border: '1px solid var(--dsw-alias-border-l2)',
  background: 'var(--dsw-alias-bg-layer-2)',
  color: 'var(--dsw-alias-label-primary)',
  borderRadius: 8,
  padding: '6px 16px',
  fontSize: 13,
  cursor: 'pointer',
}

function TextField(props: { id: string; label: string; hint: string; value: string; disabled: boolean; password?: boolean; placeholder?: string; onEdit: (v: string) => void }) {
  return (
    <div style={fieldStyle}>
      <label style={labelStyle} htmlFor={props.id}>{props.label}</label>
      <input
        id={props.id}
        style={inputStyle}
        type={props.password === true ? 'password' : 'text'}
        autoComplete="off"
        placeholder={props.placeholder}
        value={props.value}
        disabled={props.disabled}
        onChange={(event) => { props.onEdit(event.target.value) }}
      />
      <p style={hintStyle}>{props.hint}</p>
    </div>
  )
}

function Toggle(props: { id: string; label: string; hint: string; checked: boolean; disabled: boolean; onEdit: (v: boolean) => void }) {
  return (
    <div style={fieldStyle}>
      <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }} htmlFor={props.id}>
        <input
          id={props.id}
          type="checkbox"
          checked={props.checked}
          disabled={props.disabled}
          onChange={(event) => { props.onEdit(event.target.checked) }}
        />
        <span>{props.label}</span>
      </label>
      <p style={hintStyle}>{props.hint}</p>
    </div>
  )
}

/**
 * Render the configuration form.
 * @param props - locale copy and the API client.
 * @returns the form.
 */
export function TriliumSettingsCard(props: TriliumSettingsCardProps) {
  const { t, api } = props
  const [form, setForm] = useState<Form>(EMPTY)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | undefined>()
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState<string | undefined>()
  const [busy, setBusy] = useState(false)
  const [testResult, setTestResult] = useState<'idle' | 'ok' | 'fail'>('idle')
  const [testMessage, setTestMessage] = useState<string | undefined>()

  // Load the stored config once when the card mounts.
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    api.getConfig().then(config => {
      if (cancelled) return
      setForm({
        baseUrl: config.baseUrl,
        token: '',
        memoryEnabled: config.memoryEnabled,
        memoryNoteId: config.memoryNoteId,
        timeoutMs: String(config.timeoutMs),
        autoInject: config.autoInject,
        deleteConfirm: config.deleteConfirm,
        tokenSet: config.tokenSet,
      })
      setLoading(false)
    }).catch((error: unknown) => {
      if (cancelled) return
      setLoadError(error instanceof Error ? error.message : String(error))
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [api])

  const save = async (): Promise<void> => {
    setSaving(true)
    setSaved(false)
    setSaveError(undefined)
    try {
      const config: TriliumConfigView = await api.putConfig({
        baseUrl: form.baseUrl,
        token: form.token,
        memoryEnabled: form.memoryEnabled,
        memoryNoteId: form.memoryNoteId,
        timeoutMs: Number.parseInt(form.timeoutMs, 10),
        autoInject: form.autoInject,
        deleteConfirm: form.deleteConfirm,
      })
      setForm(prev => ({ ...prev, token: '', tokenSet: config.tokenSet }))
      setSaved(true)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : String(error))
    } finally {
      setSaving(false)
    }
  }

  const runTest = async (): Promise<void> => {
    setBusy(true)
    setTestResult('idle')
    setTestMessage(undefined)
    try {
      const outcome = await api.test(form.baseUrl, form.token)
      if (outcome.ok) {
        setTestResult('ok')
        setTestMessage((outcome.appInfo?.appVersion ?? '') + ' · ' + (outcome.latencyMs ?? 0) + 'ms')
      } else {
        setTestResult('fail')
        setTestMessage(outcome.error ?? 'unknown')
      }
    } catch (error) {
      setTestResult('fail')
      setTestMessage(error instanceof Error ? error.message : String(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <p style={descriptionStyle}>{t('settings.description')}</p>
      {loading ? <p style={hintStyle}>{t('panel.loading')}</p> : null}
      {loadError !== undefined ? <p style={errorStyle}>{t('panel.error')}{loadError}</p> : null}
      {!loading && loadError === undefined
        ? (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <TextField id="tri-base-url" label={t('settings.baseUrl')} hint={t('settings.baseUrlHint')} value={form.baseUrl} disabled={saving} onEdit={(v) => { setForm(p => ({ ...p, baseUrl: v })); setSaved(false) }} />
            <TextField id="tri-token" label={t('settings.token')} hint={t('settings.tokenHint')} value={form.token} disabled={saving} password placeholder={form.tokenSet ? '已配置（留空保持不变）' : '粘贴 ETAPI token'} onEdit={(v) => { setForm(p => ({ ...p, token: v })); setSaved(false) }} />
            <TextField id="tri-timeout" label={t('settings.timeoutMs')} hint={t('settings.timeoutMsHint')} value={form.timeoutMs} disabled={saving} onEdit={(v) => { setForm(p => ({ ...p, timeoutMs: v })); setSaved(false) }} />
            <Toggle id="tri-memory-enabled" label={t('settings.memoryEnabled')} hint={t('settings.memoryEnabledHint')} checked={form.memoryEnabled} disabled={saving} onEdit={(v) => { setForm(p => ({ ...p, memoryEnabled: v })); setSaved(false) }} />
            <TextField id="tri-memory" label={t('settings.memoryNoteId')} hint={t('settings.memoryNoteIdHint')} value={form.memoryNoteId} disabled={saving || !form.memoryEnabled} onEdit={(v) => { setForm(p => ({ ...p, memoryNoteId: v })); setSaved(false) }} />
            <Toggle id="tri-auto-inject" label={t('settings.autoInject')} hint={t('settings.autoInjectHint')} checked={form.autoInject} disabled={saving || !form.memoryEnabled} onEdit={(v) => { setForm(p => ({ ...p, autoInject: v })); setSaved(false) }} />
            <Toggle id="tri-delete-confirm" label={t('settings.deleteConfirm')} hint={t('settings.deleteConfirmHint')} checked={form.deleteConfirm} disabled={saving} onEdit={(v) => { setForm(p => ({ ...p, deleteConfirm: v })); setSaved(false) }} />

            {saved ? <p style={successStyle}>{t('settings.saved')}</p> : null}
            {saveError !== undefined ? <p style={errorStyle}>{t('settings.saveFailed')}{saveError}</p> : null}
            {testResult === 'ok' ? <p style={successStyle}>{t('settings.testOk')} {testMessage}</p> : null}
            {testResult === 'fail' ? <p style={errorStyle}>{t('settings.testFail')}{testMessage}</p> : null}

            <div style={{ display: 'flex', gap: 10, padding: '14px 0 4px' }}>
              <button type="button" style={buttonStyle} disabled={busy || saving || form.baseUrl.trim() === ''} onClick={() => { void runTest() }}>
                {busy ? t('settings.testing') : t('settings.test')}
              </button>
              <button type="button" style={{ ...buttonStyle, borderColor: 'transparent' }} disabled={saving} onClick={() => { void save() }}>
                {saving ? t('settings.saving') : t('settings.save')}
              </button>
            </div>
          </div>
        )
        : null}
    </div>
  )
}
