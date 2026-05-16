import type { CalculationMode } from "../domain/types";
import { useI18n } from "../i18n";

interface Props {
  mode: CalculationMode;
  onChange: (mode: CalculationMode) => void;
}

export function ModeSelector({ mode, onChange }: Props) {
  const { t } = useI18n();

  return (
    <div className="control-group">
      <label>{t.calculator.modeLabel}</label>
      <select id="mode-select" value={mode} onChange={(e) => onChange(e.target.value as CalculationMode)}>
        <option value="desired-output">{t.calculator.modeDesired}</option>
        <option value="whole-bars-input">{t.calculator.modeWholeBars}</option>
      </select>
    </div>
  );
}
