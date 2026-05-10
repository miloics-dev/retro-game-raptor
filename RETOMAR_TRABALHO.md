# Retomar Trabalho - RetroGameRaptor

Este arquivo serve para continuar o desenvolvimento do RetroGameRaptor em outro terminal sem perder o contexto atual da Fase 3.

## Pasta Do Projeto

```powershell
cd "C:\Users\icaro\Desktop\BlackRaptor Studio\04_PROJETOS\03_GAMES\03_RetroGameRaptor"
```

## Estado Atual

- Projeto em Electron + React + TypeScript + electron-vite.
- Fase atual: Fase 3 - Input, Tela e Preparacao de Core.
- App configurado apenas para modo desenvolvimento local.
- Nao existe script de build distribuivel, empacotamento, instalador ou release.
- UI seguindo identidade BlackRaptor Studio: dark-tech, preto/grafite, cyan/electric blue e visual premium limpo.
- Fases 1 e 2 preservadas: abertura de ROM local, biblioteca, busca, filtros, ordenacao, metadados, favoritos, capas locais e deteccao de arquivos ausentes.
- Renderer sem acesso direto a Node.
- Preload expondo somente a API segura `window.retroGameRaptor`.
- Main process cuidando de dialogs, leitura de metadados, capas locais, JSON, settings, fullscreen por F11 e status de arquivos.
- Biblioteca salva em `local-rom-library.json` no `userData` do Electron.
- Configuracoes salvas em `app-settings.json` no `userData` do Electron.
- Capas personalizadas copiadas para pasta local `covers` em `appData`.
- ROMs nao sao copiadas; o app salva apenas referencias/metadados locais.
- Nao ha emulacao real, core real, BIOS, firmware, ROMs, dumps ou links de download.

## Estado Da UI

- `Configuracoes`, `Detalhes da ROM` e `Status do Projeto/Core` funcionam como cards accordion.
- Esses cards ficam fechados mostrando apenas o titulo e expandem ao clicar.
- Fullscreen nao tem botao visivel; a alternancia acontece apenas pelo atalho `F11`.
- O aviso visual de sucesso `Status dos arquivos atualizado` foi removido.
- Capas aparecem em caixas quadradas no card da biblioteca e no painel de detalhes.
- O placeholder de tela continua sem executar ROM e mostra apenas estado visual da ROM selecionada.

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

- `electron/main.ts`: janela principal, seguranca Electron, seletor de ROM, seletor de capa, import/export JSON, persistencia e fullscreen por F11.
- `electron/preload.ts`: bridge segura via `contextBridge`.
- `src/app/App.tsx`: estado principal da UI, biblioteca, settings, input ao vivo e F11.
- `src/app/styles.css`: identidade visual, layout da Fase 3, accordions e capas quadradas.
- `src/components/SettingsPanel.tsx`: card accordion de configuracoes.
- `src/components/RomDetailsPanel.tsx`: card accordion de detalhes e metadados da ROM.
- `src/components/CoreStatusPanel.tsx`: card accordion de status do projeto/core.
- `src/components/InputMonitor.tsx`: monitor visual dos botoes virtuais pressionados.
- `src/components/KeyboardMappingPanel.tsx`: edicao e restauracao do mapeamento de teclado.
- `src/components/GamepadStatusPanel.tsx`: diagnostico basico da Gamepad API.
- `src/services/settingsStorage.ts`: schema, defaults, merge e migracao segura de configuracoes.
- `src/services/gamepadManager.ts`: leitura defensiva da Gamepad API no renderer.
- `src/services/`: metadados, migracao/persistencia, capas e status de arquivos.
- `src/emulator/coreManager.ts`: stubs de ciclo de vida para core futuro, sem emulacao real.
- `src/emulator/inputManager.ts`: botoes virtuais, estado de input e mapeamento de teclado.
- `src/types/`: tipos compartilhados da aplicacao.
- `README.md`: status, escopo, limites e proximas fases.

## Regras Importantes Da Fase 3

- Nao implementar emulacao real ainda.
- Nao adicionar ROMs, BIOS, firmware, dumps ou links de download.
- Nao baixar metadados da internet.
- Nao baixar capas.
- Nao criar instalador.
- Nao gerar `.exe`, `.msi`, `.dmg`, AppImage ou pacote distribuivel.
- Nao configurar release, auto-update ou publicacao.
- Manter `contextIsolation: true`.
- Manter `nodeIntegration: false`.
- Manter `sandbox: true`.
- Manter dialogs e operacoes de arquivo no main process.
- Manter fullscreen somente via bridge segura Electron acionada por `F11`.
- Manter o renderer isolado de Node.

## Validacao Mais Recente

- `npm.cmd run typecheck` passou sem erros.
- `npm.cmd run dev` compilou main/preload e iniciou o app em modo desenvolvimento.
- Varredura nao encontrou instalador, release, `.exe`, `.msi`, `.dmg`, AppImage, ROM, BIOS, firmware, dump ou pacote distribuivel no projeto.
- O diretorio `out/` existe apenas como saida temporaria do `electron-vite dev` e esta no `.gitignore`.

## Observacao Sobre `out/`

O `electron-vite dev` pode criar uma pasta temporaria `out/` para compilar main/preload em desenvolvimento. Essa pasta nao representa instalador ou pacote distribuivel.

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
6. Testar busca, filtros e ordenacao na biblioteca.
7. Abrir `Detalhes da ROM`, editar metadados e salvar.
8. Testar favorito e capa local com `.png`, `.jpg`, `.jpeg` ou `.webp`.
9. Conferir se as capas aparecem em caixa quadrada.
10. Abrir `Configuracoes` e testar as abas internas.
11. Em `Configuracoes` -> `Controles`, editar uma tecla e salvar.
12. Testar conflito de tecla: o app avisa e troca os atalhos.
13. Usar `Restaurar padrao` para voltar ao mapeamento inicial.
14. Pressionar teclas mapeadas e conferir o `Input Monitor`.
15. Pressionar `F11` para alternar tela cheia.
16. Conectar um controle e conferir o painel `Gamepad API`, se disponivel.
17. Abrir `Status do Projeto/Core` e confirmar que nao ha core carregado.
18. Reiniciar o app e confirmar persistencia da biblioteca e configuracoes.

## Proximo Trabalho Recomendado

Fase 4:

- Estudar integracao de primeiro core Game Boy/Game Boy Color.
- Criar player real conectado a core.
- Renderizar frames em canvas.
- Enviar input para o core.
- Preparar loop de execucao.

Continuar respeitando os limites do projeto: sem ROMs, BIOS, firmware, links de download, instalador ou release final ate a fase adequada.
