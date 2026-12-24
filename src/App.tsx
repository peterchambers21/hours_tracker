import { useState } from 'react';
import { useAppData } from './useAppData';
import { useBackup } from './useBackup';
import HoursView from './components/HoursView';
import ProjectsView from './components/ProjectsView';
import ProgressView from './components/ProgressView';
import DataView from './components/DataView';

const tabs = ['Hours', 'Projects', 'Progress', 'Data'] as const;
type Tab = (typeof tabs)[number];

export default function App() {
  const { data, actions } = useAppData();
  const [tab, setTab] = useState<Tab>('Hours');
  const backup = useBackup(data);
  const [reminderHidden, setReminderHidden] = useState(false);

  return (
    <div className="app">
      <header>
        <h1>Hours Tracker</h1>
      </header>

      {backup.due && !reminderHidden && (
        <div className="card banner">
          <span>
            {backup.lastBackup ? `Your last backup was ${backup.daysSince} days ago.` : 'You haven’t backed up your data yet.'} Your
            data is only on this device.
          </span>
          <div className="row">
            <button onClick={backup.backupNow}>Back up now</button>
            <button className="secondary" onClick={() => setReminderHidden(true)}>
              Later
            </button>
          </div>
        </div>
      )}

      <main>
        {tab === 'Hours' && <HoursView data={data} actions={actions} />}
        {tab === 'Projects' && <ProjectsView data={data} actions={actions} />}
        {tab === 'Progress' && <ProgressView data={data} />}
        {tab === 'Data' && <DataView data={data} actions={actions} backup={backup} />}
      </main>

      <nav className="tabs">
        {tabs.map((t) => (
          <button key={t} className={t === tab ? 'active' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </nav>
    </div>
  );
}
