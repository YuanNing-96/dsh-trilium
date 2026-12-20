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
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client';
import type { TriliumApi } from './api.ts';
/** The registration-side face the slot entry injects. */
export interface TriliumSettingsFace {
    api: TriliumApi;
}
/** Props the plugin-page renderer binds for the card. */
export type TriliumSettingsCardProps = PropsRuntime<'plugins.bundle.config'> & PropsLocale<'dsh-trilium'> & InjectFace<TriliumSettingsFace>;
/**
 * Render the configuration form.
 * @param props - locale copy and the API client.
 * @returns the form.
 */
export declare function TriliumSettingsCard(props: TriliumSettingsCardProps): import("react").JSX.Element;
