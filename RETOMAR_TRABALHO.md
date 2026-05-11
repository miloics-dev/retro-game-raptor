# Retomar Trabalho - RetroGameRaptor

Este arquivo serve para continuar o desenvolvimento do RetroGameRaptor em outro terminal sem perder o contexto atual da Fase 4.

## Pasta Do Projeto

```powershell
cd "C:\Users\icaro\Desktop\BlackRaptor Studio\04_PROJETOS\03_GAMES\03_RetroGameRaptor"
```

## Estado Atual

- Projeto em Electron + React + TypeScript + electron-vite.
- Fase atual: Fase 4 - Core experimental Game Boy/Game Boy Color.
- App configurado apenas para modo desenvolvimento local.
- Nao existe script de build distribuivel, empacotamento, instalador ou release.
- UI seguindo identidade BlackRaptor Studio: dark-tech, preto/grafite, cyan/electric blue e visual premium limpo.
- Hero principal atualizado com texto centralizado verticalmente no card e marca do raptor em cyan glow ao lado do nome `RetroGameRaptor`.
- Fases 1, 2 e 3 preservadas: biblioteca local, busca, filtros, ordenacao, metadados, favoritos, capas locais, deteccao de ausentes, configuracoes, input mapping, Input Monitor, gamepad diagnostico e fullscreen da tela de emulacao por F11.
- Fase 4 adiciona WasmBoy como core experimental para `.gb` e `.gbc`.
- Nintendo DS continua apenas como item de biblioteca/planejamento. `.nds` nao executa.
- Renderer sem acesso direto a Node.
- Preload expondo somente a API segura `window.retroGameRaptor`.
- Main process cuida de dialogs, persistencia, capas, status de arquivos e leitura segura dos bytes de ROM por ID da biblioteca.
- Biblioteca salva em `local-rom-library.json` no `userData` do Electron.
- Configuracoes salvas em `app-settings.json` no `userData` do Electron.
- Capas personalizadas copiadas para pasta local `covers` em `appData`.
- ROMs nao sao copiadas; o app salva apenas referencias/metadados locais.
- Nao ha ROMs, BIOS, firmware, dumps ou links de download no projeto.

## Estado Da UI

- `Configuracoes`, `Detalhes da ROM` e `Status do Projeto/Core` funcionam como cards accordion.
- Fullscreen nao tem botao visivel; o atalho `F11` alterna apenas a tela de emulacao, nao a janela inteira.
- O hero usa `src/assets/brand/raptor-mark-run-cyan-glow.png` posicionado a direita do titulo principal, com respiro visual e alinhamento central.
- Capas aparecem em caixas quadradas no card da biblioteca e no painel de detalhes.
- O antigo placeholder virou `Game Boy / Game Boy Color Player`.
- O player tem canvas 160x144, escala conforme configuracao e controles `Carregar ROM selecionada`, `Play`, `Pause`, `Resume`, `Reset` e `Stop`.
- O toggle `Audio` existe no player e tambem em `Configuracoes` -> `Tela`.
- O `Status do Projeto/Core` mostra Fase 4, lifecycle e core carregado.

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

- `electron/main.ts`: janela principal, seguranca Electron, seletor de ROM/capa, import/export JSON, persistencia e leitura segura de ROM para execucao.
- `electron/preload.ts`: bridge segura via `contextBridge`, incluindo `readRomBinary`.
- `src/app/App.tsx`: estado principal da UI, biblioteca, settings, input ao vivo, F11 para tela de emulacao e status do core.
- `src/app/styles.css`: identidade visual, layout da Fase 4, hero com raptor, player, accordions e capas quadradas.
- `src/assets/brand/raptor-mark-run-cyan-glow.png`: marca do raptor usada no hero principal.
- `src/types/assets.d.ts`: declaracao TypeScript para importar imagens no renderer.
- `src/components/EmulatorPlayer.tsx`: player GB/GBC com canvas e fluxo de carregamento/execucao.
- `src/components/GameCanvas.tsx`: canvas 160x144 e overlay.
- `src/components/PlayerControls.tsx`: botoes do player e toggle de audio.
- `src/components/PlayerStatusBar.tsx`: status tecnico do player.
- `src/components/SettingsPanel.tsx`: card accordion de configuracoes.
- `src/components/RomDetailsPanel.tsx`: card accordion de detalhes e metadados da ROM.
- `src/components/CoreStatusPanel.tsx`: card accordion de status do projeto/core.
- `src/components/InputMonitor.tsx`: monitor visual dos botoes virtuais pressionados.
- `src/components/KeyboardMappingPanel.tsx`: edicao e restauracao do mapeamento de teclado.
- `src/components/GamepadStatusPanel.tsx`: diagnostico basico da Gamepad API.
- `src/emulator/coreManager.ts`: registro do core experimental GB/GBC e lifecycle do core.
- `src/emulator/cores/wasmboy/wasmBoyAdapter.ts`: integracao isolada com WasmBoy.
- `src/emulator/inputManager.ts`: botoes virtuais, estado de input e mapeamento de teclado.
- `src/services/settingsStorage.ts`: schema, defaults, merge e migracao segura de configuracoes.
- `src/services/`: metadados, migracao/persistencia, capas e status de arquivos.
- `src/types/emulator.ts`: tipos compartilhados da aplicacao, core, player, audio e bridge.
- `src/types/wasmboy.d.ts`: tipagem local minima para o pacote WasmBoy.
- `README.md`: status, escopo, limites e proximas fases.

