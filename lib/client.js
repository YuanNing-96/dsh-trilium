window.__ModuleLoader__.load({
	id: "dsh-trilium",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/protocol.ts
		const TRILIUM_API = {
			config: "/api/dsh-trilium/config",
			test: "/api/dsh-trilium/test",
			search: "/api/dsh-trilium/search",
			note: "/api/dsh-trilium/note",
			children: "/api/dsh-trilium/children"
		};
		//#endregion
		//#region src/client/api.ts
		/**
		* Browser-side API client for the /api/dsh-trilium route family. The only
		* data access path the settings card and sidebar panel use — plain fetch,
		* same origin (loopback).
		*/
		/** Error carrying the route's JSON error message. */
		var TriliumApiError = class extends Error {
			constructor(message) {
				super(message);
				this.name = "TriliumApiError";
			}
		};
		/** Parse a JSON response or throw a TriliumApiError. */
		async function readJson(response) {
			let body;
			try {
				body = await response.json();
			} catch {
				throw new TriliumApiError("HTTP " + response.status + ": invalid JSON response");
			}
			if (!response.ok) throw new TriliumApiError(typeof body === "object" && body !== null && typeof body.error === "string" ? body.error : "HTTP " + response.status);
			return body;
		}
		/** Query-string helper. */
		function query(params) {
			const search = new URLSearchParams();
			for (const [key, value] of Object.entries(params)) if (value !== void 0 && value !== "") search.set(key, String(value));
			const text = search.toString();
			return text === "" ? "" : "?" + text;
		}
		/** The browser half's data entry point. */
		var TriliumApi = class {
			async getConfig() {
				return (await readJson(await fetch(TRILIUM_API.config))).config;
			}
			async putConfig(patch) {
				return (await readJson(await fetch(TRILIUM_API.config, {
					method: "PUT",
					headers: { "content-type": "application/json" },
					body: JSON.stringify(patch)
				}))).config;
			}
			/** Test a candidate connection (unsaved values allowed). */
			async test(baseUrl, token) {
				return (await readJson(await fetch(TRILIUM_API.test, {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({
						baseUrl,
						token
					})
				}))).result;
			}
			async search(search, ancestorNoteId) {
				return (await readJson(await fetch(TRILIUM_API.search + query({
					search,
					ancestorNoteId
				})))).results;
			}
			async getNote(noteId, withContent = false) {
				return readJson(await fetch(TRILIUM_API.note + query({
					noteId,
					content: withContent ? 1 : void 0
				})));
			}
			async getChildren(noteId = "root") {
				return (await readJson(await fetch(TRILIUM_API.children + query({ noteId })))).children;
			}
		};
		//#endregion
		//#region src/client/locales.ts
		/** Locale copy for the dsh-trilium surfaces (Chinese only by decision). */
		/** Chinese copy (the plugin's UI language). */
		const zh = {
			"settings.expand": "展开设置",
			"settings.collapse": "收起设置",
			"settings.notExposed": "当前 DSH 版本未向设置页暴露本插件的配置命名空间，表单不可用。可编辑 ~/.dsh/settings.yaml 直接配置后重启。",
			"settings.unsaved": "未保存",
			"settings.readOnly": "当前部署的设置只读。",
			"settings.saveFailed": "部署未接受这些值，已保留供你修改。",
			"settings.discard": "放弃",
			"settings.save": "保存",
			"settings.saved": "已保存 ✓",
			"settings.saving": "保存中…",
			"settings.overridden": "已覆盖",
			"settings.reset": "恢复默认",
			"settings.inherit": "继承",
			"settings.on": "开",
			"settings.off": "关",
			"settings.invalidNumber": "请输入数字，留空则使用默认值。",
			"settings.title": "Trilium 记忆库",
			"settings.description": "ETAPI 连接与功能行为：服务器地址、token、记忆开关、默认记忆目录、自动注入等",
			"settings.baseUrl": "服务器地址 (ETAPI base URL)",
			"settings.baseUrlHint": "例如 https://your-host/etapi",
			"settings.token": "ETAPI token",
			"settings.tokenHint": "在 Trilium 的 Options → ETAPI 生成；留空保存则保持原值不变",
			"settings.memoryNoteId": "默认记忆目录 noteId",
			"settings.memoryNoteIdHint": "AI 记忆默认写入此目录（留空则用 root 根笔记）",
			"settings.timeoutMs": "请求超时（毫秒）",
			"settings.timeoutMsHint": "默认 15000（15 秒）",
			"settings.memoryEnabled": "启用记忆功能",
			"settings.memoryEnabledHint": "关闭后隐藏 trilium_remember / trilium_recall 工具，不注入记忆索引，也不在系统提示中写入记忆规则；笔记与周报工具保留",
			"settings.autoInject": "会话开始自动注入记忆索引",
			"settings.autoInjectHint": "把记忆目录索引摘要注入每次会话开头，可关闭",
			"settings.deleteConfirm": "删除笔记需 confirm 确认",
			"settings.deleteConfirmHint": "删除笔记进回收站，可恢复",
			"settings.announce": "在系统提示中声明本插件",
			"settings.announceHint": "向 agent 说明本插件的能力；记忆功能开启时包含记忆规则",
			"settings.enabled": "启用插件",
			"settings.enabledHint": "总开关（工具、路由、提示段）",
			"settings.test": "测试连接",
			"settings.testing": "测试中…",
			"settings.testOk": "连接成功：",
			"settings.testFail": "连接失败：",
			"entry.label": "Trilium",
			"entry.tooltip": "Trilium 笔记浏览器",
			"panel.searchPlaceholder": "搜索笔记（Trilium 语法）…",
			"panel.searching": "搜索中…",
			"panel.noResults": "（无结果）",
			"panel.error": "错误：",
			"panel.loading": "加载中…",
			"panel.empty": "（空）",
			"panel.back": "← 返回",
			"panel.contentEmpty": "（无内容）",
			"panel.notConfigured": "尚未配置 Trilium：请在 插件 → dsh-trilium 中填写服务器地址与 token。",
			"panel.openSettings": "打开设置"
		};
		//#endregion
		//#region src/client/TriliumSettingsCard.tsx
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
		const EMPTY = {
			baseUrl: "",
			token: "",
			memoryEnabled: true,
			memoryNoteId: "",
			timeoutMs: "15000",
			autoInject: true,
			deleteConfirm: true,
			tokenSet: false
		};
		const fieldStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 6,
			padding: "12px 0",
			borderTop: "1px solid var(--dsw-alias-border-l2)"
		};
		const labelStyle = {
			fontSize: 13,
			fontWeight: 500,
			color: "var(--dsw-alias-label-primary)"
		};
		const inputStyle = {
			border: "1px solid var(--dsw-alias-border-l2)",
			background: "var(--dsw-alias-bg-layer-2)",
			height: 34,
			borderRadius: 8,
			padding: "0 12px",
			fontSize: 13,
			color: "var(--dsw-alias-label-primary)"
		};
		const hintStyle = {
			color: "var(--dsw-alias-label-secondary)",
			margin: 0,
			fontSize: 12,
			lineHeight: 1.5
		};
		const descriptionStyle = {
			color: "var(--dsw-alias-label-secondary)",
			margin: "0 0 4px",
			fontSize: 13,
			lineHeight: 1.5
		};
		const successStyle = {
			color: "var(--dsw-alias-state-success-primary)",
			fontSize: 12,
			margin: "8px 0 0"
		};
		const errorStyle = {
			color: "var(--dsw-alias-state-error-primary)",
			fontSize: 12,
			margin: "8px 0 0"
		};
		const buttonStyle = {
			border: "1px solid var(--dsw-alias-border-l2)",
			background: "var(--dsw-alias-bg-layer-2)",
			color: "var(--dsw-alias-label-primary)",
			borderRadius: 8,
			padding: "6px 16px",
			fontSize: 13,
			cursor: "pointer"
		};
		function TextField(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: fieldStyle,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
						style: labelStyle,
						htmlFor: props.id,
						children: props.label
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						id: props.id,
						style: inputStyle,
						type: props.password === true ? "password" : "text",
						autoComplete: "off",
						placeholder: props.placeholder,
						value: props.value,
						disabled: props.disabled,
						onChange: (event) => {
							props.onEdit(event.target.value);
						}
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: hintStyle,
						children: props.hint
					})
				]
			});
		}
		function Toggle(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: fieldStyle,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
					style: {
						...labelStyle,
						display: "flex",
						alignItems: "center",
						gap: 8,
						cursor: "pointer"
					},
					htmlFor: props.id,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
						id: props.id,
						type: "checkbox",
						checked: props.checked,
						disabled: props.disabled,
						onChange: (event) => {
							props.onEdit(event.target.checked);
						}
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: props.label })]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					style: hintStyle,
					children: props.hint
				})]
			});
		}
		/**
		* Render the configuration form.
		* @param props - locale copy and the API client.
		* @returns the form.
		*/
		function TriliumSettingsCard(props) {
			const { t, api } = props;
			const [form, setForm] = (0, react.useState)(EMPTY);
			const [loading, setLoading] = (0, react.useState)(true);
			const [loadError, setLoadError] = (0, react.useState)();
			const [saving, setSaving] = (0, react.useState)(false);
			const [saved, setSaved] = (0, react.useState)(false);
			const [saveError, setSaveError] = (0, react.useState)();
			const [busy, setBusy] = (0, react.useState)(false);
			const [testResult, setTestResult] = (0, react.useState)("idle");
			const [testMessage, setTestMessage] = (0, react.useState)();
			(0, react.useEffect)(() => {
				let cancelled = false;
				setLoading(true);
				api.getConfig().then((config) => {
					if (cancelled) return;
					setForm({
						baseUrl: config.baseUrl,
						token: "",
						memoryEnabled: config.memoryEnabled,
						memoryNoteId: config.memoryNoteId,
						timeoutMs: String(config.timeoutMs),
						autoInject: config.autoInject,
						deleteConfirm: config.deleteConfirm,
						tokenSet: config.tokenSet
					});
					setLoading(false);
				}).catch((error) => {
					if (cancelled) return;
					setLoadError(error instanceof Error ? error.message : String(error));
					setLoading(false);
				});
				return () => {
					cancelled = true;
				};
			}, [api]);
			const save = async () => {
				setSaving(true);
				setSaved(false);
				setSaveError(void 0);
				try {
					const config = await api.putConfig({
						baseUrl: form.baseUrl,
						token: form.token,
						memoryEnabled: form.memoryEnabled,
						memoryNoteId: form.memoryNoteId,
						timeoutMs: Number.parseInt(form.timeoutMs, 10),
						autoInject: form.autoInject,
						deleteConfirm: form.deleteConfirm
					});
					setForm((prev) => ({
						...prev,
						token: "",
						tokenSet: config.tokenSet
					}));
					setSaved(true);
				} catch (error) {
					setSaveError(error instanceof Error ? error.message : String(error));
				} finally {
					setSaving(false);
				}
			};
			const runTest = async () => {
				setBusy(true);
				setTestResult("idle");
				setTestMessage(void 0);
				try {
					const outcome = await api.test(form.baseUrl, form.token);
					if (outcome.ok) {
						setTestResult("ok");
						setTestMessage((outcome.appInfo?.appVersion ?? "") + " · " + (outcome.latencyMs ?? 0) + "ms");
					} else {
						setTestResult("fail");
						setTestMessage(outcome.error ?? "unknown");
					}
				} catch (error) {
					setTestResult("fail");
					setTestMessage(error instanceof Error ? error.message : String(error));
				} finally {
					setBusy(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					flexDirection: "column"
				},
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: descriptionStyle,
						children: t("settings.description")
					}),
					loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						style: hintStyle,
						children: t("panel.loading")
					}) : null,
					loadError !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						style: errorStyle,
						children: [t("panel.error"), loadError]
					}) : null,
					!loading && loadError === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						style: {
							display: "flex",
							flexDirection: "column"
						},
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextField, {
								id: "tri-base-url",
								label: t("settings.baseUrl"),
								hint: t("settings.baseUrlHint"),
								value: form.baseUrl,
								disabled: saving,
								onEdit: (v) => {
									setForm((p) => ({
										...p,
										baseUrl: v
									}));
									setSaved(false);
								}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextField, {
								id: "tri-token",
								label: t("settings.token"),
								hint: t("settings.tokenHint"),
								value: form.token,
								disabled: saving,
								password: true,
								placeholder: form.tokenSet ? "已配置（留空保持不变）" : "粘贴 ETAPI token",
								onEdit: (v) => {
									setForm((p) => ({
										...p,
										token: v
									}));
									setSaved(false);
								}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextField, {
								id: "tri-timeout",
								label: t("settings.timeoutMs"),
								hint: t("settings.timeoutMsHint"),
								value: form.timeoutMs,
								disabled: saving,
								onEdit: (v) => {
									setForm((p) => ({
										...p,
										timeoutMs: v
									}));
									setSaved(false);
								}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toggle, {
								id: "tri-memory-enabled",
								label: t("settings.memoryEnabled"),
								hint: t("settings.memoryEnabledHint"),
								checked: form.memoryEnabled,
								disabled: saving,
								onEdit: (v) => {
									setForm((p) => ({
										...p,
										memoryEnabled: v
									}));
									setSaved(false);
								}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(TextField, {
								id: "tri-memory",
								label: t("settings.memoryNoteId"),
								hint: t("settings.memoryNoteIdHint"),
								value: form.memoryNoteId,
								disabled: saving || !form.memoryEnabled,
								onEdit: (v) => {
									setForm((p) => ({
										...p,
										memoryNoteId: v
									}));
									setSaved(false);
								}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toggle, {
								id: "tri-auto-inject",
								label: t("settings.autoInject"),
								hint: t("settings.autoInjectHint"),
								checked: form.autoInject,
								disabled: saving || !form.memoryEnabled,
								onEdit: (v) => {
									setForm((p) => ({
										...p,
										autoInject: v
									}));
									setSaved(false);
								}
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toggle, {
								id: "tri-delete-confirm",
								label: t("settings.deleteConfirm"),
								hint: t("settings.deleteConfirmHint"),
								checked: form.deleteConfirm,
								disabled: saving,
								onEdit: (v) => {
									setForm((p) => ({
										...p,
										deleteConfirm: v
									}));
									setSaved(false);
								}
							}),
							saved ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								style: successStyle,
								children: t("settings.saved")
							}) : null,
							saveError !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								style: errorStyle,
								children: [t("settings.saveFailed"), saveError]
							}) : null,
							testResult === "ok" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								style: successStyle,
								children: [
									t("settings.testOk"),
									" ",
									testMessage
								]
							}) : null,
							testResult === "fail" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								style: errorStyle,
								children: [t("settings.testFail"), testMessage]
							}) : null,
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "flex",
									gap: 10,
									padding: "14px 0 4px"
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: buttonStyle,
									disabled: busy || saving || form.baseUrl.trim() === "",
									onClick: () => {
										runTest();
									},
									children: busy ? t("settings.testing") : t("settings.test")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									style: {
										...buttonStyle,
										borderColor: "transparent"
									},
									disabled: saving,
									onClick: () => {
										save();
									},
									children: saving ? t("settings.saving") : t("settings.save")
								})]
							})
						]
					}) : null
				]
			});
		}
		//#endregion
		//#region src/client/index.ts
		/** Locale namespace this plugin owns. */
		const NS = "dsh-trilium";
		/** Bundle package name; plugins.bundle.config is keyed by this. */
		const PACKAGE_NAME = "dsh-trilium";
		/** Required services (the slot and locale services must be up first). */
		const inject = ["slots", "locale"];
		/**
		* Mount the Trilium surfaces.
		* @param ctx - client root context (slots + locale services).
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en: zh
			}), "dsh-trilium: dictionaries");
			const api = new TriliumApi();
			ctx.effect(() => ctx.slots.inject("plugins.bundle.config", () => ctx.slots.register({
				name: "plugins.bundle.config",
				key: PACKAGE_NAME,
				locale: NS,
				inject: () => ({ api })
			}, TriliumSettingsCard)), "dsh-trilium: plugin config");
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map