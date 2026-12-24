export interface SprintFieldValues {
  name: string;
  startDate: string;
  endDate: string;
  goal: string;
}

export const validSprint = (v: SprintFieldValues): boolean => v.name.trim() !== '' && v.endDate >= v.startDate;

interface Props {
  value: SprintFieldValues;
  onChange: (value: SprintFieldValues) => void;
}

/** Name, dates and goal inputs, shared by the New sprint and Edit sprint forms. */
export default function SprintFields({ value, onChange }: Props) {
  const set = (changes: Partial<SprintFieldValues>) => onChange({ ...value, ...changes });

  return (
    <>
      <input placeholder="Name" value={value.name} onChange={(e) => set({ name: e.target.value })} aria-label="Sprint name" required />
      <div className="row">
        <input type="date" value={value.startDate} onChange={(e) => set({ startDate: e.target.value })} aria-label="Start date" />
        <span className="muted">to</span>
        <input type="date" value={value.endDate} min={value.startDate} onChange={(e) => set({ endDate: e.target.value })} aria-label="End date" />
      </div>
      {value.endDate < value.startDate && <div className="error small">The end date must be on or after the start date.</div>}
      <input placeholder="Sprint goal" value={value.goal} onChange={(e) => set({ goal: e.target.value })} aria-label="Sprint goal" />
    </>
  );
}
