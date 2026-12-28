import { Check } from 'lucide-react';
import { BLOOD_GROUPS } from '../data/mockData';

export function GlossySwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`gloss-switch ${checked ? 'on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="gloss-switch-thumb" />
    </button>
  );
}

export function BloodGroupSelector({ value, onChange, allowClear = false }) {
  const handleSelect = (group) => {
    if (allowClear && value === group) {
      onChange('');
    } else {
      onChange(group);
    }
  };

  return (
    <div className="blood-group-grid" role="group" aria-label="Select blood group">
      {BLOOD_GROUPS.map((group) => {
        const selected = value === group;
        return (
          <button
            key={group}
            type="button"
            className={`blood-chip ${selected ? 'selected' : ''}`}
            onClick={() => handleSelect(group)}
            aria-pressed={selected}
          >
            {group}
            {selected && (
              <span className="blood-chip-check" aria-hidden="true">
                <Check size={13} strokeWidth={3.5} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
