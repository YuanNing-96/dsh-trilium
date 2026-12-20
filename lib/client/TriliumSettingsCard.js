import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
import { useEffect, useState } from 'react';
const EMPTY = {
    baseUrl: '',
    token: '',
    memoryEnabled: true,
    memoryNoteId: '',
    timeoutMs: '15000',
    autoInject: true,
    deleteConfirm: true,
    tokenSet: false,
};
const fieldStyle = { display: 'flex', flexDirection: 'column', gap: 6, padding: '12px 0', borderTop: '1px solid var(--dsw-alias-border-l2)' };
const labelStyle = { fontSize: 13, fontWeight: 500, color: 'var(--dsw-alias-label-primary)' };
const inputStyle = {
    border: '1px solid var(--dsw-alias-border-l2)',
    background: 'var(--dsw-alias-bg-layer-2)',
    height: 34,
    borderRadius: 8,
    padding: '0 12px',
    fontSize: 13,
    color: 'var(--dsw-alias-label-primary)',
};
const hintStyle = { color: 'var(--dsw-alias-label-secondary)', margin: 0, fontSize: 12, lineHeight: 1.5 };
const descriptionStyle = { color: 'var(--dsw-alias-label-secondary)', margin: '0 0 4px', fontSize: 13, lineHeight: 1.5 };
const successStyle = { color: 'var(--dsw-alias-state-success-primary)', fontSize: 12, margin: '8px 0 0' };
const errorStyle = { color: 'var(--dsw-alias-state-error-primary)', fontSize: 12, margin: '8px 0 0' };
const buttonStyle = {
    border: '1px solid var(--dsw-alias-border-l2)',
    background: 'var(--dsw-alias-bg-layer-2)',
    color: 'var(--dsw-alias-label-primary)',
    borderRadius: 8,
    padding: '6px 16px',
    fontSize: 13,
    cursor: 'pointer',
};
function TextField(props) {
    return (_jsxs("div", { style: fieldStyle, children: [_jsx("label", { style: labelStyle, htmlFor: props.id, children: props.label }), _jsx("input", { id: props.id, style: inputStyle, type: props.password === true ? 'password' : 'text', autoComplete: "off", placeholder: props.placeholder, value: props.value, disabled: props.disabled, onChange: (event) => { props.onEdit(event.target.value); } }), _jsx("p", { style: hintStyle, children: props.hint })] }));
}
function Toggle(props) {
    return (_jsxs("div", { style: fieldStyle, children: [_jsxs("label", { style: { ...labelStyle, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }, htmlFor: props.id, children: [_jsx("input", { id: props.id, type: "checkbox", checked: props.checked, disabled: props.disabled, onChange: (event) => { props.onEdit(event.target.checked); } }), _jsx("span", { children: props.label })] }), _jsx("p", { style: hintStyle, children: props.hint })] }));
}
/**
 * Render the configuration form.
 * @param props - locale copy and the API client.
 * @returns the form.
 */
