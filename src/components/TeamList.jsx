import { useQuery } from "@tanstack/react-query";
import { getTeams } from "../services/teams";
import TeamCard from "./TeamCard";

export default function TeamList() {
  const { data, isPending, isError, error, isFetching } = useQuery({
    queryKey: ["teams"], // unique identifier of this data in the cache
    queryFn: getTeams,
  });

  if (isPending) return <p className="state" role="status">Loading teams… ⚽</p>;

  if (isError)
    return (
      <p className="state state-error" role="alert">
        Couldn't load the teams: {error.message}
      </p>
    );

  if (data.length === 0)
    return <p className="state">No teams registered yet. Be the first one!</p>;

  return (
    <>
      {isFetching && <p className="updating" role="status">Updating…</p>}
      <ul className="team-grid">
        {data.map((team) => (
          <TeamCard key={team.id} team={team} />
        ))}
      </ul>
    </>
  );
}
