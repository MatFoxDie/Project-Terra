import type { CalculationResult } from "../domain/types";
import { useI18n } from "../i18n";

interface Props {
  result: CalculationResult;
}

export function ResultDisplay({ result }: Props) {
  const { t, m } = useI18n();
  const isMixing = result.recipeType === "mixing";

  return (
    <div className="result">
      <div className="result-header">
        <h2>
          {m(result.alloyId, result.alloyName)}
          {isMixing && <span className="recipe-badge mixing">Mixing</span>}
        </h2>
        <span className={`result-status ${result.isValid ? "valid" : "invalid"}`}>
          {result.isValid ? t.result.valid : t.result.invalid}
        </span>
      </div>

      <div className="result-summary">
        <div className="summary-card">
          <div className="value">{result.totalMb}</div>
          <div className="label">{t.result.totalMb}</div>
        </div>
        <div className="summary-card">
          <div className="value">{result.producedBars}</div>
          <div className="label">{t.result.bars}</div>
        </div>
        <div className="summary-card">
          <div className="value">{result.leftoverMb}</div>
          <div className="label">{t.result.leftoverMb}</div>
        </div>
      </div>

      {result.errors.length > 0 && (
        <div className="error-message">
          {result.errors.map((e, i) => <div key={i}>{e}</div>)}
        </div>
      )}

      {result.components.length > 0 && (
        <div className="components-section">
          <h3>{t.result.components}</h3>
          {result.components.map((c) => {
            const rangeSize = c.maxPercent - c.minPercent;
            const position = rangeSize > 0
              ? ((c.percentUsed - c.minPercent) / rangeSize) * 100
              : 100;
            const fillClass = c.isWithinRange ? "" : "error";

            return (
              <div key={c.barId} className="component-card">
                <div className="metal-name">{m(c.barId, c.metal)}</div>
                <div className="stat">
                  <div className="stat-value">{c.percentUsed}%</div>
                  <div className="stat-label">{t.result.used}</div>
                </div>
                <div className="stat">
                  <div className="stat-value">{c.amountMb}</div>
                  <div className="stat-label">mB</div>
                </div>
                <div className="stat">
                  <div className="stat-value">{c.amountBars}</div>
                  <div className="stat-label">{t.result.bars}</div>
                </div>
                <div className="range">
                  <div className="range-text">{c.minPercent}% – {c.maxPercent}%</div>
                  <div className="range-bar">
                    <div
                      className={`fill ${fillClass}`}
                      style={{ width: `${Math.min(Math.max(position, 0), 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {result.mixingComponents.length > 0 && (
        <div className="components-section">
          <h3>{t.result.componentsMixing}</h3>
          {result.mixingComponents.map((c) => (
            <div key={c.barId} className="component-card">
              <div className="metal-name">{m(c.barId, c.metal)}</div>
              <div className="stat">
                <div className="stat-value">{c.parts}</div>
                <div className="stat-label">{t.result.parts}</div>
              </div>
              <div className="stat">
                <div className="stat-value">{c.percent}%</div>
                <div className="stat-label">{t.result.proportion}</div>
              </div>
              <div className="stat">
                <div className="stat-value">{c.amountMb}</div>
                <div className="stat-label">mB</div>
              </div>
              <div className="stat">
                <div className="stat-value">{c.amountBars}</div>
                <div className="stat-label">{t.result.bars}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
