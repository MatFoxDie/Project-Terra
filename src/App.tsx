import { useState } from "react";
import type { Alloy, MixingAlloy, Bar, CalculationResult, CalculationMode, AlloysConfig } from "./domain/types";
import { useI18n } from "./i18n";
import { AlloySelector } from "./components/AlloySelector";
import { ModeSelector } from "./components/ModeSelector";
import { AlloyInfo } from "./components/AlloyInfo";
import { ResultDisplay } from "./components/ResultDisplay";
import { CauldronMode } from "./components/CauldronMode";
import { LanguageSelector } from "./components/LanguageSelector";
import {
  calculateByDesiredOutput,
  calculateByWholeBars,
  calculateMixingByDesiredOutput,
  calculateMixingByWholeBars,
} from "./domain/formulas";
import alloysConfig from "./data/alloys.json";
import "./styles/global.css";
import "./styles/App.css";

type AppMode = "calculator" | "cauldron";
const config = alloysConfig as AlloysConfig;

export function App() {
  const { t } = useI18n();
  const [appMode, setAppMode] = useState<AppMode>("calculator");
  const [alloys] = useState<Alloy[]>(config.alloys);
  const [mixingAlloys] = useState<MixingAlloy[]>(config.mixingAlloys);
  const [bars] = useState<Bar[]>(config.bars);
  const [selectedAlloyId, setSelectedAlloyId] = useState("");
  const [mode, setMode] = useState<CalculationMode>("desired-output");
  const [desiredBars, setDesiredBars] = useState(10);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedAlloy = alloys.find((a) => a.id === selectedAlloyId);
  const selectedMixing = mixingAlloys.find((a) => a.id === selectedAlloyId);

  function handleAlloyChange(id: string) {
    setSelectedAlloyId(id);
    setResult(null);
    setError("");
  }

  function handleCalculate() {
    if (!selectedAlloyId) {
      setError(t.calculator.selectAlloyError);
      return;
    }

    setError("");
    setResult(null);
    setLoading(true);

    if (selectedAlloy) {
      setResult(
        mode === "desired-output"
          ? calculateByDesiredOutput(selectedAlloy, desiredBars)
          : calculateByWholeBars(selectedAlloy)
      );
    } else if (selectedMixing) {
      setResult(
        mode === "desired-output"
          ? calculateMixingByDesiredOutput(selectedMixing, desiredBars)
          : calculateMixingByWholeBars(selectedMixing)
      );
    }

    setLoading(false);
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-top">
          <h1>Projeto <span>Terra</span></h1>
          <LanguageSelector />
        </div>
        <p>{t.header.subtitle}</p>
      </header>

      <div className="mode-tabs">
        <button
          className={`mode-tab ${appMode === "calculator" ? "active" : ""}`}
          onClick={() => setAppMode("calculator")}
        >
          {t.tabs.calculator}
        </button>
        <button
          className={`mode-tab ${appMode === "cauldron" ? "active" : ""}`}
          onClick={() => setAppMode("cauldron")}
        >
          {t.tabs.cauldron}
        </button>
      </div>

      {appMode === "calculator" && (
        <>
          <div className="controls">
            <AlloySelector
              alloys={alloys}
              mixingAlloys={mixingAlloys}
              selectedId={selectedAlloyId}
              onChange={handleAlloyChange}
            />
            <ModeSelector mode={mode} onChange={setMode} />

            {mode === "desired-output" && (
              <div className="control-group">
                <label>{t.calculator.desiredBarsLabel}</label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={desiredBars}
                  onChange={(e) => setDesiredBars(Number(e.target.value))}
                />
              </div>
            )}

            <button
              className="btn-calculate"
              onClick={handleCalculate}
              disabled={!selectedAlloyId || loading}
            >
              {loading ? t.calculator.calculating : t.calculator.calculateBtn}
            </button>
          </div>

          {(selectedAlloy || selectedMixing) && !result && (
            <AlloyInfo alloy={selectedAlloy} mixingAlloy={selectedMixing} />
          )}

          {error && <div className="error-message">{error}</div>}

          {result && <ResultDisplay result={result} />}
        </>
      )}

      {appMode === "cauldron" && (
        <CauldronMode alloys={alloys} mixingAlloys={mixingAlloys} bars={bars} />
      )}
    </div>
  );
}
