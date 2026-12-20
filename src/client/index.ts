/**
 * Browser-half entry for dsh-trilium — runs inside the dsh web GUI.
 *
 * Registers the locale dictionaries and one plugin configuration card
 * (plugins.bundle.config, on the Plugins page). The card reads/writes the host
 * JSON store through the /api/dsh-trilium routes.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type {} from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-slots/client'
import { TriliumApi } from './api.ts'
import { zh, type TriliumKey } from './locales.ts'
import { TriliumSettingsCard, type TriliumSettingsFace } from './TriliumSettingsCard.tsx'

/** Locale namespace this plugin owns. */
const NS = 'dsh-trilium'

/** Bundle package name; plugins.bundle.config is keyed by this. */
const PACKAGE_NAME = 'dsh-trilium'

declare module '@deepseek-ai/dsh-client-ui-slots/client' {
  interface LocaleNamespaceMap {
    /** dsh-trilium surface copy. */
    'dsh-trilium': TriliumKey
  }
}

/** Required services (the slot and locale services must be up first). */
export const inject = ['slots', 'locale']

/** Type-only surface. */
export type { TriliumSettingsCardProps } from './TriliumSettingsCard.tsx'
export type { TriliumKey } from './locales.ts'

/**
 * Mount the Trilium surfaces.
 * @param ctx - client root context (slots + locale services).
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en: zh }), 'dsh-trilium: dictionaries')

  const api = new TriliumApi()

  // The bundle's own configuration page in the Plugins manager. The slot is
  // dispatched with view: 'page'; the key is the bundle package name, not the
  // settings entry id. The host JSON store remains the single runtime source.
  ctx.effect(
    () => ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
      name: 'plugins.bundle.config',
      key: PACKAGE_NAME,
      locale: NS,
      inject: (): TriliumSettingsFace => ({ api }),
    }, TriliumSettingsCard)),
    'dsh-trilium: plugin config',
  )
}
