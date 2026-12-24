import { useState } from 'react';
import { useAppData } from './useAppData';
import HoursView from './components/HoursView';
import ProjectsView from './components/ProjectsView';
import ProgressView from './components/ProgressView';
import DataView from './components/DataView';

const tabs = ['Hours', 'Projects', 'Progress', 'Data'] as const;
type Tab = (typeof tabs)[number];

export default function App() {
  const { data, actions } = useAppData();
  const [tab, setTab] = useState<Tab>('Hours');

  return (
    <div className="app">
      <header>
        <h1>Hours Tracker</h1>
      </header>

      <main>
        {tab === 'Hours' && <HoursView data={data} actions={actions} />}
        {tab === 'Projects' && <ProjectsView data={data} actions={actions} />}
        {tab === 'Progress' && <ProgressView data={data} />}
        {tab === 'Data' && <DataView data={data} actions={actions} />}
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