## Regras Importantes Da Fase 4

- Nao recriar o projeto do zero.
- Nao substituir a arquitetura sem necessidade.
- Nao adicionar ROMs, BIOS, firmware, dumps ou links de download.
- Nao baixar metadados, capas, jogos, BIOS, firmware ou ROMs da internet.
- Nao implementar Nintendo DS.
- Nao criar instalador.
- Nao gerar `.exe`, `.msi`, `.dmg`, AppImage ou pacote distribuivel.
- Nao configurar release, auto-update ou publicacao.
- Manter `contextIsolation: true`.
- Manter `nodeIntegration: false`.
- Manter `sandbox: true`.
- Manter dialogs e operacoes de arquivo no main process.
- Manter leitura de bytes da ROM no main process por API segura do preload.
- Manter `F11` alternando somente a tela de emulacao via Fullscreen API do renderer.
- Manter o renderer isolado de Node.

## Como Testar Rapidamente

1. Rodar `npm.cmd run typecheck`.
2. Rodar `npm.cmd run dev`.
3. Conferir se a janela abre como `RetroGameRaptor`.
4. Conferir no hero o raptor cyan ao lado do nome e o texto centralizado verticalmente no card.
5. Adicionar uma ROM local propria `.gb` ou `.gbc`.
6. Selecionar a ROM na biblioteca.
7. No player, clicar em `Carregar ROM selecionada`.
8. Clicar em `Play`.
9. Testar `Pause`, `Resume`, `Reset` e `Stop`.
10. Pressionar teclas mapeadas e conferir jogo + `Input Monitor`.
11. Testar `Audio` ligado/desligado.
12. Adicionar `.nds` e confirmar que aparece na biblioteca, mas nao executa.
13. Pressionar `F11` para alternar tela cheia apenas da tela de emulacao.
14. Reiniciar o app e confirmar persistencia da biblioteca/configuracoes.

## Pendencias E Limitacoes

- WasmBoy e experimental; compatibilidade pode variar.
- Audio pode depender da politica de audio do Electron/browser.
- Controle de volume refinado ainda nao foi aplicado ao core.
- Save RAM e save state nao foram implementados.
- Gamepad ainda e diagnostico e nao controla o core.
- Nintendo DS segue sem core.
- O licenciamento do core deve ser revisado antes de qualquer distribuicao futura.
- A dependencia `electron` possui advisories conhecidos no `npm audit`; avaliar upgrade em fase propria, pois a correcao indicada e semver-major.

## Validacao Mais Recente

- `npm.cmd run typecheck` passou sem erros durante a revisao da Fase 4.
- `npm.cmd run dev` compilou main/preload, iniciou o Vite renderer em `http://localhost:5173/` e abriu o app Electron em modo desenvolvimento durante a revisao.
- Screenshot atual da interface gerado em `retro-game-raptor-interface-screenshot.png` para validar o layout visual recente.
- A captura confirmou o hero com raptor cyan, player GB/GBC e cards accordion laterais renderizando corretamente.
- A revisao nao encontrou ROMs, BIOS, firmware, links de download, instalador, release ou pacote distribuivel fora das dependencias.
- Ainda recomenda-se testar o canvas com uma ROM local propria `.gb` ou `.gbc` ao retomar.
- Nenhum instalador, release final, `.exe`, `.msi`, `.dmg`, AppImage ou pacote distribuivel deve ser gerado nesta fase.

## Observacao Sobre `out/`

O `electron-vite dev` pode criar uma pasta temporaria `out/` para compilar main/preload em desenvolvimento. Essa pasta nao representa instalador ou pacote distribuivel.

Se quiser limpar depois de testar:

```powershell
Remove-Item -LiteralPath ".\out" -Recurse -Force
```

Antes de remover, confirme que voce esta dentro da pasta do projeto.

## Proximo Trabalho Recomendado

Fase 5:

- Save RAM.
- Save states mais robustos.
- Audio refinado.
- Fullscreen refinado.
- Overlay de desempenho e FPS.
- Filtros visuais.
- Melhor tratamento de erro.
- Persistencia de preferencias do player.

Continuar respeitando os limites do projeto: sem ROMs, BIOS, firmware, links de download, instalador ou release final ate a fase adequada.
