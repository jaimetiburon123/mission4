import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { teamsQuery } from "../services/teams";
import { LEAGUE_SIZE } from "../schemas/team";
import TeamCard from "./TeamCard";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "casual", label: "Casual" },
  { value: "competitive", label: "Competitive" },
];

export default function TeamList() {
  const [filter, setFilter] = useState("all");
  const { data, isPending, isError, error, isFetching } = useQuery(teamsQuery);

  if (isPending) return <p className="state" role="status">Loading teams… ⚽</p>;

  if (isError)
    return (
      <p className="state state-error" role="alert">
        Couldn't load the teams: {error.message}
      </p>
    );

  const { teams, corrupt } = data;
  // Derived from the data: no extra state needed
  const spotsLeft = Math.max(LEAGUE_SIZE - teams.length, 0);
  const visibleTeams = filter === "all" ? teams : teams.filter((t) => t.level === filter);

  return (
    <>
      <div className="league-meter">
        <p>
          <strong>
            {teams.length} / {LEAGUE_SIZE}
          </strong>{" "}
          teams · {spotsLeft === 0 ? "the league is full" : `${spotsLeft} spots left`}
        </p>
        <progress value={teams.length} max={LEAGUE_SIZE} aria-label="League places taken" />
      </div>

      {corrupt.length > 0 && (
        <div className="corrupt-box" role="alert">
          <p>
            <strong>
              ⚠ {corrupt.length} team{corrupt.length > 1 ? "s" : ""} had corrupt data and{" "}
              {corrupt.length > 1 ? "were" : "was"} hidden
            </strong>{" "}
            (caught by Zod's safeParse):
          </p>
          <ul>
            {corrupt.map((c) => (
              <li key={c.name}>
                “{c.name}” → {c.problems.join(" · ")}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="filters" role="group" aria-label="Filter teams by level">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            className={`filter-btn ${filter === f.value ? "active" : ""}`}
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
        {isFetching && (
          <span className="updating" role="status">
            Updating…
          </span>
        )}
      </div>

      {teams.length === 0 ? (
        <p className="state">No teams registered yet. Be the first one!</p>
      ) : visibleTeams.length === 0 ? (
        <p className="state">No {filter} teams yet.</p>
      ) : (
        <ul className="team-grid">
          {visibleTeams.map((team) => (
            <TeamCard key={team.id} team={team} />
          ))}
        </ul>
      )}
    </>
  );
}
