import { memo } from "react";
import type { ProjectSummary } from "../data/types";
import { Link } from "../lib/router";
import { useCore } from "../lib/core";
import { compareStore, useCompare, MAX_COMPARE } from "../lib/compare";
import { DecisionBadge } from "./Decision";
import { ProgrammeBadge } from "./ProgrammeBadge";
import { yearText } from "../lib/format";
import { Highlight } from "./Highlight";

export const ProjectRow = memo(function ProjectRow({ project, query, onOpen }: { project: ProjectSummary; query?: string; onOpen?: () => void }) {
  const core = useCore();
  const selected = useCompare();
  const isSelected = selected.includes(project.id);
  const full = !isSelected && selected.length >= MAX_COMPARE;
  const problem = project.problemIds[0] ? core.problemById.get(project.problemIds[0])?.title : undefined;
  return (
    <li className="row">
      <Link to={`/projects/${project.id}`} className="row-main" onClick={onOpen}>
        <span className="row-title"><Highlight text={project.title} query={query} /></span>
        <span className="row-meta">
          <ProgrammeBadge project={project} />
          <span className="year">{yearText(project)}</span>
          <DecisionBadge decision={project.decision} />
          {problem && <span className="row-problem">{problem}</span>}
        </span>
      </Link>
      <button
        className={`compare-toggle${isSelected ? " on" : ""}`}
        aria-pressed={isSelected}
        disabled={full}
        title={full ? `You can compare up to ${MAX_COMPARE} projects` : isSelected ? "Remove from compare" : "Add to compare"}
        onClick={() => compareStore.toggle(project.id)}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d={isSelected ? "M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4Z" : "M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6Z"} fill="currentColor" />
        </svg>
        <span className="compare-toggle-text">{isSelected ? "Added" : "Compare"}</span>
      </button>
    </li>
  );
});
