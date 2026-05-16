import { useState, useEffect, useMemo } from "react";
import type { Alloy, MixingAlloy, Bar, CauldronResult } from "../domain/types";
import { useI18n } from "../i18n";
import { SearchableSelect, type SelectOption } from "./SearchableSelect";
import { calculateCauldron, calculateCauldronMixing } from "../domain/formulas";

interface Props {
  alloys: Alloy[];
  mixingAlloys: MixingAlloy[];
  bars: Bar[];
}

interface CauldronEntry {
  barId: string;
  name: string;
  amountMb: number;
}

type InputUnit = "mb" | "bars";

export function CauldronMode({ alloys, mixingAlloys, bars }: Props) {
  const { t, m } = useI18n();
  const [selectedAlloyId, setSelectedAlloyId] = useState("");
  const [entries, setEntries] = useState<CauldronEntry[]>([]);
  const [result, setResult] = useState<CauldronResult | null>(null);
  const [error, setError] = useState("");
  const [addBarId, setAddBarId] = useState("");
  const [addAmount, setAddAmount] = useState(1);
  const [inputUnit, setInputUnit] = useState<InputUnit>("bars");

  const selectedAlloy = alloys.find((a) => a.id === selectedAlloyId);
  const selectedMixing = mixingAlloys.find((a) => a.id === selectedAlloyId);

  const alloyOptions: SelectOption[] = useMemo(() => [
    ...alloys.map((a) => ({ value: a.id, label: m(a.id, a.name), group: t.calculator.alloysGroup })),
    ...mixingAlloys.map((a) => ({ value: a.id, label: m(a.id, a.name), group: t.calculator.mixingAlloysGroup })),
  ], [alloys, mixingAlloys, t, m]);

  const barOptions: SelectOption[] = useMemo(() =>
    bars.map((b) => ({ value: b.id, label: m(b.id, b.name) })),
  [bars, m]);

  function toMb(value: number, unit: InputUnit): number {
    return unit === "bars" ? Math.round(value * 144) : value;
  }

  function fromMb(mb: number, unit: InputUnit): number {
    return unit === "bars" ? parseFloat((mb / 144).toFixed(2)) : mb;
  }

  function handleUnitChange(newUnit: InputUnit) {
    const currentMb = toMb(addAmount, inputUnit);
    setInputUnit(newUnit);
    setAddAmount(fromMb(currentMb, newUnit));
  }

  useEffect(() => {
    setEntries([]);
    setResult(null);
    setError("");
  }, [selectedAlloyId]);

  function handleAddEntry() {
    if (!addBarId || addAmount <= 0) return;
    const bar = bars.find((b) => b.id === addBarId);
    if (!bar) return;

    const mb = toMb(addAmount, inputUnit);
    const existing = entries.find((e) => e.barId === addBarId);
    if (existing) {
      setEntries(entries.map((e) =>
        e.barId === addBarId ? { ...e, amountMb: e.amountMb + mb } : e
      ));
    } else {
      setEntries([...entries, { barId: addBarId, name: bar.name, amountMb: mb }]);
    }
    setAddAmount(inputUnit === "bars" ? 1 : 144);
  }

  function handleRemoveEntry(barId: string) {
    setEntries(entries.filter((e) => e.barId !== barId));
    setResult(null);
  }

  function handleUpdateAmount(barId: string, mb: number) {
    setEntries(entries.map((e) => e.barId === barId ? { ...e, amountMb: mb } : e));
    setResult(null);
  }

  function handleAnalyze() {
    if (!selectedAlloyId) {
      setError(t.cauldron.selectAlloyError);
      return;
    }
    if (entries.length === 0) {
      setError(t.cauldron.addMetalError);
      return;
    }

    setError("");
    setResult(null);

    if (selectedAlloy) {
      setResult(calculateCauldron(selectedAlloy, entries));
      return;
    }

    if (selectedMixing) {
      setResult(calculateCauldronMixing(selectedMixing, entries));
      return;
    }

    setError(t.cauldron.selectAlloyError);
  }

  const totalMbInCauldron = entries.reduce((s, e) => s + e.amountMb, 0);

  return (
    <div className="cauldron-mode">
      <div className="cauldron-controls">
        <div className="control-group">
          <label>{t.cauldron.desiredAlloy}</label>
          <SearchableSelect
            id="cauldron-alloy-select"
            options={alloyOptions}
            value={selectedAlloyId}
            onChange={setSelectedAlloyId}
            placeholder={t.cauldron.selectPlaceholder}
          />
        </div>

        {selectedAlloy && (
          <div className="alloy-info">
            <h3>{t.alloyInfo.compositionOf} {m(selectedAlloy.id, selectedAlloy.name)}</h3>
            <div className="components-list">
              {selectedAlloy.components.map((c) => (
                <div key={c.barId} className="component-tag">
                  {m(c.barId, c.name)}
                  <span>{c.minPercent}%–{c.maxPercent}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {selectedMixing && (
          <div className="alloy-info">
            <h3>{t.alloyInfo.compositionOf} {m(selectedMixing.id, selectedMixing.name)} <span className="recipe-badge mixing">Mixing</span></h3>
            <div className="components-list">
              {selectedMixing.components.map((c) => (
                <div key={c.barId} className="component-tag">
                  {m(c.barId, c.name)}
                  <span>{c.parts} {c.parts > 1 ? t.alloyInfo.partsPlural : t.alloyInfo.parts} ({c.percent}%)</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="cauldron-contents">
        <div className="cauldron-contents-header">
          <h3>{t.cauldron.cauldronContents}</h3>
          <div className="unit-toggle">
            <button
              className={`unit-btn ${inputUnit === "mb" ? "active" : ""}`}
              onClick={() => handleUnitChange("mb")}
            >
              {t.cauldron.unitMb}
            </button>
            <button
              className={`unit-btn ${inputUnit === "bars" ? "active" : ""}`}
              onClick={() => handleUnitChange("bars")}
            >
              {t.cauldron.unitBars}
            </button>
          </div>
        </div>

        <div className="cauldron-add-row">
          <SearchableSelect
            options={barOptions}
            value={addBarId}
            onChange={setAddBarId}
            placeholder={t.cauldron.metalPlaceholder}
          />
          <div className="cauldron-add-amount">
            <input
              type="number"
              min={inputUnit === "bars" ? 0.01 : 1}
              step={inputUnit === "bars" ? 0.5 : 1}
              value={addAmount}
              onChange={(e) => setAddAmount(Number(e.target.value))}
            />
            <span className="unit-hint">{inputUnit === "mb" ? "mB" : t.cauldron.barsLabel}</span>
          </div>
          <button className="btn-add" onClick={handleAddEntry} disabled={!addBarId || addAmount <= 0}>
            +
          </button>
        </div>

        {entries.length > 0 && (
          <div className="cauldron-entries">
            {entries.map((entry) => (
              <div key={entry.barId} className="cauldron-entry">
                <span className="entry-name">{m(entry.barId, entry.name)}</span>
                <div className="entry-amount">
                  <input
                    type="number"
                    min={0}
                    step={inputUnit === "bars" ? 0.5 : 1}
                    value={fromMb(entry.amountMb, inputUnit)}
                    onChange={(e) => handleUpdateAmount(entry.barId, toMb(Number(e.target.value), inputUnit))}
                  />
                  <span className="unit-hint">{inputUnit === "mb" ? "mB" : t.cauldron.barsLabel}</span>
                  <span className="bar-equiv">
                    {inputUnit === "mb"
                      ? `(${(entry.amountMb / 144).toFixed(1)} ${t.cauldron.barsLabel})`
                      : `(${entry.amountMb} mB)`
                    }
                  </span>
                </div>
                <button className="btn-remove" onClick={() => handleRemoveEntry(entry.barId)}>
                  ×
                </button>
              </div>
            ))}
            <div className="cauldron-total">
              {t.cauldron.totalLabel} <strong>{totalMbInCauldron} mB</strong> ({(totalMbInCauldron / 144).toFixed(1)} {t.cauldron.barsLabel})
            </div>
          </div>
        )}
      </div>

      <button
        className="btn-calculate"
        onClick={handleAnalyze}
        disabled={!selectedAlloyId || entries.length === 0}
      >
        {t.cauldron.analyzeBtn}
      </button>

      {error && <div className="error-message">{error}</div>}

      {result && <CauldronResultDisplay result={result} bars={bars} />}
    </div>
  );
}

function CauldronResultDisplay({ result, bars }: { result: CauldronResult; bars: Bar[] }) {
  const { t, m } = useI18n();
  const hasDeltas = result.components.some((c) => c.deltaMb > 0);

  function getSuggestionText(): string {
    switch (result.suggestionKey) {
      case "valid":
        return t.cauldron.suggestionValid;
      case "unknown_metals": {
        const names = (result.suggestionParams?.unknownNames ?? [])
          .map((barId) => {
            const bar = bars.find((b) => b.id === barId);
            return m(barId, bar?.name ?? barId);
          })
          .join(", ");
        return t.cauldron.suggestionUnknown
          .replace("{mb}", String(result.suggestionParams?.unknownMb ?? 0))
          .replace("{names}", names);
      }
      case "add_metals":
        return t.cauldron.suggestionAdd;
      default:
        return result.suggestion;
    }
  }

  return (
    <div className="result">
      <div className="result-header">
        <h2>{m(result.alloyId, result.alloyName)}</h2>
        <span className={`result-status ${result.isValid ? "valid" : "invalid"}`}>
          {result.isValid ? t.result.valid : t.result.invalid}
        </span>
      </div>

      <div className="cauldron-suggestion">
        {getSuggestionText()}
      </div>

      <div className="result-summary">
        <div className="summary-card">
          <div className="value">{result.totalMb}</div>
          <div className="label">{t.cauldron.currentMb}</div>
        </div>
        {!result.isValid && (
          <div className="summary-card">
            <div className="value">{result.totalAfterFixMb}</div>
            <div className="label">{t.cauldron.afterFix}</div>
          </div>
        )}
        <div className="summary-card">
          <div className="value">
            {result.isValid ? result.producedBars : result.producedBarsAfterFix}
          </div>
          <div className="label">{t.result.bars}</div>
        </div>
        <div className="summary-card">
          <div className="value">{result.leftoverMb}</div>
          <div className="label">{t.result.leftoverMb}</div>
        </div>
      </div>

      <div className="components-section">
        <h3>{t.result.components}</h3>
        {result.components.map((c) => (
          <div key={c.barId} className={`component-card ${c.deltaMb > 0 ? "needs-fix" : ""}`}>
            <div className="metal-name">{m(c.barId, c.metal)}</div>
            <div className="stat">
              <div className="stat-value">{c.currentMb}</div>
              <div className="stat-label">{t.cauldron.currentMb}</div>
            </div>
            <div className="stat">
              <div className="stat-value">{c.currentPercent}%</div>
              <div className="stat-label">{t.cauldron.currentPercent}</div>
            </div>
            {c.deltaMb > 0 ? (
              <div className="stat delta-add">
                <div className="stat-value">+{c.deltaMb}</div>
                <div className="stat-label">{t.cauldron.addMb}</div>
              </div>
            ) : (
              <div className="stat delta-ok">
                <div className="stat-value">OK</div>
                <div className="stat-label">&nbsp;</div>
              </div>
            )}
            <div className="range">
              <div className="range-text">{c.minPercent}% – {c.maxPercent}%</div>
              <div className="range-bar">
                <div
                  className={`fill ${c.isWithinRange ? "" : "error"}`}
                  style={{
                    width: `${Math.min(Math.max(
                      c.maxPercent > c.minPercent
                        ? ((c.currentPercent - c.minPercent) / (c.maxPercent - c.minPercent)) * 100
                        : 100
                    , 0), 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {hasDeltas && (
        <div className="cauldron-fix-summary">
          <h3>{t.cauldron.fixSummaryTitle}</h3>
          {result.components
            .filter((c) => c.deltaMb > 0)
            .map((c) => (
              <div key={c.barId} className="fix-item">
                <span className="fix-metal">{m(c.barId, c.metal)}</span>
                <span className="fix-amount">+{c.deltaMb} mB</span>
                <span className="fix-bars">({(c.deltaMb / 144).toFixed(2)} {t.cauldron.barsLabel})</span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
