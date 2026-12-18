<div align="center">

# 📖 Evangelho do Dia

**Oração, liturgia e fé diária direto no seu bolso e navegador.**<br/>
Leitura do Evangelho com narração em áudio, meditação, oração e propósito do dia, em tema claro ou escuro.

[![Validate](https://img.shields.io/github/actions/workflow/status/juninmd/evangelho-do-dia/validate.yml?branch=master&style=for-the-badge&label=validate)](https://github.com/juninmd/evangelho-do-dia/actions/workflows/validate.yml)
[![Deploy](https://img.shields.io/github/actions/workflow/status/juninmd/evangelho-do-dia/deploy.yml?branch=master&style=for-the-badge&label=deploy)](https://github.com/juninmd/evangelho-do-dia/actions/workflows/deploy.yml)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

<br/>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/screenshots/dark.png" />
  <img src=".github/assets/screenshots/home.png" alt="Tela principal do app com o cabeçalho com a data, o botão de narração em áudio, o versículo em destaque e o início do Evangelho, no tema claro" width="860" />
</picture>

</div>

## 📝 Descrição

O **Evangelho do Dia** é um aplicativo mobile e web em Expo para leitura diária, narração em áudio, meditação, oração e propósito espiritual. O app funciona offline em tempo de execução com leituras curadas em `services/gospel-service.ts`, alternando tema claro/escuro, fonte ajustável e passagens favoritas salvas localmente.

## ✨ Destaques de UI/UX & Funcionalidades

- 🕊️ **Design Litúrgico Transcendente**:
  - Paleta inspirada nas cores litúrgicas da Igreja Católica (Verde, Branco/Dourado, Roxo, Vermelho e Rosa).
  - Tema Claro ("Pergaminho Sagrado") e Tema Escuro ("Santuário Noturno") com alternância em um toque.
  - Capitular iluminada clássica para abertura dos textos sagrados.
- 🔊 **Narração em Áudio (Text-to-Speech)**:
  - Leitura do Evangelho em português brasileiro via `expo-speech`, com controle de reprodução e velocidade (0.8x, 1.0x, 1.2x).
  - Efeito visual de ondas sonoras animadas durante a leitura.
- 🔠 **Ajuste Tipográfico Dinâmico**:
  - Modal com 4 níveis de escala tipográfica (Compacto, Padrão Nobre, Grande e Leitura Ampliada).
- 📅 **Navegação Temporal Litúrgica**:
  - Alternância rápida entre leituras de **Ontem**, **Hoje** e **Amanhã**.
- 🕊️ **Seções Contemplativas**:
  - **Evangelho**: texto sagrado com diálogo litúrgico interativo ("Glória a vós, Senhor").
  - **Meditação**: homilética explicativa e provocação espiritual.
  - **Oração & Propósito**: oração diária e propósito prático de caridade com marcação de cumprimento.
  - **Favoritos**: passagens salvas localmente com `AsyncStorage`.
- 📤 **Partilha & Cópia**:
  - Compartilhamento nativo de passagens formatadas para WhatsApp, Telegram e redes sociais.
- ♿ **Acessibilidade**:
  - Papéis e estados de acessibilidade nas abas, seletor de dia, modal de fonte e ações; alvos de toque de 44 dp e paleta com contraste ajustado nos dois temas.

## 🖼️ Telas

| Tema claro ("Pergaminho Sagrado") | Tema escuro ("Santuário Noturno") |
|---|---|
| <img src=".github/assets/screenshots/home.png" alt="Tela principal no tema claro, com fundo pergaminho e texto escuro" width="420" /> | <img src=".github/assets/screenshots/dark.png" alt="Tela principal no tema escuro, com fundo azul-escuro e destaques dourados" width="420" /> |

## 🛠️ Tech Stack

- **Framework**: [Expo SDK 58](https://expo.dev/) (`expo` ~58.1), React Native 0.88, React 19 e `react-native-web`
- **Linguagem**: TypeScript em modo estrito (`strict: true`)
- **Áudio e UI**: `expo-speech`, `expo-linear-gradient`, `expo-status-bar`, `@expo/vector-icons`
- **Persistência local**: `@react-native-async-storage/async-storage` (tema, fonte, favoritos e propósito)
- **Scraper**: Node.js + `axios` + `cheerio` (`scripts/scrape-gospel.js`)
- **Envio ao Telegram**: `fetch` nativo do Node 22 direto na Bot API (`scripts/send-telegram.js`), sem biblioteca de cliente
- **Gerenciador de pacotes**: `pnpm` 10 via Corepack (`packageManager` em `package.json` + `pnpm-lock.yaml`)

## 🗺️ Como funciona

```mermaid
flowchart LR
  subgraph App["App Expo (mobile + web)"]
    A["App.tsx"]
    G["services/gospel-service.ts<br/>3 leituras curadas, rotação pelo dia do ano"]
    S["services/storage-service.ts<br/>AsyncStorage: tema, fonte, favoritos, propósito"]
    P["services/speech-service.ts<br/>expo-speech pt-BR"]
    A --> G
    A --> S
    A --> P
  end
  subgraph Pipeline["Pipeline de conteúdo (manual/opcional)"]
    SC["scripts/scrape-gospel.js<br/>Canção Nova via axios + cheerio + validação"]
    J["gospel-data.json<br/>(gerado, ignorado pelo git)"]
    ST["scripts/send-telegram.js<br/>fetch na Bot API"]
    SC --> J --> ST
  end
  ST --> TG["Canal do Telegram"]
```

- O app não busca o Evangelho na internet em tempo de execução: as leituras ficam em `services/gospel-service.ts` e são escolhidas pelo dia do ano.
- O scraper é um passo separado. Ele busca a página da Canção Nova com `axios` + `cheerio` e grava `gospel-data.json`; quando o site muda, os seletores precisam ser conferidos (veja [SCRAPER_GUIDE.md](SCRAPER_GUIDE.md)).
- O envio ao Telegram lê `gospel-data.json`, escapa caracteres de Markdown e respeita o limite de 4096 caracteres da mensagem.
- Tokens do Telegram vêm apenas de variáveis de ambiente; nada sensível fica no repositório.

## 🚀 Como Rodar Localmente

Pré-requisitos: Node.js 22+ e Corepack (incluído no Node) para usar a versão de `pnpm` declarada em `package.json`.

1. Clone o repositório:
   ```bash
   git clone https://github.com/juninmd/evangelho-do-dia.git
   cd evangelho-do-dia
   ```

2. Ative o Corepack e instale as dependências com o lockfile:
   ```bash
   corepack enable
   pnpm install --frozen-lockfile
   ```

3. Inicie o Expo:
   ```bash
   pnpm start          # servidor de desenvolvimento do Expo
   pnpm run web        # abre o app no navegador
   pnpm run android    # abre no Android
   pnpm run ios        # abre no iOS
   ```

4. Validação local (type-check e build web):
   ```bash
   npx tsc --noEmit                         # checa os tipos TypeScript sem gerar arquivos
   pnpm exec expo export --platform web     # gera o export web em dist/
   ```

5. Scripts do bot (opcional, fora do app):
   ```bash
   pnpm run scrape           # baixa a leitura do dia para gospel-data.json
   pnpm run send-telegram    # envia gospel-data.json ao canal (exige as variáveis abaixo)
   ```
   Os scripts leem variáveis do ambiente do processo. Use `export` no shell ou, no Node 22+, `node --env-file=.env scripts/send-telegram.js`.

## ⚙️ Configuração

Variáveis de ambiente usadas por `scripts/send-telegram.js`:

| Nome | Propósito | Obrigatória | Exemplo |
|---|---|---|---|
| `TELEGRAM_BOT_TOKEN` | Token do bot criado no @BotFather | Sim, para `send-telegram` | `123456:ABC-exemplo` |
| `TELEGRAM_CHAT_ID` | ID do canal de destino (costuma começar com `-100`) | Sim, para `send-telegram` | `-1001234567890` |

`CANCAO_NOVA_URL` é opcional e sobrescreve a URL padrão do scraper (útil em testes locais). Copie `.env.example` para `.env` localmente; o `.env` não é versionado.

## 📚 Documentação

| Guia | Conteúdo |
|---|---|
| [QUICKSTART.md](QUICKSTART.md) | Guia rápido para rodar o app e configurar o Telegram |
| [TELEGRAM_SETUP.md](TELEGRAM_SETUP.md) | Criar o bot, o canal e obter o token e o ID do chat |
| [SCRAPER_GUIDE.md](SCRAPER_GUIDE.md) | Atualizar os seletores CSS do scraper quando o site mudar |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Como reportar bugs e enviar pull requests |
| [ARQUITETURA_REVIEW.md](ARQUITETURA_REVIEW.md) | Revisão e recomendações de arquitetura |

## 🚧 Limitações conhecidas

- O app mostra três leituras curadas (`services/gospel-service.ts`), rotacionadas pelo dia do ano. Não é o Evangelho oficial do dia em todas as datas; tempo litúrgico, cor e ciclo são fixos nos textos curados.
- `scripts/scrape-gospel.js` depende da estrutura HTML do site da Canção Nova; mudanças no site exigem atualizar os seletores (veja [SCRAPER_GUIDE.md](SCRAPER_GUIDE.md)). Confira o `gospel-data.json` gerado antes de enviar ao Telegram.
- A narração usa a voz pt-BR disponível no dispositivo ou navegador, então a qualidade varia.
- Favoritos e preferências ficam apenas no armazenamento local do dispositivo (sem sincronização em nuvem).
- Não há workflow agendado de envio diário ao Telegram no repositório; `scrape` e `send-telegram` são executados manualmente ou por um agendador externo.

## 📦 CI/CD e Deployment

- **Validate** (`.github/workflows/validate.yml`): em PRs e pushes para `main`/`master`, roda a validação reutilizável (varredura de segredos, instalação com pnpm e etapas de build/lint/test detectadas no `package.json`).
- **Security Scan** (`security.yml`) e **SAST** (`sast.yml`): varredura de segredos e análise estática em pushes para `main`/`master` e execução manual.
- **Release Drafter** (`release-drafter.yml`): mantém o rascunho de release com base nas labels dos PRs.
- **Deploy** (`deploy.yml`): constrói a imagem Docker e publica no GHCR (`ghcr.io/juninmd/evangelho-do-dia`) em pushes para `main`/`master`. O `Dockerfile` gera o export web do Expo e serve em `nginx-unprivileged` na porta `8080`.
- **GitHub Pages** (`pages.yml`): em push para `master`, gera o build web com `EXPO_BASE_URL=/evangelho-do-dia` e publica em [https://juninmd.github.io/evangelho-do-dia/](https://juninmd.github.io/evangelho-do-dia/).
- **K3s/Nginx**: a instância pública também é servida em [https://evangelho.antonio-code.duckdns.org](https://evangelho.antonio-code.duckdns.org) (infraestrutura externa a este repositório).

## 📄 Licença

MIT. Veja [LICENSE](LICENSE). Copyright (c) 2026 Evangelho do Dia.
