/**
 * dsh-trilium — host half. Mounts the ETAPI client, the /api/dsh-trilium
 * route family (config store + browser helpers), the agent tools
 * (trilium_*), the system-prompt announcement (plugin capabilities + memory
 * rules) and the live memory-index section (auto-injected per session when
 * enabled). The memory master switch removes the memory tools, index and
 * guidance while leaving the notes tools available. The browser half
 * (./client) renders the bundle configuration card on the Plugins page.
 */
import z from '@deepseek-ai/schemastery';
import { TriliumEtapi } from "./etapi.js";
import { buildMemoryIndex, readCachedIndex, triliumGuidance } from "./memory.js";
import { readConfig } from "./store.js";
import { makeRoutes } from "./routes.js";
import { triliumAppInfoTool, triliumAttributeTool, triliumCreateNoteTool, triliumDeleteNoteTool, triliumExportTool, triliumGetNoteTool, triliumHistoryTool, triliumListChildrenTool, triliumSearchTool, triliumUndeleteNoteTool, triliumUpdateNoteTool, } from "./tools.js";
import { triliumRecallTool, triliumRememberTool, triliumWeeklyReportTool, } from "./tools-memory.js";
import { triliumAttachmentTool, triliumBackupTool, triliumCalendarTool, triliumCloneTool, triliumImportTool, triliumRevisionsTool, } from "./tools-extra.js";
/** Stable cordis plugin name. */
export const name = 'trilium';
/** Services required before the Trilium surfaces can mount. */
export const inject = ['webServer', 'tools', 'systemPrompt'];
export const Config = z.object({
    enabled: z.boolean().default(true),
    announceToAgent: z.boolean().default(true),
});
/** Schema default, re-read for hand-built test contexts. */
const DEFAULT_ANNOUNCE = true;
/** Order of the announcement section within the tool-guidance band. */
const SECTION_ORDER = 150;
/** Order of the live memory-index section (after the announcement). */
const MEMORY_SECTION_ORDER = 152;
/** Prefix line for the injected index section. */
const TRILIUM_GUIDANCE_INDEX_PREFIX = '【Trilium 记忆索引（自动注入，autoInject 可关）】';
export function apply(ctx, config) {
    const resolve = () => {
        const value = config ?? {};
        return {
            announceToAgent: value.announceToAgent ?? DEFAULT_ANNOUNCE,
            enabled: value.enabled ?? true,
        };
    };
    const etapi = new TriliumEtapi(() => readConfig());
    const baseToolFactories = [
        () => triliumAppInfoTool(etapi),
        () => triliumSearchTool(etapi),
        () => triliumGetNoteTool(etapi),
        () => triliumListChildrenTool(etapi),
        () => triliumCreateNoteTool(etapi, () => readConfig()),
        () => triliumUpdateNoteTool(etapi),
        () => triliumDeleteNoteTool(etapi, () => readConfig()),
        () => triliumUndeleteNoteTool(etapi),
        () => triliumAttributeTool(etapi),
        () => triliumExportTool(etapi),
        () => triliumHistoryTool(etapi),
        () => triliumWeeklyReportTool(etapi, () => readConfig()),
        () => triliumCloneTool(etapi),
        () => triliumAttachmentTool(etapi),
        () => triliumCalendarTool(etapi),
        () => triliumBackupTool(etapi),
        () => triliumImportTool(etapi),
        () => triliumRevisionsTool(etapi),
    ];
    const memoryToolFactories = [
        () => triliumRememberTool(etapi, () => readConfig()),
        () => triliumRecallTool(etapi, () => readConfig()),
    ];
    let disposeSection;
    let disposeMemorySection;
    let disposeRoutes;
    let disposeBaseTools;
    let disposeMemoryTools;
    /** Remove the memory tools (when the user turns the master switch off). */
    const stopMemoryTools = () => {
        if (disposeMemoryTools !== undefined) {
            disposeMemoryTools();
            disposeMemoryTools = undefined;
        }
    };
    /**
     * Reconcile the memory tools with the current store. Called at plugin load
     * and after the browser saves the memory master switch.
     */
    const syncMemoryTools = () => {
        stopMemoryTools();
        if (!readConfig().memoryEnabled)
            return;
        disposeMemoryTools = ctx.effect(() => {
            const disposers = memoryToolFactories.map(factory => ctx.tools.register(factory()));
            return () => { for (const dispose of disposers)
                dispose(); };
        }, 'dsh-trilium: memory tools');
    };
    const routes = makeRoutes({
        etapi,
        onMemoryEnabledChange: () => syncMemoryTools(),
    });
    // Warm the memory-index cache in the background so the first session
    // assembly already has an index (the section provider reads cache sync).
    let indexReady = false;
    const warmIndex = () => {
        if (indexReady)
            return;
        const cfg = readConfig();
        if (!cfg.memoryEnabled || !cfg.autoInject)
            return;
        indexReady = true;
        void buildMemoryIndex(etapi, cfg).catch(() => undefined);
    };
    warmIndex();
    const sync = () => {
        if (disposeSection !== undefined) {
            disposeSection();
            disposeSection = undefined;
        }
        if (disposeMemorySection !== undefined) {
            disposeMemorySection();
            disposeMemorySection = undefined;
        }
        if (disposeRoutes !== undefined) {
            disposeRoutes();
            disposeRoutes = undefined;
        }
        if (disposeBaseTools !== undefined) {
            disposeBaseTools();
            disposeBaseTools = undefined;
        }
        stopMemoryTools();
        const value = resolve();
        if (!value.enabled)
            return;
        if (value.announceToAgent) {
            disposeSection = ctx.systemPrompt.section({
                name: 'plugin:dsh-trilium',
                order: SECTION_ORDER,
                text: () => triliumGuidance(readConfig().memoryEnabled),
            });
        }
        disposeMemorySection = ctx.systemPrompt.section({
            name: 'plugin:dsh-trilium:memory-index',
            order: MEMORY_SECTION_ORDER,
            text: () => {
                const cfg = readConfig();
                if (!cfg.memoryEnabled || !cfg.autoInject)
                    return '';
                void buildMemoryIndex(etapi, cfg).catch(() => undefined);
                return '\n' + TRILIUM_GUIDANCE_INDEX_PREFIX + '\n' + readCachedIndex();
            },
        });
        disposeRoutes = ctx.effect(() => {
            const disposers = routes.map(route => ctx.webServer.register(route));
            return () => { for (const dispose of disposers)
                dispose(); };
        }, 'dsh-trilium: routes');
        disposeBaseTools = ctx.effect(() => {
            const disposers = baseToolFactories.map(factory => ctx.tools.register(factory()));
            return () => { for (const dispose of disposers)
                dispose(); };
        }, 'dsh-trilium: tools');
        syncMemoryTools();
    };
    // The browser half registers its card into the plugins.bundle.config slot
    // (keyed by the package name) and reads/writes the connection values
    // directly through the /api/dsh-trilium routes. These values live in
    // ~/.dsh/dsh-trilium.json; the card does not require a settings namespace.
    sync();
}
