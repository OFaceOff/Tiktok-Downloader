// ==UserScript==
// @name         Tik Downloader
// @namespace    http://tampermonkey.net/
// @version      5.0.3
// @description  Download TikTok videos and photo posts without watermark. Real-time progress, photo picker, optional thumbnail download, movable icon, manual language override and an already-downloaded indicator that stays accurate even if you switch videos mid-download.
// @author       Face Off and FStudio
// @license      MIT
// @match        https://*.tiktok.com/*
// @match        https://ofaceoff.github.io/Tiktok-Downloader/*
// @icon         https://www.tiktok.com/favicon.ico
// @grant        GM_xmlhttpRequest
// @grant        GM_download
// @grant        GM_setValue
// @grant        GM_getValue
// @connect      www.tikwm.com
// @connect      *
// @noframes
// ==/UserScript==

(function () {
    'use strict';

    ['tikdl-dock', 'tikdl-progress', 'tikdl-modal-overlay'].forEach((id) => {
        const old = document.getElementById(id);
        if (old) old.remove();
    });
    if (Array.isArray(window.__tikDownloaderCleanup)) {
        window.__tikDownloaderCleanup.forEach((fn) => { try { fn(); } catch (e) {} });
    }
    window.__tikDownloaderCleanup = [];

    const gmGet = typeof GM_getValue === 'function' ? GM_getValue : () => undefined;
    const gmSet = typeof GM_setValue === 'function' ? GM_setValue : () => {};

    const LANG_KEY = 'tikDownloader_lang';
    const DOCK_POS_KEY = 'tikDownloader_dockPos';
    const THEME_KEY = 'tikDownloader_theme';
    const langPref = gmGet(LANG_KEY, 'auto');
    const isPt = langPref === 'pt'
        ? true
        : langPref === 'en'
            ? false
            : (navigator.language || navigator.userLanguage).toLowerCase().startsWith('pt');

    const isLightTheme = gmGet(THEME_KEY, 'dark') === 'light';
    const theme = isLightTheme ? {
        overlayBg: 'rgba(241,243,247,0.85)',
        cardBg: '#ffffff',
        cardBorder: 'rgba(0,0,0,0.08)',
        divider: 'rgba(0,0,0,0.08)',
        shadow: '0 20px 60px rgba(20,21,26,0.18)',
        text: '#14151a',
        textMuted: '#6b7280',
        chipBg: 'rgba(0,0,0,0.06)',
        cellBorderOff: 'rgba(0,0,0,0.12)',
        placeholderBg: '#e9eaf0',
        placeholderStroke: '#9aa1ad',
        badgeBg: 'rgba(255,255,255,0.85)',
        badgeText: '#14151a',
        panelBg: 'rgba(255,255,255,0.95)',
        panelText: '#14151a',
        trackBg: 'rgba(0,0,0,0.1)'
    } : {
        overlayBg: 'rgba(9,11,20,0.85)',
        cardBg: '#12141d',
        cardBorder: 'rgba(255,255,255,0.08)',
        divider: 'rgba(255,255,255,0.06)',
        shadow: '0 20px 60px rgba(0,0,0,0.6)',
        text: '#ffffff',
        textMuted: '#9ca3af',
        chipBg: 'rgba(255,255,255,0.08)',
        cellBorderOff: 'rgba(255,255,255,0.15)',
        placeholderBg: '#1e2230',
        placeholderStroke: '#4b5566',
        badgeBg: 'rgba(0,0,0,0.6)',
        badgeText: '#ffffff',
        panelBg: 'rgba(22,24,35,0.9)',
        panelText: '#ffffff',
        trackBg: 'rgba(255,255,255,0.2)'
    };

    const i18n = {
        tooltip: isPt ? "Baixar sem marca d'água. Segure e arraste para mover o ícone." : "Download without watermark. Hold and drag to move the icon.",
        tooltipDone: isPt ? "Já baixado. Clique para baixar de novo. Segure e arraste para mover o ícone." : "Already downloaded. Click to download again. Hold and drag to move the icon.",
        thumbToggleOn: isPt ? "Também baixar a miniatura do vídeo (ativado)" : "Also download video thumbnail (on)",
        thumbToggleOff: isPt ? "Também baixar a miniatura do vídeo" : "Also download video thumbnail",
        processing: isPt ? "Processando..." : "Processing...",
        extracting: isPt ? "Extraindo link..." : "Extracting link...",
        starting: isPt ? "Iniciando download..." : "Starting download...",
        downloading: isPt ? "Baixando..." : "Downloading...",
        downloadingThumb: isPt ? "Baixando miniatura..." : "Downloading thumbnail...",
        success: isPt ? "Concluído!" : "Success!",
        errVideo: isPt ? "Abra um vídeo ou foto específico!" : "Open a specific video or photo post!",
        errBlocked: isPt ? "Download bloqueado!" : "Download blocked!",
        errNotFound: isPt ? "Link não encontrado." : "Link not found.",
        errRead: isPt ? "Erro de leitura." : "API read error.",
        errOffline: isPt ? "Servidor offline." : "Server offline.",
        errTimeout: isPt ? "Tempo esgotado." : "Request timed out.",
        errPrefix: isPt ? "Erro: " : "Error: ",
        errFail: isPt ? "Falha ao processar" : "Processing failed",
        modalTitle: isPt ? "Selecionar fotos" : "Select photos",
        modalSelectAll: isPt ? "Selecionar todas" : "Select all",
        modalDeselectAll: isPt ? "Desmarcar todas" : "Deselect all",
        modalDownloadBtn: (n) => isPt ? `Baixar (${n})` : `Download (${n})`,
        modalProgress: (i, total) => isPt ? `Baixando ${i} de ${total}...` : `Downloading ${i} of ${total}...`,
        modalDonePartial: (ok, total) => isPt ? `${ok} de ${total} fotos salvas.` : `${ok} of ${total} photos saved.`,
        modalDoneAll: isPt ? "Fotos salvas!" : "Photos saved!",
        modalClose: isPt ? "Fechar" : "Close"
    };

const svgConfig = 'width="24" height="24" viewBox="0 0 512 512" fill="white"';
    const icons = {
        tiktok: `<svg ${svgConfig} viewBox="0 0 448 512"><path d="M448 209.91a210.06 210.06 0 0 1-122.77-39.25V349.38A162.55 162.55 0 1 1 185 188.31V278.2a74.62 74.62 0 1 0 52.23 71.18V0l88 0a121.18 121.18 0 0 0 1.86 22.17h0A122.18 122.18 0 0 0 381 102.39a121.43 121.43 0 0 0 67 20.14Z"/></svg>`,
        loading: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite"/></path></svg>`,
        success: `<svg ${svgConfig} viewBox="0 0 448 512"><path d="M438.6 105.4c12.5 12.5 12.5 32.8 0 45.3l-256 256c-12.5 12.5-32.8 12.5-45.3 0l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0L160 338.7 393.4 105.4c12.5-12.5 32.8-12.5 45.3 0z"/></svg>`,
        error: `<svg ${svgConfig} viewBox="0 0 512 512"><path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512zm0-384c13.3 0 24 10.7 24 24V264c0 13.3-10.7 24-24 24s-24-10.7-24-24V152c0-13.3 10.7-24 24-24zM224 352a32 32 0 1 1 64 0 32 32 0 1 1 -64 0z"/></svg>`,
        image: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4.35-4.35a2 2 0 0 0-2.83 0L5 19"/></svg>`,
        close: (color) => `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
        checkSmall: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
        imagePlaceholder: (bg, stroke) => `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:${bg};"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4.35-4.35a2 2 0 0 0-2.83 0L5 19"/></svg></div>`
    };

    let downloadThumbToo = !!gmGet('tikDownloader_downloadThumb', false);

    const dock = document.createElement('div');
    dock.id = 'tikdl-dock';
    dock.style.cssText = `position:fixed;bottom:20px;left:52.5px;z-index:999999;display:flex;align-items:center;gap:10px;`;

    const thumbToggle = document.createElement('button');
    thumbToggle.innerHTML = icons.image;
    thumbToggle.title = downloadThumbToo ? i18n.thumbToggleOn : i18n.thumbToggleOff;
    thumbToggle.setAttribute('aria-label', thumbToggle.title);
    thumbToggle.style.cssText = `
        width: 40px;
        height: 40px;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 6px rgba(0,0,0,0.4);
        opacity: 0;
        transform: scale(0.6);
        pointer-events: none;
        transition: opacity 0.25s ease, transform 0.25s ease, background-color 0.2s ease;
        background-color: ${downloadThumbToo ? '#fe2c55' : 'rgba(255,255,255,0.1)'};
        border: 1px solid rgba(255,255,255,0.15);
    `;

    const btn = document.createElement('button');
    btn.innerHTML = icons.tiktok;
    btn.title = i18n.tooltip;
    btn.setAttribute('aria-label', i18n.tooltip);
    btn.style.cssText = `
        position: relative;
        z-index: 999999;
        width: 55px;
        height: 55px;
        background-color: #fe2c55;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        box-shadow: 0 4px 8px rgba(0,0,0,0.5);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.2s ease;
        display: flex;
        align-items: center;
        justify-content: center;
    `;

    const thumbDot = document.createElement('div');
    thumbDot.style.cssText = `
        position: absolute;
        top: -2px;
        right: -2px;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: #00c851;
        border: 2px solid #090b14;
        display: ${downloadThumbToo ? 'block' : 'none'};
    `;
    btn.appendChild(thumbDot);

    const doneBadge = document.createElement('div');
    doneBadge.innerHTML = icons.checkSmall;
    doneBadge.style.cssText = `
        position: absolute;
        bottom: -2px;
        left: -2px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #00c851;
        border: 2px solid #090b14;
        display: flex;
        align-items: center;
        justify-content: center;
    `;

    const COLOR_IDLE = '#fe2c55';
    const COLOR_IDLE_HOVER = '#e0274c';
    const COLOR_DONE = '#4a4e57';
    const COLOR_DONE_HOVER = '#5a5f66';

    let doneUrl = null;
    const isDoneHere = () => !!doneUrl && window.location.href === doneUrl;

    btn.onmouseover = () => { if (!btn.disabled) { btn.style.backgroundColor = isDoneHere() ? COLOR_DONE_HOVER : COLOR_IDLE_HOVER; btn.style.transform = 'scale(1.05)'; } };
    btn.onmouseout = () => { if (!btn.disabled) { btn.style.backgroundColor = isDoneHere() ? COLOR_DONE : COLOR_IDLE; btn.style.transform = 'scale(1)'; } };
    btn.onmousedown = () => { if (!btn.disabled) btn.style.transform = 'scale(0.95)'; };
    btn.onmouseup = () => { if (!btn.disabled) btn.style.transform = 'scale(1.05)'; };

    let dockHideTimer = null;
    const revealToggle = () => {
        clearTimeout(dockHideTimer);
        thumbToggle.style.opacity = '1';
        thumbToggle.style.transform = 'scale(1)';
        thumbToggle.style.pointerEvents = 'auto';
    };
    const hideToggle = () => {
        dockHideTimer = setTimeout(() => {
            thumbToggle.style.opacity = '0';
            thumbToggle.style.transform = 'scale(0.6)';
            thumbToggle.style.pointerEvents = 'none';
        }, 250);
    };
    dock.addEventListener('mouseenter', revealToggle);
    dock.addEventListener('mouseleave', hideToggle);

    thumbToggle.addEventListener('click', () => {
        downloadThumbToo = !downloadThumbToo;
        gmSet('tikDownloader_downloadThumb', downloadThumbToo);
        thumbToggle.title = downloadThumbToo ? i18n.thumbToggleOn : i18n.thumbToggleOff;
        thumbToggle.setAttribute('aria-label', thumbToggle.title);
        thumbToggle.style.backgroundColor = downloadThumbToo ? '#fe2c55' : 'rgba(255,255,255,0.1)';
        thumbDot.style.display = downloadThumbToo ? 'block' : 'none';
    });

    const progressPanel = document.createElement('div');
    progressPanel.id = 'tikdl-progress';
    progressPanel.style.cssText = `
        position: fixed;
        bottom: 85px;
        left: 20px;
        z-index: 999999;
        width: 220px;
        box-sizing: border-box;
        background-color: ${theme.panelBg};
        backdrop-filter: blur(5px);
        border-radius: 8px;
        padding: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.4);
        opacity: 0;
        visibility: hidden;
        transition: opacity 0.3s ease, visibility 0.3s ease;
    `;

    const progressText = document.createElement('div');
    progressText.innerText = i18n.processing;
    progressText.style.cssText = `
        color: ${theme.panelText};
        font-size: 13px;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        font-weight: 600;
        margin-bottom: 8px;
        text-align: center;
    `;

    const trackBar = document.createElement('div');
    trackBar.style.cssText = `
        width: 100%;
        height: 6px;
        background-color: ${theme.trackBg};
        border-radius: 3px;
        overflow: hidden;
    `;

    const fillBar = document.createElement('div');
    fillBar.style.cssText = `
        width: 100%;
        height: 100%;
        background-color: #fe2c55;
        border-radius: 3px;
        transform: scaleX(0);
        transform-origin: left;
        transition: transform 0.2s ease, background-color 0.3s ease;
    `;

    trackBar.appendChild(fillBar);
    progressPanel.appendChild(progressText);
    progressPanel.appendChild(trackBar);
    dock.appendChild(thumbToggle);
    dock.appendChild(btn);
    document.body.appendChild(dock);
    document.body.appendChild(progressPanel);

    let customPositioned = false;
    let dockWidth = 95, dockHeight = 55;
    const clampDockPosition = (left, top) => {
        const maxLeft = Math.max(4, window.innerWidth - dockWidth - 4);
        const maxTop = Math.max(4, window.innerHeight - dockHeight - 4);
        return {
            left: Math.min(Math.max(4, left), maxLeft),
            top: Math.min(Math.max(4, top), maxTop)
        };
    };

    (function applySavedDockPosition() {
        const saved = gmGet(DOCK_POS_KEY, '');
        if (!saved) return;
        try {
            const pos = JSON.parse(saved);
            if (typeof pos.left === 'number' && typeof pos.top === 'number') {
                dock.style.left = pos.left + 'px';
                dock.style.top = pos.top + 'px';
                dock.style.bottom = 'auto';
                customPositioned = true;
            }
        } catch (e) {}
    })();

    let dragCandidate = false;
    let isDraggingBtn = false;
    let suppressClick = false;
    let pressStartX = 0, pressStartY = 0;
    let dragOffsetX = 0, dragOffsetY = 0;
    const DRAG_THRESHOLD = 6;

    const onDragMove = (e) => {
        if (!dragCandidate && !isDraggingBtn) return;
        if (dragCandidate && !isDraggingBtn) {
            const dx = e.clientX - pressStartX;
            const dy = e.clientY - pressStartY;
            if (Math.sqrt(dx * dx + dy * dy) <= DRAG_THRESHOLD) return;
            isDraggingBtn = true;
            customPositioned = true;
            suppressClick = true;
            btn.style.cursor = 'grabbing';
            const rect = dock.getBoundingClientRect();
            dockWidth = rect.width || 95;
            dockHeight = rect.height || 55;
            dragOffsetX = pressStartX - rect.left;
            dragOffsetY = pressStartY - rect.top;
        }
        const pos = clampDockPosition(e.clientX - dragOffsetX, e.clientY - dragOffsetY);
        dock.style.left = pos.left + 'px';
        dock.style.top = pos.top + 'px';
        dock.style.bottom = 'auto';
        if (progressPanel.style.visibility === 'visible') positionProgressPanel();
    };

    const onDragEnd = () => {
        dragCandidate = false;
        if (!isDraggingBtn) return;
        isDraggingBtn = false;
        btn.style.cursor = 'pointer';
        const rect = dock.getBoundingClientRect();
        gmSet(DOCK_POS_KEY, JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top) }));
    };

    const onWindowResize = () => {
        if (!customPositioned) return;
        const rect = dock.getBoundingClientRect();
        dockWidth = rect.width || 95;
        dockHeight = rect.height || 55;
        const pos = clampDockPosition(rect.left, rect.top);
        dock.style.left = pos.left + 'px';
        dock.style.top = pos.top + 'px';
        dock.style.bottom = 'auto';
        if (progressPanel.style.visibility === 'visible') positionProgressPanel();
    };

    const PANEL_GAP = 10;
    const positionProgressPanel = () => {
        const dockRect = dock.getBoundingClientRect();
        const panelRect = progressPanel.getBoundingClientRect();
        const panelWidth = panelRect.width || 220;
        const panelHeight = panelRect.height || 70;

        let left = dockRect.left + (dockRect.width / 2) - (panelWidth / 2);
        left = Math.min(Math.max(4, left), window.innerWidth - panelWidth - 4);

        let top = dockRect.top - panelHeight - PANEL_GAP;
        if (top < 4) top = dockRect.bottom + PANEL_GAP;
        top = Math.min(Math.max(4, top), window.innerHeight - panelHeight - 4);

        progressPanel.style.left = left + 'px';
        progressPanel.style.top = top + 'px';
        progressPanel.style.bottom = 'auto';
    };

    btn.addEventListener('mousedown', (e) => {
        if (btn.disabled) return;
        dragCandidate = true;
        suppressClick = false;
        pressStartX = e.clientX;
        pressStartY = e.clientY;
    });

    document.addEventListener('mousemove', onDragMove);
    document.addEventListener('mouseup', onDragEnd);
    window.addEventListener('resize', onWindowResize);

    window.__tikDownloaderCleanup.push(() => {
        document.removeEventListener('mousemove', onDragMove);
        document.removeEventListener('mouseup', onDragEnd);
        window.removeEventListener('resize', onWindowResize);
    });

    let hideTimer = null;
    const updateUI = (text, percent, color = '#fe2c55') => {
        clearTimeout(hideTimer);
        if (progressPanel.style.visibility !== 'visible') positionProgressPanel();
        progressPanel.style.opacity = '1';
        progressPanel.style.visibility = 'visible';
        progressText.innerText = text;
        fillBar.style.transform = `scaleX(${percent / 100})`;
        fillBar.style.backgroundColor = color;
    };

    const syncDoneVisual = () => {
        if (btn.disabled) return;
        if (isDoneHere()) {
            btn.style.backgroundColor = COLOR_DONE;
            btn.title = i18n.tooltipDone;
            btn.setAttribute('aria-label', i18n.tooltipDone);
            if (!doneBadge.parentElement) btn.appendChild(doneBadge);
        } else {
            if (doneBadge.parentElement) doneBadge.remove();
            btn.style.backgroundColor = COLOR_IDLE;
            btn.title = i18n.tooltip;
            btn.setAttribute('aria-label', i18n.tooltip);
        }
    };

    const setLoading = (loading) => {
        btn.disabled = loading;
        if (loading) {
            btn.innerHTML = icons.loading;
            btn.style.backgroundColor = '#333';
        } else {
            btn.innerHTML = icons.tiktok;
            btn.appendChild(thumbDot);
            syncDoneVisual();
            btn.style.opacity = '1';
            btn.style.transform = 'scale(1)';
        }
    };

    const markDone = (url) => {
        doneUrl = url;
        syncDoneVisual();
    };
    const clearDone = () => {
        doneUrl = null;
        syncDoneVisual();
    };

    const doneWatcher = setInterval(syncDoneVisual, 1000);
    window.__tikDownloaderCleanup.push(() => clearInterval(doneWatcher));

    const resetButton = () => {
        setLoading(false);
        progressPanel.style.opacity = '0';
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
            progressPanel.style.visibility = 'hidden';
            fillBar.style.transform = 'scaleX(0)';
        }, 300);
    };

    let resetTimer = null;
    const clearScheduledReset = () => {
        if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; }
    };
    const scheduleReset = (delay) => {
        clearScheduledReset();
        resetTimer = setTimeout(() => { resetTimer = null; resetButton(); }, delay);
    };

    const isUserCancelled = (err) => !!err && (err.error === 'USER_CANCELLED' || err.reason === 'USER_CANCELLED');

    const showError = (errorMessage, url) => {
        if (url && window.location.href !== url) { resetButton(); return; }
        clearDone();
        btn.innerHTML = icons.error;
        btn.style.backgroundColor = '#ff4444';
        btn.style.opacity = '1';
        btn.disabled = false;
        updateUI(errorMessage, 100, '#ff4444');
        scheduleReset(4000);
    };

    const showSuccess = (url) => {
        if (url && window.location.href !== url) { resetButton(); return; }
        btn.innerHTML = icons.success;
        btn.style.backgroundColor = '#00c851';
        updateUI(i18n.success, 100, '#00c851');
        scheduleReset(1300);
    };

    const tikwmFetch = (targetUrl) => new Promise((resolve, reject) => {
        GM_xmlhttpRequest({
            method: 'POST',
            url: 'https://www.tikwm.com/api/',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
            },
            data: 'url=' + encodeURIComponent(targetUrl) + '&hd=1',
            timeout: 15000,
            onload: (response) => {
                try { resolve(JSON.parse(response.responseText)); }
                catch (e) { reject({ kind: 'parse' }); }
            },
            onerror: () => reject({ kind: 'network' }),
            ontimeout: () => reject({ kind: 'timeout' })
        });
    });

    const blobDownload = (url, name, onprogress, mimeType) => new Promise((resolve, reject) => {
        const saveBlob = (blob) => {
            const blobUrl = URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = blobUrl;
            anchor.download = name;
            anchor.style.display = 'none';
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
            resolve();
        };

        if (typeof GM_xmlhttpRequest === 'function') {
            GM_xmlhttpRequest({
                method: 'GET',
                url,
                responseType: 'arraybuffer',
                timeout: 120000,
                onprogress: (e) => { if (onprogress) onprogress(e); },
                onload: (response) => {
                    if (response.status < 200 || response.status >= 300) { reject({ kind: 'http', status: response.status }); return; }
                    const bytes = response.response;
                    if (!bytes || !bytes.byteLength) { reject({ kind: 'empty' }); return; }
                    saveBlob(new Blob([bytes], { type: mimeType }));
                },
                onerror: () => reject({ kind: 'network' }),
                ontimeout: () => reject({ kind: 'timeout' }),
                onabort: () => reject({ kind: 'abort' })
            });
            return;
        }

        if (typeof fetch !== 'function') { reject({ kind: 'unsupported' }); return; }
        const controller = new AbortController();
        const guard = setTimeout(() => controller.abort(), 120000);
        fetch(url, { signal: controller.signal })
            .then((response) => {
                if (!response.ok) throw { kind: 'http', status: response.status };
                return response.arrayBuffer();
            })
            .then((bytes) => {
                if (!bytes.byteLength) throw { kind: 'empty' };
                saveBlob(new Blob([bytes], { type: mimeType }));
            })
            .catch(reject)
            .finally(() => clearTimeout(guard));
    });

    const gmDownloadAsync = (url, name, onprogress, mimeType = 'video/mp4') => new Promise((resolve, reject) => {
        if (typeof GM_download !== 'function') {
            blobDownload(url, name, onprogress, mimeType).then(resolve, reject);
            return;
        }

        let settled = false;
        const fallback = () => blobDownload(url, name, onprogress, mimeType).then(resolve, reject);
        const guard = setTimeout(() => {
            if (!settled) { settled = true; fallback(); }
        }, 45000);

        try {
            GM_download({
                url,
                name,
                onprogress: (e) => { if (!settled && onprogress) onprogress(e); },
                onload: () => { if (!settled) { settled = true; clearTimeout(guard); resolve(); } },
                onerror: (err) => {
                    if (settled) return;
                    settled = true;
                    clearTimeout(guard);
                    if (isUserCancelled(err)) { reject(err); return; }
                    fallback();
                }
            });
        } catch (err) {
            if (!settled) { settled = true; clearTimeout(guard); fallback(); }
        }
    });

    const normalizeImages = (rawImages) => rawImages.map((item) => {
        if (typeof item === 'string') return { url: item, preview: item };
        const url = item && (item.url || item.src || item.origin || (item.url_list && item.url_list[0]) || (item.urls && item.urls[0]));
        return { url, preview: url };
    }).filter((item) => !!item.url);

    const closeModal = () => {
        const overlay = document.getElementById('tikdl-modal-overlay');
        if (overlay) overlay.remove();
        document.removeEventListener('keydown', onModalKeydown);
    };

    function onModalKeydown(e) {
        if (e.key === 'Escape') closeModal();
    }

    const openPhotoModal = (images, baseName, pageUrl) => {
        closeModal();

        const selected = new Set(images.map((_, i) => i));
        const cellRefs = [];

        const overlay = document.createElement('div');
        overlay.id = 'tikdl-modal-overlay';
        overlay.style.cssText = `position:fixed;inset:0;background:${theme.overlayBg};backdrop-filter:blur(6px);z-index:9999998;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;`;
        overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
        document.addEventListener('keydown', onModalKeydown);
        window.__tikDownloaderCleanup.push(() => document.removeEventListener('keydown', onModalKeydown));

        const card = document.createElement('div');
        card.style.cssText = `background:${theme.cardBg};border:1px solid ${theme.cardBorder};border-radius:20px;width:100%;max-width:420px;max-height:82vh;display:flex;flex-direction:column;box-shadow:${theme.shadow};overflow:hidden;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;`;

        const header = document.createElement('div');
        header.style.cssText = `display:flex;align-items:center;justify-content:space-between;padding:16px 18px;border-bottom:1px solid ${theme.divider};`;

        const title = document.createElement('div');
        title.textContent = i18n.modalTitle;
        title.style.cssText = `color:${theme.text};font-weight:700;font-size:15px;`;

        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = icons.close(theme.text);
        closeBtn.title = i18n.modalClose;
        closeBtn.setAttribute('aria-label', i18n.modalClose);
        closeBtn.style.cssText = `background:${theme.chipBg};border:none;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;`;
        closeBtn.addEventListener('click', closeModal);

        header.appendChild(title);
        header.appendChild(closeBtn);

        const grid = document.createElement('div');
        grid.style.cssText = `display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:16px;overflow-y:auto;flex:1;`;

        images.forEach((img, idx) => {
            const cell = document.createElement('div');
            cell.style.cssText = `position:relative;aspect-ratio:9/16;border-radius:10px;overflow:hidden;cursor:pointer;border:2px solid #fe2c55;transition:border-color 0.15s ease;`;
            cell.tabIndex = 0;
            cell.setAttribute('role', 'checkbox');
            cell.setAttribute('aria-checked', 'true');
            cell.setAttribute('aria-label', `${i18n.modalTitle} ${idx + 1}`);

            const imageEl = document.createElement('img');
            imageEl.src = img.preview;
            imageEl.loading = 'lazy';
            imageEl.style.cssText = `width:100%;height:100%;object-fit:cover;display:block;background:${theme.placeholderBg};`;
            imageEl.onerror = () => {
                imageEl.remove();
                const placeholder = document.createElement('div');
                placeholder.innerHTML = icons.imagePlaceholder(theme.placeholderBg, theme.placeholderStroke);
                cell.insertBefore(placeholder.firstChild, cell.firstChild);
            };

            const badge = document.createElement('div');
            badge.textContent = (idx + 1).toString();
            badge.style.cssText = `position:absolute;bottom:4px;left:4px;background:${theme.badgeBg};color:${theme.badgeText};font-size:11px;font-weight:700;padding:1px 6px;border-radius:6px;`;

            const check = document.createElement('div');
            check.innerHTML = icons.checkSmall;
            check.style.cssText = `position:absolute;top:4px;right:4px;width:20px;height:20px;border-radius:50%;background:#fe2c55;display:flex;align-items:center;justify-content:center;`;

            cell.appendChild(imageEl);
            cell.appendChild(badge);
            cell.appendChild(check);
            grid.appendChild(cell);
            cellRefs.push({ cell, check });

            const toggleCell = () => {
                if (selected.has(idx)) {
                    selected.delete(idx);
                    cell.style.borderColor = theme.cellBorderOff;
                    check.style.display = 'none';
                    cell.setAttribute('aria-checked', 'false');
                } else {
                    selected.add(idx);
                    cell.style.borderColor = '#fe2c55';
                    check.style.display = 'flex';
                    cell.setAttribute('aria-checked', 'true');
                }
                syncFooter();
            };
            cell.addEventListener('click', toggleCell);
            cell.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleCell(); }
            });
        });

        const statusLine = document.createElement('div');
        statusLine.style.cssText = `padding:0 18px;color:${theme.textMuted};font-size:12px;font-weight:600;min-height:16px;`;

        const footer = document.createElement('div');
        footer.style.cssText = `display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 18px;border-top:1px solid ${theme.divider};`;

        const selectAllBtn = document.createElement('button');
        selectAllBtn.style.cssText = `background:transparent;border:none;color:${theme.textMuted};font-size:13px;font-weight:600;cursor:pointer;`;

        const downloadBtn = document.createElement('button');
        downloadBtn.style.cssText = `background:#fe2c55;border:none;color:white;font-weight:700;font-size:14px;padding:10px 20px;border-radius:999px;cursor:pointer;transition:opacity 0.2s ease;`;

        function syncFooter() {
            downloadBtn.textContent = i18n.modalDownloadBtn(selected.size);
            downloadBtn.style.opacity = selected.size === 0 ? '0.4' : '1';
            downloadBtn.disabled = selected.size === 0;
            selectAllBtn.textContent = selected.size === images.length ? i18n.modalDeselectAll : i18n.modalSelectAll;
        }

        selectAllBtn.addEventListener('click', () => {
            const allSelected = selected.size === images.length;
            cellRefs.forEach(({ cell, check }, idx) => {
                if (allSelected) {
                    selected.delete(idx);
                    cell.style.borderColor = theme.cellBorderOff;
                    check.style.display = 'none';
                    cell.setAttribute('aria-checked', 'false');
                } else {
                    selected.add(idx);
                    cell.style.borderColor = '#fe2c55';
                    check.style.display = 'flex';
                    cell.setAttribute('aria-checked', 'true');
                }
            });
            syncFooter();
        });

        downloadBtn.addEventListener('click', async () => {
            if (selected.size === 0) return;
            selectAllBtn.disabled = true;
            downloadBtn.disabled = true;
            closeBtn.style.visibility = 'hidden';
            const order = Array.from(selected).sort((a, b) => a - b);
            let ok = 0;
            let count = 0;
            for (const idx of order) {
                count++;
                statusLine.textContent = i18n.modalProgress(count, order.length);
                try {
                    await gmDownloadAsync(images[idx].url, `${baseName}_photo${idx + 1}.jpg`, null, 'image/jpeg');
                    ok++;
                } catch (e) {}
            }
            statusLine.textContent = ok === order.length ? i18n.modalDoneAll : i18n.modalDonePartial(ok, order.length);
            if (ok > 0) markDone(pageUrl);
            setTimeout(closeModal, 1400);
        });

        footer.appendChild(selectAllBtn);
        footer.appendChild(downloadBtn);
        syncFooter();

        card.appendChild(header);
        card.appendChild(grid);
        card.appendChild(statusLine);
        card.appendChild(footer);
        overlay.appendChild(card);
        document.body.appendChild(overlay);
    };

    btn.addEventListener('click', async () => {
        if (suppressClick) { suppressClick = false; return; }
        if (btn.disabled) return;
        clearScheduledReset();

        const pageUrl = window.location.href;
        if (!/\/(video|photo)\//.test(pageUrl)) {
            showError(i18n.errVideo);
            return;
        }

        let baseName = 'tiktok_video';
        const match = pageUrl.match(/@([^/?]+)\/(?:video|photo)\/(\d+)/);
        if (match) baseName = `tiktok_${match[1]}_${match[2]}`;

        setLoading(true);
        updateUI(i18n.extracting, 10);

        let res;
        try {
            res = await tikwmFetch(pageUrl);
        } catch (err) {
            if (err && err.kind === 'timeout') showError(i18n.errTimeout, pageUrl);
            else showError(i18n.errOffline, pageUrl);
            return;
        }

        if (!res || res.code !== 0 || !res.data) {
            const msg = (res && res.msg) ? res.msg.substring(0, 25) : i18n.errFail;
            showError(i18n.errPrefix + msg, pageUrl);
            return;
        }

        const data = res.data;

        if (Array.isArray(data.images) && data.images.length > 0) {
            resetButton();
            const images = normalizeImages(data.images);
            if (images.length === 0) {
                showError(i18n.errNotFound, pageUrl);
                return;
            }
            openPhotoModal(images, baseName, pageUrl);
            return;
        }

        const downloadUrl = data.hdplay || data.play;
        if (!downloadUrl) {
            showError(i18n.errNotFound, pageUrl);
            return;
        }

        updateUI(i18n.starting, 20);
        const coverUrl = data.origin_cover || data.cover;
        const willDownloadThumb = downloadThumbToo && !!coverUrl;
        const videoShare = willDownloadThumb ? 70 : 79;

        try {
            await gmDownloadAsync(downloadUrl, `${baseName}.mp4`, (e) => {
                if (e.total > 0) {
                    const ratio = e.loaded / e.total;
                    updateUI(`${i18n.downloading} ${Math.floor(ratio * 100)}%`, 20 + Math.floor(ratio * videoShare));
                } else {
                    const mbLoaded = (e.loaded / (1024 * 1024)).toFixed(1);
                    updateUI(`${i18n.downloading} ${mbLoaded}MB`, 20 + Math.floor(videoShare / 2));
                }
            });
        } catch (err) {
            if (isUserCancelled(err)) resetButton();
            else showError(i18n.errBlocked, pageUrl);
            return;
        }

        if (willDownloadThumb) {
            updateUI(i18n.downloadingThumb, 90);
            try { await gmDownloadAsync(coverUrl, `${baseName}_thumb.jpg`, null, 'image/jpeg'); }
            catch (e) {}
        }

        markDone(pageUrl);
        showSuccess(pageUrl);
    });
})();
