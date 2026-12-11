# RetroGameRaptor

RetroGameRaptor e um aplicativo desktop local da BlackRaptor Studio para organizar ROMs legais, homebrew ou dumps proprios do usuario e evoluir como laboratorio de emulacao retro.

## Status Do Projeto

Fase atual: **Fase 4 - Core experimental Game Boy/Game Boy Color**.

O app continua rodando apenas em modo desenvolvimento local. Nao ha instalador, release final ou empacotamento distribuivel nesta fase.

## Funcionalidades Da Fase 1

- Base Electron + React + TypeScript com `electron-vite`.
- Janela principal com titulo `RetroGameRaptor`.
- Interface dark-tech alinhada a identidade visual BlackRaptor Studio.
- Botao `Abrir ROM` com seletor de arquivo local via processo main do Electron.
- Bridge segura com `contextBridge`, `contextIsolation` ativo e `nodeIntegration` desativado.
- Suporte inicial para referencias locais `.gb`, `.gbc` e `.nds`.
- Leitura apenas de metadados basicos.
- Biblioteca persistida em JSON no `userData` local do Electron.
- Stubs modulares para evolucao futura.

## Funcionalidades Da Fase 2

- Biblioteca local com busca, filtros e ordenacao.
- Cards com capa, favorito, plataforma, tamanho, tags e status do arquivo.
- Painel de detalhes da ROM selecionada.
- Edicao local de titulo, plataforma manual, notas, tags, favorito, regiao e origem.
- Capas personalizadas locais `.png`, `.jpg`, `.jpeg` e `.webp`, copiadas para `appData`.
- Verificacao de existencia do arquivo original e marcacao de ROMs ausentes.
- Acao para localizar novamente uma ROM ausente.
- Exportacao e importacao JSON da biblioteca.

## Funcionalidades Da Fase 3

- Area de configuracoes com secoes Geral, Controles, Tela, Dados locais e Sobre.
- Persistencia local de configuracoes em `app-settings.json`.
- Mapeamento de teclado para botoes virtuais Game Boy/Game Boy Color.
- Captura de nova tecla por botao, aviso de conflito e restauracao do mapeamento padrao.
- `Input Monitor` com estado ao vivo de Up, Down, Left, Right, A, B, Start e Select.
- Diagnostico basico da Gamepad API, sem mapeamento completo ainda.
- Alternancia de tela cheia da tela de emulacao via F11.
- Configuracoes de escala, aspect ratio, filtro visual e overlay informativo.

## Funcionalidades Da Fase 4

- Dependencia `wasmboy` adicionada como primeiro core experimental GB/GBC.
- Adapter isolado em `src/emulator/cores/wasmboy/wasmBoyAdapter.ts`.
- `coreManager` atualizado para registrar e controlar o core experimental.
- Player real para `.gb` e `.gbc` com canvas 160x144.
- Controles `Carregar ROM selecionada`, `Play`, `Pause`, `Resume`, `Reset` e `Stop`.
- Leitura segura de bytes da ROM pelo main process, usando ID da biblioteca.
- Renderer continua sem acesso direto a `fs` ou Node.
- `.nds` continua na biblioteca, mas e bloqueado para execucao com mensagem clara.
- Input mapeado da Fase 3 conectado ao core GB/GBC.
- Audio experimental com liga/desliga; refinamento de volume fica para fase futura.
- Status do projeto/core mostra lifecycle do core e core carregado.
- Save RAM/save state ficaram para a Fase 5.

## Como Rodar Em Desenvolvimento

Instale as dependencias:

```bash
npm install
```

Rode o app localmente:

```bash
npm run dev
```

No PowerShell do Windows, use `npm.cmd` se `npm.ps1` estiver bloqueado:

```powershell
npm.cmd run dev
```

Valide TypeScript:

```bash
npm run typecheck
```

Esta fase nao define script de build distribuivel, empacotamento, instalador ou release. A compilacao final do Electron fica reservada para uma fase futura.

## Como Usar A Biblioteca Local

1. Rode o app em modo desenvolvimento.
2. Clique em `Abrir ROM`.
3. Escolha um arquivo local proprio nos formatos `.gb`, `.gbc` ou `.nds`.
4. O app registra metadados e uma referencia ao caminho local.
5. Use busca, filtros, ordenacao e o painel de detalhes para organizar a biblioteca.

O RetroGameRaptor nao copia ROMs para dentro do projeto.

## Como Executar Uma ROM `.gb` Ou `.gbc`

1. Adicione uma ROM local propria `.gb` ou `.gbc` a biblioteca.
2. Selecione a ROM na biblioteca.
3. No player, clique em `Carregar ROM selecionada`.
4. Clique em `Play`.
5. Use `Pause`, `Resume`, `Reset` e `Stop` para controlar o core.

