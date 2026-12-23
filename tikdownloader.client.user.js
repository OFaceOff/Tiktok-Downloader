// ==UserScript==
// @name         Tik Downloader (Client)
// @namespace    http://tampermonkey.net/
// @version      5.0.5
// @description  Client Loader for Tik Downloader. Handles OTA updates and injection.
// @author       Face Off and FStudio
// @license      MIT
// @match        https://*.tiktok.com/*
// @match        https://ofaceoff.github.io/Tiktok-Downloader/*
// @icon         https://www.tiktok.com/favicon.ico
// @updateURL    https://raw.githubusercontent.com/OFaceOff/Tiktok-Downloader/main/tikdownloader.client.user.js
// @downloadURL  https://raw.githubusercontent.com/OFaceOff/Tiktok-Downloader/main/tikdownloader.client.user.js
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_download
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @connect      raw.githubusercontent.com
// @connect      www.tikwm.com
// @connect      *
// @noframes
// ==/UserScript==

(function () {
    'use strict';

    const CONFIG = {
        REPO_URL: 'https://raw.githubusercontent.com/OFaceOff/Tiktok-Downloader/main/tikdownloader.user.js',
        CLIENT_REPO_URL: 'https://raw.githubusercontent.com/OFaceOff/Tiktok-Downloader/main/tikdownloader.client.user.js',
        CACHE_VER_KEY: 'tikDownloader_version',
        CACHE_CODE_KEY: 'tikDownloader_code',
        CLIENT_UPDATE_NOTIFIED_VER_KEY: 'tikDownloader_clientUpdateNotifiedVer',
        CLIENT_UPDATE_NOTIFIED_AT_KEY: 'tikDownloader_clientUpdateNotifiedAt',
        CLIENT_UPDATE_COOLDOWN_MS: 6 * 60 * 60 * 1000
    };

    const LANG_KEY = 'tikDownloader_lang';
    const DOCK_POS_KEY = 'tikDownloader_dockPos';
    const THEME_KEY = 'tikDownloader_theme';
    const langPref = GM_getValue(LANG_KEY, 'auto');
    const themePref = GM_getValue(THEME_KEY, 'dark');
    const isPt = langPref === 'pt'
        ? true
        : langPref === 'en'
            ? false
            : (navigator.language || navigator.userLanguage).toLowerCase().startsWith('pt');

    const cycleLang = () => {
        const next = langPref === 'auto' ? 'pt' : langPref === 'pt' ? 'en' : 'auto';
        GM_setValue(LANG_KEY, next);
        location.reload();
    };

    const resetDockPosition = () => {
        GM_setValue(DOCK_POS_KEY, '');
        location.reload();
    };

    const cycleTheme = () => {
        GM_setValue(THEME_KEY, themePref === 'light' ? 'dark' : 'light');
        location.reload();
    };

    if (typeof GM_registerMenuCommand === 'function') {
        const langLabel = langPref === 'pt'
            ? '🌐 Lang: Português'
            : langPref === 'en'
                ? '🌐 Lang: English'
                : '🌐 Lang: Automatic';
        const posLabel = isPt ? '📍 Resetar posição do ícone' : '📍 Reset icon position';
        const themeLabel = themePref === 'light'
            ? (isPt ? '☀️ Tema: Claro' : '☀️ Theme: Light')
            : (isPt ? '🌙 Tema: Escuro' : '🌙 Theme: Dark');
        GM_registerMenuCommand(langLabel, cycleLang);
        GM_registerMenuCommand(posLabel, resetDockPosition);
        GM_registerMenuCommand(themeLabel, cycleTheme);
    }

    const i18n = {
        updated: (ver) => isPt
            ? `Tik Downloader atualizado para a v${ver}`
            : `Tik Downloader updated to v${ver}`,
        clientUpdateAvailable: (ver) => isPt
            ? `Nova versão do Client disponível (v${ver})`
            : `New Client version available (v${ver})`,
        updateNow: isPt ? 'Atualizar agora' : 'Update now'
    };

    const createToast = (message, options = {}) => {
        const toast = document.createElement('div');

        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: rgba(22, 24, 35, 0.95);
            backdrop-filter: blur(5px);
            color: #00c851;
            border-left: 4px solid #00c851;
            padding: 12px 16px 12px 20px;
            border-radius: 8px;
            font: 600 14px system-ui, -apple-system, sans-serif;
            box-shadow: 0 8px 24px rgba(0,0,0,0.5);
            z-index: 9999999;
            opacity: 0;
            transform: translateY(-20px);
            transition: opacity 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275), transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            display: flex;
            align-items: center;
            gap: 16px;
        `;

        const msg = document.createElement('span');
        msg.textContent = message;
        toast.appendChild(msg);

        const removeToast = () => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-20px)';
            setTimeout(() => toast.remove(), 400);
        };

        let actionBtn = null;
        if (options.actionLabel) {
            actionBtn = document.createElement('div');
            actionBtn.textContent = options.actionLabel;
            actionBtn.style.cssText = `
                cursor: pointer;
                padding: 4px 10px;
                border-radius: 999px;
                background: rgba(0, 200, 81, 0.15);
                border: 1px solid rgba(0, 200, 81, 0.4);
                white-space: nowrap;
                transition: background 0.2s ease;
            `;
            actionBtn.onmouseover = () => actionBtn.style.background = 'rgba(0, 200, 81, 0.3)';
            actionBtn.onmouseout = () => actionBtn.style.background = 'rgba(0, 200, 81, 0.15)';
            actionBtn.onclick = () => {
                if (options.onAction) options.onAction();
                removeToast();
            };
            toast.appendChild(actionBtn);
        }

        const closeBtn = document.createElement('div');
        closeBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
        closeBtn.style.cssText = `
            cursor: pointer;
            opacity: 0.6;
            transition: opacity 0.2s ease;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        closeBtn.onmouseover = () => closeBtn.style.opacity = '1';
        closeBtn.onmouseout = () => closeBtn.style.opacity = '0.6';

        toast.appendChild(closeBtn);
        document.body.appendChild(toast);

        requestAnimationFrame(() => {
            toast.style.opacity = '1';
            toast.style.transform = 'translateY(0)';
        });

        const timer = setTimeout(removeToast, 30000);

        closeBtn.onclick = () => {
            clearTimeout(timer);
            removeToast();
        };
    };

    const showToast = (version) => createToast(i18n.updated(version));

    const isNewerVersion = (remote, local) => {
        const r = String(remote).split('.').map(Number);
        const l = String(local).split('.').map(Number);
        for (let i = 0; i < Math.max(r.length, l.length); i++) {
            const rv = r[i] || 0;
            const lv = l[i] || 0;
            if (rv !== lv) return rv > lv;
        }
        return false;
    };

    const checkClientUpdate = () => {
        if (typeof GM_info === 'undefined' || !GM_info.script) return;
        const localVer = GM_info.script.version;

        GM_xmlhttpRequest({
            method: 'GET',
            url: `${CONFIG.CLIENT_REPO_URL}?t=${Date.now()}`,
            timeout: 15000,
            onload: (res) => {
                if (res.status !== 200) return;

                const versionMatch = res.responseText.match(/@version\s+([0-9.]+)/);
                if (!versionMatch) return;
                const remoteVer = versionMatch[1];

                if (!isNewerVersion(remoteVer, localVer)) return;

                const lastNotifiedVer = GM_getValue(CONFIG.CLIENT_UPDATE_NOTIFIED_VER_KEY, '');
                const lastNotifiedAt = GM_getValue(CONFIG.CLIENT_UPDATE_NOTIFIED_AT_KEY, 0);
                const recentlyNotified = lastNotifiedVer === remoteVer && (Date.now() - lastNotifiedAt) < CONFIG.CLIENT_UPDATE_COOLDOWN_MS;
                if (recentlyNotified) return;

                GM_setValue(CONFIG.CLIENT_UPDATE_NOTIFIED_VER_KEY, remoteVer);
                GM_setValue(CONFIG.CLIENT_UPDATE_NOTIFIED_AT_KEY, Date.now());

                createToast(i18n.clientUpdateAvailable(remoteVer), {
                    actionLabel: i18n.updateNow,
                    onAction: () => window.open(CONFIG.CLIENT_REPO_URL, '_blank')
                });
            },
            onerror: () => {},
            ontimeout: () => {}
        });
    };

    const isValidCore = (code) => typeof code === 'string' && code.includes('==UserScript==') && /@version\s+[0-9.]+/.test(code);

    const executeScript = (code) => {
        try {
            eval(code);
        } catch (err) {
            console.error('[TikDownloader] Core execution failed:', err);
        }
    };

    const init = () => {
        const localVer = GM_getValue(CONFIG.CACHE_VER_KEY, '0.0.0');
        const localCode = GM_getValue(CONFIG.CACHE_CODE_KEY, '');

        if (localCode) executeScript(localCode);

        GM_xmlhttpRequest({
            method: 'GET',
            url: `${CONFIG.REPO_URL}?t=${Date.now()}`,
            timeout: 15000,
            onload: (res) => {
                if (res.status !== 200) {
                    console.warn('[TikDownloader] Unexpected status checking for updates:', res.status);
                    return;
                }

                const code = res.responseText;
                if (!isValidCore(code)) return;

                const versionMatch = code.match(/@version\s+([0-9.]+)/);
                const remoteVer = versionMatch[1];

                if (remoteVer !== localVer) {
                    GM_setValue(CONFIG.CACHE_VER_KEY, remoteVer);
                    GM_setValue(CONFIG.CACHE_CODE_KEY, code);
                    executeScript(code);
                    showToast(remoteVer);
                }
            },
            onerror: (err) => console.error('[TikDownloader] Update check failed:', err),
            ontimeout: () => console.error('[TikDownloader] Update check timed out.')
        });

        checkClientUpdate();
    };

    init();
})();
