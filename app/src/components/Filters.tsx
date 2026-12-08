import { useEffect, useState } from "react";
import type { Facet, ProjectQuery } from "../data/types";
import { useCore } from "../lib/core";
import { decisionLabel } from "./Decision";
import type { Decision } from "../data/types";

export type FilterKey = "programmeIds" | "years" | "decisions" | "categoryIds" | "technologyIds" | "domainIds";

interface Props {
  query: ProjectQuery;
  facets: Record<FilterKey, Facet[]>;
  onToggle: (key: FilterKey, id: string) => void;
  onClear: () => void;
  open: boolean;
  onClose: () => void;
  total: number;
}

// On phones this is a bottom sheet; on wide screens a sidebar. Same component.
// Fewest filters first, with counts, so students see what each choice will give them.
const GROUPS: { key: FilterKey; title: string; limit: number }[] = [
  { key: "programmeIds", title: "Programme", limit: 6 },
  { key: "categoryIds", title: "Area", limit: 14 },
  { key: "years", title: "Year", limit: 10 },
  { key: "decisions", title: "Decision", limit: 6 },
  { key: "technologyIds", title: "Technology", limit: 12 },
  { key: "domainIds", title: "Engineering field", limit: 11 },
];

export function Filters({ query, facets, onToggle, onClear, open, onClose, total }: Props) {
  const core = useCore();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.classList.add("sheet-open");
    return () => { window.removeEventListener("keydown", onKey); document.body.classList.remove("sheet-open"); };
  }, [open, onClose]);

  const label = (key: FilterKey, id: string) => {
    if (key === "programmeIds") return core.label("programmes", id);
    if (key === "years") return id;
    if (key === "decisions") return decisionLabel(id as Decision);
    if (key === "categoryIds") return core.label("categories", id);
    if (key === "technologyIds") return core.label("technologies", id);
    return core.label("domains", id);
  };
  const selected = (key: FilterKey, id: string) => ((query[key] ?? []) as (string | number)[]).map(String).includes(id);

  return (
    <>
      {open && <div className="sheet-backdrop" onClick={onClose} />}
      <aside className={`filters${open ? " open" : ""}`} aria-label="Filters">
        <div className="sheet-grabber" aria-hidden="true" />
        <div className="filters-head">
          <h2>Filters</h2>
          <button className="btn-text" onClick={onClear}>Clear all</button>
        </div>
        <div className="filters-body">
          {GROUPS.map((g) => {
            const sel = facets[g.key].filter((f) => selected(g.key, f.id));
            const rest = facets[g.key].filter((f) => !selected(g.key, f.id));
            const items = g.key === "years"
              ? [...facets.years].sort((a, b) => Number(b.id) - Number(a.id)) // years read best in date order
              : [...sel, ...rest];
            const shown = expanded[g.key] ? items : items.slice(0, g.key === "years" || g.key === "decisions" ? 10 : 6);
            if (!items.length) return null;
            // Programme and Area start open; the rest open on tap. A group with an active filter is always open.
            const startOpen = g.key === "programmeIds" || g.key === "categoryIds" || sel.length > 0;
            const isOpen = openGroups[g.key] ?? startOpen;
            return (
              <details key={g.key} className="fgroup" open={isOpen}
                onToggle={(e) => { const o = e.currentTarget.open; if (o !== isOpen) setOpenGroups({ ...openGroups, [g.key]: o }); }}>
                <summary>
                  <span className="fgroup-title">{g.title}</span>
                  {sel.length > 0 && <span className="fgroup-active">{sel.length} selected</span>}
                  <svg className="chevron" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6Z" fill="currentColor" /></svg>
                </summary>
                {g.key === "years" ? (
                  // Years are short, so they stay compact pills.
                  <div className="chips">
                    {shown.map((f) => (
                      <button key={f.id} className={`chip${selected(g.key, f.id) ? " on" : ""}`} aria-pressed={selected(g.key, f.id)} onClick={() => onToggle(g.key, f.id)}>
                        {label(g.key, f.id)} <span className="count">{f.count}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  // Everything else is a checklist: long names wrap left-aligned, counts line up on the right.
                  <ul className="opts">
                    {shown.map((f) => {
                      const on = selected(g.key, f.id);
                      return (
                        <li key={f.id}>
                          <button className={`opt${on ? " on" : ""}`} aria-pressed={on} onClick={() => onToggle(g.key, f.id)}>
                            <span className="opt-box" aria-hidden="true">{on && <svg viewBox="0 0 24 24" width="14" height="14"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4Z" fill="currentColor" /></svg>}</span>
                            <span className="opt-label">{label(g.key, f.id)}</span>
                            <span className="count">{f.count}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {items.length > shown.length && (
                  <button className="btn-text fgroup-more" onClick={() => setExpanded({ ...expanded, [g.key]: true })}>Show all {items.length}</button>
                )}
              </details>
            );
          })}
        </div>
        <div className="filters-foot">
          <button className="btn btn-block" onClick={onClose}>Show {total.toLocaleString("en-US")} project{total === 1 ? "" : "s"}</button>
        </div>
      </aside>
    </>
  );
}
