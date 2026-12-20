import { TriliumApi } from "./api.js";
import { zh } from "./locales.js";
import { TriliumSettingsCard } from "./TriliumSettingsCard.js";
/** Locale namespace this plugin owns. */
const NS = 'dsh-trilium';
/** Bundle package name; plugins.bundle.config is keyed by this. */
const PACKAGE_NAME = 'dsh-trilium';
/** Required services (the slot and locale services must be up first). */
export const inject = ['slots', 'locale'];
/**
 * Mount the Trilium surfaces.
 * @param ctx - client root context (slots + locale services).
 */
export function apply(ctx) {
    ctx.effect(() => ctx.locale.register(NS, { zh, en: zh }), 'dsh-trilium: dictionaries');
    const api = new TriliumApi();
    // The bundle's own configuration page in the Plugins manager. The slot is
    // dispatched with view: 'page'; the key is the bundle package name, not the
    // settings entry id. The host JSON store remains the single runtime source.
    ctx.effect(() => ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
        name: 'plugins.bundle.config',
        key: PACKAGE_NAME,
        locale: NS,
        inject: () => ({ api }),
    }, TriliumSettingsCard)), 'dsh-trilium: plugin config');
}
