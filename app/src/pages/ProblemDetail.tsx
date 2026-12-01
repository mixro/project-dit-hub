import { useEffect, useMemo } from "react";
import { projectService } from "../data/projectService";
import { useResource } from "../data/useResource";
import { DecisionBadge } from "../components/Decision";
import { ProgrammeBadge } from "../components/ProgrammeBadge";
import { Chevron } from "../components/Chevron";
import { ErrorPanel, PageSkeleton } from "../components/States";
import { useCore, useDocumentTitle } from "../lib/core";
import { Link } from "../lib/router";
import { track } from "../lib/analytics";

export default function ProblemDetail({ id }: { id: string }) {
  const core = useCore();
  const { state, retry } = useResource(() => projectService.getProblem(id), [id]);
  useEffect(() => { track("problem_opened", { id }); }, [id]);
  const title = state.status === "ready" ? state.data.problem.title : "Problem";
  useDocumentTitle(title, state.status === "ready" ? { description: state.data.problem.description } : {});

  const byYear = useMemo(() => {
    if (state.status !== "ready") return [];
    // Projects arrive oldest first, with undated ones last, so insertion order is the timeline order.
    const m = new Map<string, typeof state.data.projects>();
    for (const p of state.data.projects) {
      const key = p.year !== null ? String(p.year) : "Year not recorded";
      m.set(key, [...(m.get(key) ?? []), p]);
    }
    return [...m.entries()];
  }, [state]);

  if (state.status === "loading") return <PageSkeleton />;
  if (state.status === "error") return <ErrorPanel error={state.error} onRetry={retry} />;
  const { problem, projects } = state.data;

  const yearsWithData = byYear.filter(([y]) => /^\d+$/.test(y)).map(([y]) => y);
  const anchor = (y: string) => `y-${y.replace(/\W+/g, "-").toLowerCase()}`;

  return (
    <article className="detail detail-problem">
      <Link to="/problems" className="back">Problems</Link>
      <h1>{problem.title}</h1>
      <p className="lead">{problem.description}</p>

      <dl className="stats">
        <div><dt>Projects</dt><dd>{problem.projectCount.toLocaleString("en-US")}</dd></div>
        <div><dt>Years</dt><dd>{yearsWithData.length}</dd><span className="stat-note">{yearsWithData.length ? `${yearsWithData[0]}–${yearsWithData[yearsWithData.length - 1]}` : "Not recorded"}{byYear.some(([y]) => !/^\d+$/.test(y)) ? ", some not recorded" : ""}</span></div>
        <div><dt>Areas</dt><dd>{problem.categoryIds.length}</dd><span className="stat-note">{problem.categoryIds.map((c) => core.label("categories", c)).join(", ")}</span></div>
      </dl>

      {problem.topTechnologyIds.length > 0 && (
        <section>
          <h2>Technologies used so far</h2>
          <div className="chips">
            {problem.topTechnologyIds.map((t) => (
              <Link key={t} className="chip" to={`/projects?problem=${problem.id}&tech=${t}`}>{core.label("technologies", t)}</Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="section-head">
          <h2>How students have approached it</h2>
          <Link className="btn-secondary btn-small" to={`/projects?problem=${problem.id}`}>Filter and compare these {projects.length.toLocaleString("en-US")} projects</Link>
        </div>
        <p className="muted">Oldest first. Look for what each project added, and what is still missing.</p>
        {byYear.length > 1 && (
          <nav className="year-jump" aria-label="Jump to year">
            {byYear.map(([year, ps]) => (
              <a key={year} href={`#${anchor(year)}`}>{/^\d+$/.test(year) ? year : "Not recorded"} <span className="count">{ps.length}</span></a>
            ))}
          </nav>
        )}
        {byYear.map(([year, ps]) => (
          <div key={year} className="year-group" id={anchor(year)}>
            <h3 className="year-head">{year} <span className="muted">· {ps.length} {ps.length === 1 ? "project" : "projects"}</span></h3>
            <ul className="glist glinks">
              {ps.map((p) => (
                <li key={p.id}>
                  <Link to={`/projects/${p.id}`} className="glink">
                    <span className="glink-body">
                      <span className="glink-title">{p.title}</span>
                      <span className="glink-meta"><ProgrammeBadge project={p} /> <DecisionBadge decision={p.decision} /></span>
                    </span>
                    <Chevron />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </article>
  );
}
