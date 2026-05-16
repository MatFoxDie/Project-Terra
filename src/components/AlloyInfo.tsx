import type { Alloy, MixingAlloy } from "../domain/types";
import { useI18n } from "../i18n";

interface Props {
  alloy?: Alloy;
  mixingAlloy?: MixingAlloy;
}

export function AlloyInfo({ alloy, mixingAlloy }: Props) {
  const { t, m } = useI18n();

  if (alloy) {
    return (
      <div className="alloy-info">
        <h3>{t.alloyInfo.compositionOf} {m(alloy.id, alloy.name)}</h3>
        <div className="components-list">
          {alloy.components.map((c) => (
            <div key={c.barId} className="component-tag">
              {m(c.barId, c.name)}
              <span>{c.minPercent}%–{c.maxPercent}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mixingAlloy) {
    return (
      <div className="alloy-info">
        <h3>{t.alloyInfo.compositionOf} {m(mixingAlloy.id, mixingAlloy.name)} <span className="recipe-badge mixing">Mixing</span></h3>
        <div className="components-list">
          {mixingAlloy.components.map((c) => (
            <div key={c.barId} className="component-tag">
              {m(c.barId, c.name)}
              <span>{c.parts} {c.parts > 1 ? t.alloyInfo.partsPlural : t.alloyInfo.parts} ({c.percent}%)</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