Nintendo DS continua sem core nesta fase. Arquivos `.nds` podem ser organizados na biblioteca, mas nao executam.

## Como Configurar E Testar Input

1. Abra `Configuracoes`.
2. Entre na aba `Controles`.
3. Clique na tecla atual de um botao virtual.
4. Pressione a nova tecla desejada.
5. Use `Restaurar padrao` para voltar ao mapeamento inicial.
6. Abra uma ROM `.gb` ou `.gbc` no player e use as teclas mapeadas.

Mapeamento padrao:

- `ArrowUp` -> Up
- `ArrowDown` -> Down
- `ArrowLeft` -> Left
- `ArrowRight` -> Right
- `Z` -> A
- `X` -> B
- `Enter` -> Start
- `ShiftRight` -> Select

O `Input Monitor` continua mostrando os botoes virtuais pressionados em tempo real.

## Como Testar Audio

1. Deixe `Audio` ligado no player ou em `Configuracoes` -> `Tela`.
2. Carregue uma ROM `.gb` ou `.gbc`.
3. Clique em `Play`, pois o contexto de audio precisa de uma acao do usuario.

Se o ambiente Electron bloquear o contexto de audio, o player exibe erro sem travar a execucao. Controle de volume refinado fica para a Fase 5.

## Save State

Save RAM e save state nao foram implementados nesta fase. A prioridade da Fase 4 foi renderizar `.gb`/`.gbc`, conectar input e manter a arquitetura segura. Persistencia de saves fica para a Fase 5.

## Fullscreen E Gamepad

- Pressione `F11` para alternar tela cheia apenas da tela de emulacao.
- A janela inteira do Electron nao e colocada em tela cheia por esse atalho.
- O diagnostico basico da Gamepad API segue em `Configuracoes` -> `Controles`.
- Gamepad ainda nao esta conectado ao core.

## Onde Os Dados Sao Salvos

Os dados ficam no `userData` local do Electron, exibido em `Configuracoes` -> `Dados`.

- Biblioteca: `local-rom-library.json`.
- Configuracoes: `app-settings.json`.
- Capas: pasta `covers` dentro do diretorio local de dados.
- ROMs: nao sao copiadas. O app guarda apenas referencia/metadados do caminho local escolhido pelo usuario.

O app tambem tenta migrar o arquivo legado `recent-rom-library.json` da Fase 1, se ele existir.

## Limitacoes Atuais

- Core GB/GBC e experimental e usa WasmBoy.
- Compatibilidade pode variar por ROM.
- Audio e experimental e pode depender do ambiente Electron.
- Volume, Save RAM e save states ficam para a Fase 5.
- Nintendo DS nao foi implementado.
- Gamepad segue apenas como diagnostico, sem input conectado ao core.
- Metadados sao manuais e locais.
- Exportacao/importacao JSON organiza a biblioteca, mas nao cria pacote distribuivel.
- O core WasmBoy e distribuido sob GPL-3.0-or-later; por isso o projeto adota a mesma licenca (ver Licenca).

## Avisos

- O projeto nao inclui ROMs.
- O projeto nao inclui BIOS.
- O projeto nao inclui firmware.
- O projeto nao inclui dumps.
- O projeto nao inclui links de download.
- O projeto nao baixa jogos, capas, BIOS, firmware ou ROMs da internet.
- Use apenas ROMs legais, homebrew ou dumps proprios.
- Nao ha instalador nesta fase.
- Nao ha `.exe`, `.msi`, `.dmg`, AppImage ou release final nesta fase.

## Proximas Fases Planejadas

### Fase 5

- Save RAM.
- Save states mais robustos.
- Audio refinado.
- Fullscreen refinado.
- Overlay de desempenho.
- FPS.
- Filtros visuais.
- Melhor tratamento de erro.
- Persistencia de preferencias do player.

### Fase 6

- Melhorias no core GB/GBC.
- Configuracoes avancadas.
- Compatibilidade.
- Testes com homebrews.
- Preparar arquitetura para multiplos cores.

### Fase Futura

- Nintendo DS experimental apenas depois de GB/GBC estar estavel.

### Fase Final

- Somente quando o app estiver maduro, preparar build final Electron/instalador.

## Licenca

[GPL-3.0-or-later](LICENSE). Veja o arquivo `LICENSE` para o texto completo.

Esta licenca foi escolhida porque o projeto usa o core [WasmBoy](https://github.com/torch2424/wasmboy), distribuido sob GPL-3.0-or-later. Como a GPL e copyleft, o RetroGameRaptor como um todo precisa ser distribuido sob a mesma licenca. O codigo-fonte completo deste projeto esta neste repositorio.