export function TriliumSettingsCard(props) {
    const { t, api } = props;
    const [form, setForm] = useState(EMPTY);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState();
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [saveError, setSaveError] = useState();
    const [busy, setBusy] = useState(false);
    const [testResult, setTestResult] = useState('idle');
    const [testMessage, setTestMessage] = useState();
    // Load the stored config once when the card mounts.
    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        api.getConfig().then(config => {
            if (cancelled)
                return;
            setForm({
                baseUrl: config.baseUrl,
                token: '',
                memoryEnabled: config.memoryEnabled,
                memoryNoteId: config.memoryNoteId,
                timeoutMs: String(config.timeoutMs),
                autoInject: config.autoInject,
                deleteConfirm: config.deleteConfirm,
                tokenSet: config.tokenSet,
            });
            setLoading(false);
        }).catch((error) => {
            if (cancelled)
                return;
            setLoadError(error instanceof Error ? error.message : String(error));
            setLoading(false);
        });
        return () => { cancelled = true; };
    }, [api]);
    const save = async () => {
        setSaving(true);
        setSaved(false);
        setSaveError(undefined);
        try {
            const config = await api.putConfig({
                baseUrl: form.baseUrl,
                token: form.token,
                memoryEnabled: form.memoryEnabled,
                memoryNoteId: form.memoryNoteId,
                timeoutMs: Number.parseInt(form.timeoutMs, 10),
                autoInject: form.autoInject,
                deleteConfirm: form.deleteConfirm,
            });
            setForm(prev => ({ ...prev, token: '', tokenSet: config.tokenSet }));
            setSaved(true);
        }
        catch (error) {
            setSaveError(error instanceof Error ? error.message : String(error));
        }
        finally {
            setSaving(false);
        }
    };
    const runTest = async () => {
        setBusy(true);
        setTestResult('idle');
        setTestMessage(undefined);
        try {
            const outcome = await api.test(form.baseUrl, form.token);
            if (outcome.ok) {
                setTestResult('ok');
                setTestMessage((outcome.appInfo?.appVersion ?? '') + ' · ' + (outcome.latencyMs ?? 0) + 'ms');
            }
            else {
                setTestResult('fail');
                setTestMessage(outcome.error ?? 'unknown');
            }
        }
        catch (error) {
            setTestResult('fail');
            setTestMessage(error instanceof Error ? error.message : String(error));
        }
        finally {
            setBusy(false);
        }
    };
    return (_jsxs("div", { style: { display: 'flex', flexDirection: 'column' }, children: [_jsx("p", { style: descriptionStyle, children: t('settings.description') }), loading ? _jsx("p", { style: hintStyle, children: t('panel.loading') }) : null, loadError !== undefined ? _jsxs("p", { style: errorStyle, children: [t('panel.error'), loadError] }) : null, !loading && loadError === undefined
                ? (_jsxs("div", { style: { display: 'flex', flexDirection: 'column' }, children: [_jsx(TextField, { id: "tri-base-url", label: t('settings.baseUrl'), hint: t('settings.baseUrlHint'), value: form.baseUrl, disabled: saving, onEdit: (v) => { setForm(p => ({ ...p, baseUrl: v })); setSaved(false); } }), _jsx(TextField, { id: "tri-token", label: t('settings.token'), hint: t('settings.tokenHint'), value: form.token, disabled: saving, password: true, placeholder: form.tokenSet ? '已配置（留空保持不变）' : '粘贴 ETAPI token', onEdit: (v) => { setForm(p => ({ ...p, token: v })); setSaved(false); } }), _jsx(TextField, { id: "tri-timeout", label: t('settings.timeoutMs'), hint: t('settings.timeoutMsHint'), value: form.timeoutMs, disabled: saving, onEdit: (v) => { setForm(p => ({ ...p, timeoutMs: v })); setSaved(false); } }), _jsx(Toggle, { id: "tri-memory-enabled", label: t('settings.memoryEnabled'), hint: t('settings.memoryEnabledHint'), checked: form.memoryEnabled, disabled: saving, onEdit: (v) => { setForm(p => ({ ...p, memoryEnabled: v })); setSaved(false); } }), _jsx(TextField, { id: "tri-memory", label: t('settings.memoryNoteId'), hint: t('settings.memoryNoteIdHint'), value: form.memoryNoteId, disabled: saving || !form.memoryEnabled, onEdit: (v) => { setForm(p => ({ ...p, memoryNoteId: v })); setSaved(false); } }), _jsx(Toggle, { id: "tri-auto-inject", label: t('settings.autoInject'), hint: t('settings.autoInjectHint'), checked: form.autoInject, disabled: saving || !form.memoryEnabled, onEdit: (v) => { setForm(p => ({ ...p, autoInject: v })); setSaved(false); } }), _jsx(Toggle, { id: "tri-delete-confirm", label: t('settings.deleteConfirm'), hint: t('settings.deleteConfirmHint'), checked: form.deleteConfirm, disabled: saving, onEdit: (v) => { setForm(p => ({ ...p, deleteConfirm: v })); setSaved(false); } }), saved ? _jsx("p", { style: successStyle, children: t('settings.saved') }) : null, saveError !== undefined ? _jsxs("p", { style: errorStyle, children: [t('settings.saveFailed'), saveError] }) : null, testResult === 'ok' ? _jsxs("p", { style: successStyle, children: [t('settings.testOk'), " ", testMessage] }) : null, testResult === 'fail' ? _jsxs("p", { style: errorStyle, children: [t('settings.testFail'), testMessage] }) : null, _jsxs("div", { style: { display: 'flex', gap: 10, padding: '14px 0 4px' }, children: [_jsx("button", { type: "button", style: buttonStyle, disabled: busy || saving || form.baseUrl.trim() === '', onClick: () => { void runTest(); }, children: busy ? t('settings.testing') : t('settings.test') }), _jsx("button", { type: "button", style: { ...buttonStyle, borderColor: 'transparent' }, disabled: saving, onClick: () => { void save(); }, children: saving ? t('settings.saving') : t('settings.save') })] })] }))
                : null] }));
}
