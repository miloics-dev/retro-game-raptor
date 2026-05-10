import { platformLabels } from '../services/romMetadata';
import type { EmulatorCoreStatus } from '../types/emulator';

interface CoreStatusPanelProps {
  status: EmulatorCoreStatus;
}

export function CoreStatusPanel({ status }: CoreStatusPanelProps) {
  return (
    <section className="panel core-panel" aria-labelledby="core-status-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Runtime</p>
          <h2 id="core-status-title">Status do Projeto/Core</h2>
        </div>
        <span className="status-dot" aria-label="Core nao carregado" />
      </div>

      <dl className="status-list">
        <div>
          <dt>Fase atual</dt>
          <dd>{status.phase}</dd>
        </div>
        <div>
          <dt>Emulacao</dt>
          <dd>Nao implementada</dd>
        </div>
        <div>
          <dt>Core carregado</dt>
          <dd>{status.coreLoadedLabel}</dd>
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
    </section>
  );
}
