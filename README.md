# RetroGameRaptor

RetroGameRaptor e um aplicativo desktop local da BlackRaptor Studio para organizar ROMs legais, homebrew ou dumps proprios do usuario e preparar um laboratorio futuro de emulacao retro.

## Escopo Da Fase 1

- Base Electron + React + TypeScript em modo desenvolvimento local.
- Janela principal com titulo `RetroGameRaptor`.
- Interface inicial dark-tech alinhada a identidade visual BlackRaptor Studio.
- Botao `Abrir ROM` com seletor de arquivo local via processo main do Electron.
- Bridge segura com `contextBridge`, `contextIsolation` ativo e `nodeIntegration` desativado.
- Suporte inicial para referencias locais `.gb`, `.gbc` e `.nds`.
- Leitura apenas de metadados basicos: nome, caminho, extensao, tamanho, data de adicao e plataforma inferida.
- Biblioteca recente persistida em JSON no `userData` local do Electron.
- Remocao de itens da biblioteca recente.
- Placeholder visual para a tela futura do jogo.
- Stubs modulares para evolucao futura de core, loader, saves e input.

## O Que Nao Esta Incluido

- Nenhuma emulacao real.
- Nenhum core de emulacao.
- Nenhuma execucao de ROM.
- Nenhuma ROM, BIOS, firmware, dump ou link de download.
- Nenhum instalador.
- Nenhum `.exe`, `.msi`, `.dmg`, AppImage ou build distribuivel.
- Nenhum fluxo de release, publicacao automatica ou empacotamento final.

## Como Rodar Em Desenvolvimento

Instale as dependencias:

```bash
npm install
```

Rode o app localmente:

```bash
npm run dev
```

Valide TypeScript:

```bash
npm run typecheck
```

Esta fase nao define script de build distribuivel, empacotamento, instalador ou release. A compilacao final do Electron fica reservada para uma fase futura.

## Avisos

Este projeto nao inclui ROMs, BIOS, firmware, dumps ou links de download. O app apenas permite que o usuario selecione arquivos locais do proprio computador.

A emulacao ainda nao foi implementada. A area `Game Screen Placeholder` existe apenas para reservar a interface da fase futura.

Nao ha instalador nesta fase. A compilacao e o empacotamento final do Electron ficam reservados para uma fase futura, quando o aplicativo estiver estavel.

## Proximas Fases Planejadas

### Fase 2

- Melhorar biblioteca local.
- Metadados manuais.
- Capa personalizada.
- Filtros por plataforma.
- Configuracoes de input.

### Fase 3

- Estudar integracao de core Game Boy/Game Boy Color.
- Implementar ou integrar primeiro core experimental.
- Renderizar tela real.
- Capturar input.

### Fase 4

- Save RAM.
- Save states.
- Audio.
- Fullscreen.
- Controles/gamepad.

### Fase 5

- Testes com Nintendo DS como modulo experimental futuro.

### Fase 6

- Somente quando o app estiver estavel, preparar build final Electron/instalador.
