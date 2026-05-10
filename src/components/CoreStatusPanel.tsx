import { platformLabels } from '../emulator/romLoader';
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
          <h2 id="core-status-title">Status do Core</h2>
        </div>
        <span className="status-dot" aria-label={status.loaded ? 'Core carregado' : 'Core nao carregado'} />
      </div>

      <p className="core-message">{status.message}</p>

      <div className="planned-platforms">
        <p>Plataformas planejadas</p>
        <ul>
          {status.plannedPlatforms.map((platform) => (
            <li key={platform}>{platformLabels[platform]}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
