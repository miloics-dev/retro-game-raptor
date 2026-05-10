# RetroGameRaptor

RetroGameRaptor e um aplicativo desktop local da BlackRaptor Studio para organizar ROMs legais, homebrew ou dumps proprios do usuario e preparar um laboratorio futuro de emulacao retro.

## Status Do Projeto

Fase atual: **Fase 3 - Input, Tela e Preparacao de Core**.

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
- Placeholder visual para a tela futura do jogo.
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
- Opcao para iniciar com a ultima ROM selecionada, sem emular.
- Opcao para confirmar remocao da biblioteca.
- Opcao para mostrar ou ocultar caminhos completos nos cards.
- Mapeamento de teclado para botoes virtuais Game Boy/Game Boy Color.
- Captura de nova tecla por botao e restauracao do mapeamento padrao.
- Aviso visual quando uma tecla ja estava em uso.
- `Input Monitor` com estado ao vivo de Up, Down, Left, Right, A, B, Start e Select.
- Diagnostico basico da Gamepad API, sem mapeamento completo ainda.
- Alternancia de tela cheia via F11 usando API segura Electron/preload.
- Configuracoes de escala, aspect ratio, filtro visual e overlay informativo.
- Placeholder de tela evoluido com ROM selecionada, plataforma, core ausente e botao de execucao indisponivel.
- `coreManager` com stubs de ciclo de vida para futura integracao de core.
- `inputManager` preparado para conectar input virtual a um core futuro.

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
4. O app registra apenas metadados e uma referencia ao caminho local.
5. Use busca, filtros, ordenacao e o painel de detalhes para organizar a biblioteca.

O RetroGameRaptor nao copia ROMs para dentro do projeto e nao executa nenhum jogo nesta fase.

## Como Adicionar Capas Locais

1. Selecione uma ROM da biblioteca.
2. No painel `Detalhes da ROM`, clique em `Escolher capa local`.
3. Escolha uma imagem local `.png`, `.jpg`, `.jpeg` ou `.webp`.
4. A capa e copiada para a pasta local de dados do app em `appData`.

Nenhuma capa e baixada da internet. Nao ha scraping, API externa ou busca online de metadados.

## Como Configurar Controles

1. Abra `Configuracoes`.
2. Entre na aba `Controles`.
3. Clique na tecla atual de um botao virtual.
4. Pressione a nova tecla desejada.
5. Use `Restaurar padrao` para voltar ao mapeamento inicial.

Mapeamento padrao:

- `ArrowUp` -> Up
- `ArrowDown` -> Down
- `ArrowLeft` -> Left
- `ArrowRight` -> Right
- `Z` -> A
- `X` -> B
- `Enter` -> Start
- `ShiftRight` -> Select

## Como Testar O Input Monitor

1. Abra a aba `Controles`.
2. Pressione uma tecla mapeada.
3. O botao virtual correspondente acende no `Input Monitor`.
4. Solte a tecla para o estado voltar a ficar inativo.

Esse monitor e apenas diagnostico de input. Ele ainda nao envia comandos para um core real.

## Como Testar Fullscreen

- Pressione `F11` para alternar entre janela normal e tela cheia.

A acao passa pelo preload e pelo main process do Electron. Nao ha botao visivel de tela cheia na interface.

## Como Testar Gamepad

1. Conecte um controle reconhecido pelo sistema.
2. Abra `Configuracoes` -> `Controles`.
3. O painel `Gamepad API` mostra status conectado/desconectado, nome do controle e botoes pressionados.

Essa base e diagnostica. O mapeamento completo de gamepad fica para fase futura.

## Onde Os Dados Sao Salvos

Os dados ficam no `userData` local do Electron, exibido em `Configuracoes` -> `Dados`.

- Biblioteca: `local-rom-library.json`.
- Configuracoes: `app-settings.json`.
- Capas: pasta `covers` dentro do diretorio local de dados.
- ROMs: nao sao copiadas. O app guarda apenas referencia/metadados do caminho local escolhido pelo usuario.

O app tambem tenta migrar o arquivo legado `recent-rom-library.json` da Fase 1, se ele existir.

## Limitacoes Atuais

- Nenhuma emulacao real.
- Nenhum core de emulacao carregado.
- Nenhuma execucao de ROM.
- Nenhuma CPU, PPU, APU, memoria, cartucho ou renderizacao real.
- Nenhum audio, save RAM, save state ou input conectado a core.
- Gamepad existe apenas como diagnostico basico.
- Metadados sao manuais e locais.
- Exportacao/importacao JSON organiza a biblioteca, mas nao cria pacote distribuivel.

## Avisos

- O projeto nao inclui ROMs.
- O projeto nao inclui BIOS.
- O projeto nao inclui firmware.
- O projeto nao inclui dumps.
- O projeto nao inclui links de download.
- O projeto nao baixa metadados da internet.
- A emulacao ainda nao foi implementada.
- Nao ha instalador nesta fase.
- Nao ha `.exe`, `.msi`, `.dmg`, AppImage ou release final nesta fase.

## Proximas Fases Planejadas

### Fase 4

- Estudar integracao de primeiro core Game Boy/Game Boy Color.
- Criar player real conectado a core.
- Renderizar frames em canvas.
- Enviar input para o core.
- Preparar loop de execucao.

### Fase 5

- Save RAM.
- Save states.
- Audio.
- Pausa/resume reais.
- Reset real.
- Filtros visuais.
- Fullscreen mais refinado.

### Fase 6

- Nintendo DS experimental futuro.
- Avaliacao de complexidade, BIOS/firmware e limitacoes tecnicas.

### Fase Final

- Somente quando o app estiver estavel, preparar build final Electron/instalador.
