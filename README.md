# RetroGameRaptor

RetroGameRaptor e um aplicativo desktop local da BlackRaptor Studio para organizar ROMs legais, homebrew ou dumps proprios do usuario e preparar um laboratorio futuro de emulacao retro.

## Status Do Projeto

Fase atual: **Fase 2 - Biblioteca Local**.

O app continua rodando apenas em modo desenvolvimento local. Nao ha instalador, release final ou empacotamento distribuivel nesta fase.

## Funcionalidades Da Fase 1

- Base Electron + React + TypeScript com `electron-vite`.
- Janela principal com titulo `RetroGameRaptor`.
- Interface inicial dark-tech alinhada a identidade visual BlackRaptor Studio.
- Botao `Abrir ROM` com seletor de arquivo local via processo main do Electron.
- Bridge segura com `contextBridge`, `contextIsolation` ativo e `nodeIntegration` desativado.
- Suporte inicial para referencias locais `.gb`, `.gbc` e `.nds`.
- Leitura apenas de metadados basicos.
- Biblioteca persistida em JSON no `userData` local do Electron.
- Placeholder visual para a tela futura do jogo.
- Stubs modulares para evolucao futura de core, loader, saves e input.

## Funcionalidades Adicionadas Na Fase 2

- Biblioteca local mais completa, migrando dados antigos da Fase 1 quando disponiveis.
- Busca por nome, titulo personalizado, plataforma, notas e tags.
- Filtros por plataforma, favoritos, arquivos ausentes e itens recentes.
- Ordenacao por data de adicao, nome, plataforma e tamanho.
- Cards com capa, favorito, plataforma, tamanho, tags e status do arquivo.
- Painel de detalhes da ROM selecionada.
- Edicao local de titulo personalizado, plataforma manual, notas, tags, favorito, regiao e origem.
- Capas personalizadas locais nos formatos `.png`, `.jpg`, `.jpeg` e `.webp`.
- Copia segura das capas para uma pasta local em `appData`.
- Verificacao de existencia do arquivo original.
- Marcacao visual de ROMs ausentes ou movidas.
- Acao para localizar novamente uma ROM ausente.
- Painel de status do projeto/core deixando claro que emulacao ainda nao existe.
- Painel inicial de configuracoes com diretorios locais, exportacao e importacao JSON.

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

## Como Adicionar ROMs Locais

1. Rode o app em modo desenvolvimento.
2. Clique em `Abrir ROM`.
3. Escolha um arquivo local proprio nos formatos `.gb`, `.gbc` ou `.nds`.
4. O app registra apenas metadados e uma referencia ao caminho local.

O RetroGameRaptor nao copia ROMs para dentro do projeto e nao executa nenhum jogo nesta fase.

## Como Adicionar Capas Locais

1. Selecione uma ROM da biblioteca.
2. No painel `Detalhes da ROM`, clique em `Escolher capa local`.
3. Escolha uma imagem local `.png`, `.jpg`, `.jpeg` ou `.webp`.
4. A capa e copiada para a pasta local de dados do app em `appData`.

Nenhuma capa e baixada da internet. Nao ha scraping, API externa ou busca online de metadados.

## Onde Os Dados Sao Salvos

Os dados ficam no `userData` local do Electron, exibido no painel `Configuracoes`.

- Biblioteca: `local-rom-library.json`.
- Capas: pasta `covers` dentro do diretorio local de dados.
- ROMs: nao sao copiadas. O app guarda apenas a referencia/metadados do caminho local escolhido pelo usuario.

O app tambem tenta migrar o arquivo legado `recent-rom-library.json` da Fase 1, se ele existir.

## Limitacoes Atuais

- Nenhuma emulacao real.
- Nenhum core de emulacao.
- Nenhuma execucao de ROM.
- Nenhum audio, input conectado ao core, save state ou fullscreen.
- Metadados sao manuais e locais.
- Exportacao/importacao JSON organiza a biblioteca, mas nao transforma o app em pacote distribuivel.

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

### Fase 3

- Configuracoes de input.
- Mapeamento de teclado.
- Preparacao para gamepad.
- Estrutura de tela cheia.
- Preparacao para core Game Boy/Game Boy Color.

### Fase 4

- Estudo/integracao de primeiro core Game Boy/Game Boy Color.
- Renderizacao real de tela.
- Input conectado ao core.
- Timing basico.

### Fase 5

- Saves.
- Save states.
- Audio.
- Filtros visuais.
- Fullscreen.

### Fase 6

- Nintendo DS experimental futuro.

### Fase Final

- Somente quando o app estiver estavel, preparar build final Electron/instalador.
