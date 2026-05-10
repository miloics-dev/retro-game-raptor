# Retomar Trabalho - RetroGameRaptor

Este arquivo serve para continuar o desenvolvimento do RetroGameRaptor em outro terminal sem perder o contexto da Fase 2.

## Pasta Do Projeto

```powershell
cd "C:\Users\icaro\Desktop\BlackRaptor Studio\04_PROJETOS\03_GAMES\03_RetroGameRaptor"
```

## Estado Atual

- Projeto em Electron + React + TypeScript + electron-vite.
- Fase atual: Fase 2 - Biblioteca Local.
- App configurado apenas para modo desenvolvimento local.
- Nao existe script de empacotamento, instalador ou release.
- UI seguindo identidade BlackRaptor Studio: dark-tech, preto/grafite, cyan/electric blue e visual premium limpo.
- Renderer sem acesso direto a Node.
- Preload expondo somente a API segura `window.retroGameRaptor`.
- Main process cuidando de dialogs, leitura de metadados, capas locais, JSON e status de arquivos.
- Biblioteca salva em `local-rom-library.json` no `userData` do Electron.
- Capa personalizada copiada para pasta local `covers` em `appData`.
- ROMs nao sao copiadas; o app salva apenas referencias/metadados locais.
- Nao ha emulacao real, core real, BIOS, firmware, ROMs, dumps ou links de download.

## Comandos

Se as dependencias ja estiverem instaladas:

```powershell
npm.cmd run dev
```

Para validar TypeScript:

```powershell
npm.cmd run typecheck
```

Se abrir em um terminal novo e precisar instalar dependencias:

```powershell
npm.cmd install
```

Use `npm.cmd` no PowerShell porque `npm.ps1` pode ser bloqueado pela politica de execucao do Windows.

## Arquivos Principais

- `electron/main.ts`: janela principal, seguranca Electron, seletor de ROM, seletor de capa, import/export JSON e persistencia.
- `electron/preload.ts`: bridge segura via `contextBridge`.
- `src/app/App.tsx`: estado principal da UI, filtros, selecao e acoes da biblioteca.
- `src/app/styles.css`: identidade visual e layout da Fase 2.
- `src/components/`: biblioteca, cards, busca, filtros, ordenacao, detalhes, status, configuracoes e placeholder.
- `src/services/`: metadados, migracao/persistencia, capas e status de arquivos.
- `src/emulator/`: stubs para core, loader, saves e input futuros.
- `src/types/`: tipos compartilhados da aplicacao.
- `README.md`: status, escopo, limites e proximas fases.

## Regras Importantes Da Fase 2

- Nao implementar emulacao ainda.
- Nao adicionar ROMs, BIOS, firmware, dumps ou links de download.
- Nao baixar metadados da internet.
- Nao baixar capas.
- Nao criar instalador.
- Nao gerar `.exe`, `.msi`, `.dmg`, AppImage ou pacote distribuivel.
- Nao configurar release, auto-update ou publicacao.
- Manter `contextIsolation: true`.
- Manter `nodeIntegration: false`.
- Manter dialogs e operacoes de arquivo no main process.
- Manter o renderer isolado de Node.

## Observacao Sobre `out/`

O `electron-vite dev` pode criar uma pasta temporaria `out/` para compilar main/preload em desenvolvimento. Essa pasta esta no `.gitignore` e nao representa instalador ou pacote distribuivel.

Se quiser limpar depois de testar:

```powershell
Remove-Item -LiteralPath ".\out" -Recurse -Force
```

Antes de remover, confirme que voce esta dentro da pasta do projeto.

## Checklist Rapido Ao Retomar

1. Entrar na pasta do projeto.
2. Rodar `npm.cmd run typecheck`.
3. Rodar `npm.cmd run dev`.
4. Conferir se a janela abre como `RetroGameRaptor`.
5. Testar `Abrir ROM` apenas com arquivos locais proprios.
6. Testar busca, filtros, ordenacao e painel de detalhes.
7. Testar capa local com `.png`, `.jpg`, `.jpeg` ou `.webp`.
8. Confirmar que a biblioteca persiste apos reiniciar o app.

## Proximo Trabalho Recomendado

Fase 3:

- Configuracoes de input.
- Mapeamento de teclado.
- Preparacao para gamepad.
- Estrutura de tela cheia.
- Preparacao para core Game Boy/Game Boy Color.
