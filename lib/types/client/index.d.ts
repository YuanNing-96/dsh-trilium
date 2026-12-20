/**
 * Browser-half entry for dsh-trilium — runs inside the dsh web GUI.
 *
 * Registers the locale dictionaries and one plugin configuration card
 * (plugins.bundle.config, on the Plugins page). The card reads/writes the host
 * JSON store through the /api/dsh-trilium routes.
 */
import type { Context as ClientContext } from '@deepseek-ai/cordis';
import { type TriliumKey } from './locales.ts';
declare module '@deepseek-ai/dsh-client-ui-slots/client' {
    interface LocaleNamespaceMap {
        /** dsh-trilium surface copy. */
        'dsh-trilium': TriliumKey;
    }
}
/** Required services (the slot and locale services must be up first). */
export declare const inject: string[];
/** Type-only surface. */
export type { TriliumSettingsCardProps } from './TriliumSettingsCard.tsx';
export type { TriliumKey } from './locales.ts';
/**
 * Mount the Trilium surfaces.
 * @param ctx - client root context (slots + locale services).
 */
export declare function apply(ctx: ClientContext): void;
