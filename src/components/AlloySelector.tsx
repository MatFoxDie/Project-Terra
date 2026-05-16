import type { Alloy, MixingAlloy } from "../domain/types";
import { useI18n } from "../i18n";
import { SearchableSelect, type SelectOption } from "./SearchableSelect";

interface Props {
  alloys: Alloy[];
  mixingAlloys: MixingAlloy[];
  selectedId: string;
  onChange: (id: string) => void;
}

export function AlloySelector({ alloys = [], mixingAlloys = [], selectedId, onChange }: Props) {
  const { t, m } = useI18n();
  const safeAlloys = Array.isArray(alloys) ? alloys : [];
  const safeMixing = Array.isArray(mixingAlloys) ? mixingAlloys : [];

  const options: SelectOption[] = [
    ...safeAlloys.map((a) => ({ value: a.id, label: m(a.id, a.name), group: t.calculator.alloysGroup })),
    ...safeMixing.map((a) => ({ value: a.id, label: m(a.id, a.name), group: t.calculator.mixingAlloysGroup })),
  ];

  return (
    <div className="control-group">
      <label>{t.calculator.alloyLabel}</label>
      <SearchableSelect
        id="alloy-select"
        options={options}
        value={selectedId}
        onChange={onChange}
        placeholder={t.calculator.alloyPlaceholder}
      />
    </div>
  );
}
