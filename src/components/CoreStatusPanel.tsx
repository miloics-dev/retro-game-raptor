import { useState } from 'react';
import { platformLabels } from '../services/romMetadata';
import type { EmulatorCoreStatus } from '../types/emulator';

interface CoreStatusPanelProps {
  status: EmulatorCoreStatus;
}

export function CoreStatusPanel({ status }: CoreStatusPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className={`panel core-panel ${isOpen ? 'collapsible-panel-open' : ''}`} aria-labelledby="core-status-title">
      <button className="collapsible-card-toggle" type="button" aria-expanded={isOpen} onClick={() => setIsOpen((current) => !current)}>
        <h2 id="core-status-title">Status do Projeto/Core</h2>
        <span className="collapsible-chevron" aria-hidden="true" />
      </button>

      <div className="collapsible-content" hidden={!isOpen}>
        <dl className="status-list">
          <div>
            <dt>Fase atual</dt>
            <dd>{status.phase}</dd>
          </div>
          <div>
            <dt>Emulacao</dt>
            <dd>{status.emulation === 'experimental' ? 'Experimental GB/GBC' : 'Nao implementada'}</dd>
          </div>
          <div>
            <dt>Core carregado</dt>
            <dd>{status.coreLoadedLabel}</dd>
          </div>
          <div>
            <dt>Estado tecnico</dt>
            <dd>{status.lifecycleState}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{status.message}</dd>
          </div>
        </dl>

        <div className="planned-platforms">
          <p>Plataformas organizaveis</p>
          <ul>
            {status.plannedPlatforms.map((platform) => (
              <li key={platform}>{platformLabels[platform]}</li>
            ))}
          </ul>
        </div>

        <p className="next-phase">{status.nextPhase}</p>
      </div>
    </section>
  );
}
