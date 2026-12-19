<div align="center">

# Tik Downloader

**Download TikTok videos and photo posts in HD, without watermark, straight from the page.**

[![License: MIT](https://img.shields.io/badge/license-MIT-fe2c55.svg)](LICENSE)
[![Tampermonkey](https://img.shields.io/badge/requires-Tampermonkey-00485b.svg)](https://www.tampermonkey.net/)
[![Platform](https://img.shields.io/badge/platform-Desktop%20browsers-333333.svg)](#)

[🌐 Landing page](https://ofaceoff.github.io/Tiktok-Downloader/) · [📥 Install (Client, recommended)](https://raw.githubusercontent.com/OFaceOff/Tiktok-Downloader/main/tikdownloader.client.user.js) · [Report an issue](https://github.com/OFaceOff/Tiktok-Downloader/issues)

</div>

---

> **⭐ Recommended install:** `tikdownloader.client.user.js`
> It bootstraps and keeps itself updated with the latest release straight from this repository, no manual reinstalling needed.

## 🌎 Language

| 🇺🇸 English | 🇧🇷 Português |
|---|---|
| [Jump to English docs](#-english) | [Ir para a documentação em Português](#-português) |

---

# 🇺🇸 English

## ✨ Features

- Download TikTok videos without watermark, in HD
- Download photo posts (slideshows), with a picker to choose individual photos or grab them all
- Optional one-click download of the video's thumbnail alongside the video
- Movable icon: hold and drag the main button to any corner of the screen if it is covering something, with a one-click reset from the Tampermonkey menu
- Automatic language detection (Portuguese/English), with a manual override in the Tampermonkey menu for browsers set to a different language than the one you actually speak
- Real-time progress bar and clear, readable error messages
- A quick success flash followed by a muted icon color with a small checkmark badge, hinting that the post you're looking at was already downloaded
- Smart file naming based on the creator's handle and post id
- Automatic updates through the Client version

## 📦 Project Structure

```text
📦 Tik Downloader
├── tikdownloader.client.user.js   # Recommended: lightweight loader, keeps itself updated
└── tikdownloader.user.js          # Standalone: the full downloader, update manually
```

## 📊 Client vs Standalone

| | Client | Standalone |
|---|:---:|:---:|
| Download without watermark, HD | ✅ | ✅ |
| Photo mode, thumbnail, movable icon, language menu | ✅ | ✅ |
| Automatic updates | ✅ | ❌ |
| Local cache of the downloader code | ✅ | ❌ |

## 🚀 Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) in your browser.
2. Install [`tikdownloader.client.user.js`](https://raw.githubusercontent.com/OFaceOff/Tiktok-Downloader/main/tikdownloader.client.user.js) (recommended).
3. Open TikTok on desktop.
4. Open a specific video or photo post.
5. Click the Tik Downloader button that appears on the page.

## ⚙️ How it works

1. The **Client Loader** runs first. It checks GitHub for the latest version of the core script, caches it locally and runs it, so you are always on the newest build without reinstalling.
2. The core script reads the public post URL and asks the [TikWM](https://tikwm.com) API for a direct, watermark-free media link.
3. For a video, it streams the file (and, if you enabled the thumbnail toggle, the cover image) straight to your downloads folder with a live progress bar.
4. For a photo post, it opens a picker so you choose exactly which photos to keep, or download them all at once.

## 🔐 Permissions used

| Grant | What it's for |
|---|---|
| `GM_xmlhttpRequest` | Talking to the TikWM API (and, for the Client, fetching updates from GitHub) |
| `GM_download` | Saving the video, thumbnail or photos to your computer |
| `GM_setValue` / `GM_getValue` | Remembering your thumbnail toggle, icon position and language choice locally |
| `GM_registerMenuCommand` | Adding the language and "reset icon position" options to Tampermonkey's menu |

## 🔄 Automatic Updates

The Client version checks GitHub for new releases, downloads them, stores them locally and runs the newest one automatically, with a small toast notifying you when an update was applied.

## 🔒 Privacy

Tik Downloader does not collect, store, or share personal information. Everything runs locally in your browser.

## ⚠️ Limitations

Built for desktop browsers only (Chrome, Edge, Firefox, Safari with an extension manager). It does not work inside the official TikTok mobile app.

## 📄 License

MIT licensed and free to use, fork and modify, personal or commercial projects included. The only thing we ask is that you keep the credit to the original authors. See [LICENSE](LICENSE) for the full text.

## 💬 Feedback & Issues

Questions, bug reports, suggestions or even complaints are all welcome. Feel free to [open an issue](https://github.com/OFaceOff/Tiktok-Downloader/issues) on GitHub.

---

# 🇧🇷 Português

## ✨ Recursos

- Download de vídeos do TikTok sem marca d'água, em HD
- Download de posts de foto (slideshow), com seletor para escolher fotos individuais ou baixar todas de uma vez
- Opção de baixar também a miniatura (thumbnail) do vídeo com um clique
- Ícone móvel: segure e arraste o botão principal para qualquer canto da tela caso ele esteja tampando algo, com reset em um clique pelo menu do Tampermonkey
- Detecção automática de idioma (Português/Inglês), com opção manual no menu do Tampermonkey para quem usa o navegador em outro idioma mas fala português
- Barra de progresso em tempo real e mensagens de erro claras
- Um flash rápido de sucesso seguido de uma cor mais apagada no ícone com uma bolinha de check, indicando que aquele post já foi baixado
- Nomeação inteligente dos arquivos com base no usuário e no id do post
- Atualizações automáticas através da versão Client

## 📦 Estrutura do Projeto

```text
📦 Tik Downloader
├── tikdownloader.client.user.js   # Recomendado: loader leve, se atualiza sozinho
└── tikdownloader.user.js          # Standalone: downloader completo, atualize manualmente
```

## 📊 Client vs Standalone

| | Client | Standalone |
|---|:---:|:---:|
| Download sem marca d'água, em HD | ✅ | ✅ |
| Modo foto, miniatura, ícone móvel, menu de idioma | ✅ | ✅ |
| Atualizações automáticas | ✅ | ❌ |
| Cache local do código do downloader | ✅ | ❌ |

## 🚀 Instalação

1. Instale o [Tampermonkey](https://www.tampermonkey.net/) no seu navegador.
2. Instale o [`tikdownloader.client.user.js`](https://raw.githubusercontent.com/OFaceOff/Tiktok-Downloader/main/tikdownloader.client.user.js) (recomendado).
3. Acesse o TikTok pelo computador.
4. Abra um vídeo ou post de foto específico.
5. Clique no botão do Tik Downloader que aparece na página.

## ⚙️ Como funciona

1. O **Client Loader** roda primeiro. Ele verifica no GitHub a versão mais recente do script principal, guarda em cache local e executa, então você sempre usa a versão mais nova sem precisar reinstalar.
2. O script principal lê a URL pública do post e consulta a API do [TikWM](https://tikwm.com) para obter o link direto, sem marca d'água.
3. Para um vídeo, o arquivo (e a miniatura, se o toggle estiver ativado) é baixado direto para sua pasta de downloads, com barra de progresso em tempo real.
4. Para um post de foto, abre um seletor para você escolher exatamente quais fotos manter, ou baixar todas de uma vez.

## 🔐 Permissões usadas

| Permissão | Para que serve |
|---|---|
| `GM_xmlhttpRequest` | Conversar com a API do TikWM (e, no Client, buscar atualizações no GitHub) |
| `GM_download` | Salvar o vídeo, a miniatura ou as fotos no seu computador |
| `GM_setValue` / `GM_getValue` | Lembrar localmente o toggle de miniatura, a posição do ícone e o idioma escolhido |
| `GM_registerMenuCommand` | Adicionar as opções de idioma e "resetar posição do ícone" ao menu do Tampermonkey |

## 🔄 Atualizações Automáticas

A versão Client verifica automaticamente novas versões no GitHub, baixa, armazena localmente e executa a mais recente, com um aviso rápido na tela quando uma atualização é aplicada.

## 🔒 Privacidade

O Tik Downloader não coleta, armazena ou compartilha informações pessoais. Tudo roda localmente no seu navegador.

## ⚠️ Limitações

Feito para navegadores de computador (Chrome, Edge, Firefox, Safari com um gerenciador de extensões). Não funciona dentro do aplicativo oficial do TikTok para celular.

## 📄 Licença

Licenciado sob MIT e livre para usar, forkar e modificar, inclusive em projetos comerciais. A única coisa que pedimos é que mantenha os créditos aos autores originais. Veja o [LICENSE](LICENSE) completo.

## 💬 Dúvidas e Problemas

Dúvidas, reports de erro, sugestões ou até reclamações são bem-vindos. Fique à vontade para [abrir uma issue](https://github.com/OFaceOff/Tiktok-Downloader/issues) no GitHub.

---

## 👤 Author

**Face Off** and **FStudio**

https://github.com/OFaceOff/Tiktok-Downloader
