import { useState, useRef, useEffect } from "react";

export interface SelectOption {
  value: string;
  label: string;
  group?: string;
}

interface Props {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  id?: string;
}

export function SearchableSelect({ options, value, onChange, placeholder = "", id }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedLabel = options.find((o) => o.value === value)?.label ?? "";

  const filtered = search
    ? options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase()))
    : options;

  const groups = buildGroups(filtered);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  useEffect(() => {
    setHighlightIndex(-1);
  }, [search]);

  useEffect(() => {
    if (highlightIndex >= 0 && listRef.current) {
      const item = listRef.current.querySelector(`[data-index="${highlightIndex}"]`);
      item?.scrollIntoView({ block: "nearest" });
    }
  }, [highlightIndex]);

  function handleSelect(val: string) {
    onChange(val);
    setOpen(false);
    setSearch("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && highlightIndex >= 0 && filtered[highlightIndex]) {
      e.preventDefault();
      handleSelect(filtered[highlightIndex].value);
    } else if (e.key === "Escape") {
      setOpen(false);
      setSearch("");
    }
  }

  return (
    <div className="searchable-select" ref={containerRef} id={id}>
      <button
        type="button"
        className="searchable-select-trigger"
        onClick={() => setOpen(!open)}
      >
        <span className={value ? "" : "placeholder"}>
          {value ? selectedLabel : placeholder}
        </span>
        <span className="searchable-select-arrow">&#9662;</span>
      </button>

      {open && (
        <div className="searchable-select-dropdown">
          <input
            ref={inputRef}
            type="text"
            className="searchable-select-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="..."
          />
          <div className="searchable-select-list" ref={listRef}>
            {filtered.length === 0 && (
              <div className="searchable-select-empty">—</div>
            )}
            {groups.map((group) => (
              <div key={group.name ?? "__ungrouped"}>
                {group.name && (
                  <div className="searchable-select-group">{group.name}</div>
                )}
                {group.items.map((opt) => {
                  const idx = filtered.indexOf(opt);
                  return (
                    <div
                      key={opt.value}
                      data-index={idx}
                      className={`searchable-select-option ${opt.value === value ? "selected" : ""} ${idx === highlightIndex ? "highlighted" : ""}`}
                      onMouseEnter={() => setHighlightIndex(idx)}
                      onClick={() => handleSelect(opt.value)}
                    >
                      {opt.label}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function buildGroups(options: SelectOption[]): { name: string | undefined; items: SelectOption[] }[] {
  const groups: { name: string | undefined; items: SelectOption[] }[] = [];
  let current: { name: string | undefined; items: SelectOption[] } | null = null;

  for (const opt of options) {
    if (!current || current.name !== opt.group) {
      current = { name: opt.group, items: [] };
      groups.push(current);
    }
    current.items.push(opt);
  }

  return groups;
}
