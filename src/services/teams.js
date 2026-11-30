import { teamSchema } from "../schemas/team";

// The base URL comes from the .env file (only VITE_ variables reach the client)
const API_URL = import.meta.env.VITE_API_URL;

// Service layer: the ONLY place in the app that knows about the network.
export async function getTeams() {
  const response = await fetch(`${API_URL}/teams`);
  // fetch does NOT reject on 4xx/5xx, so we always check response.ok
  if (!response.ok) {
    throw new Error(`Could not load the teams (HTTP ${response.status})`);
  }
  const raw = await response.json();
  if (!Array.isArray(raw)) {
    throw new Error("The server did not send a list of teams");
  }

  // BONUS: validate EACH team with safeParse. Unlike parse, it does not throw:
  // it returns { success, data, error }, so one corrupt team does not break the whole list.
  const teams = [];
  const corrupt = [];
  for (const item of raw) {
    const result = teamSchema.safeParse(item);
    if (result.success) {
      teams.push(result.data);
    } else {
      corrupt.push({
        name: typeof item?.teamName === "string" ? item.teamName : `id ${item?.id ?? "?"}`,
        problems: result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
      });
    }
  }
  return { teams, corrupt };
}

// Shared query settings: the list AND the form use the same key ["teams"],
// so TanStack Query makes ONE request for both (dedupe) and shares the cache.
export const teamsQuery = {
  queryKey: ["teams"],
  queryFn: getTeams,
  // staleTime: for 30 s the list counts as "fresh" and is not requested again
  // (e.g. when coming back to the tab). Teams do not sign up every second, so
  // asking the server constantly (default 0) is wasted requests. It does NOT delay
  // our own changes: invalidateQueries after a POST/PATCH/DELETE refetches at once.
  staleTime: 30_000,
};

// POST: create a new team on the server
export async function createTeam(newTeam) {
  const response = await fetch(`${API_URL}/teams`, {
    method: "POST",
    headers: { "Content-Type": "application/json" }, // the body is JSON
    body: JSON.stringify({ ...newTeam, paid: false }), // new teams have not paid yet
  });
  if (!response.ok) {
    throw new Error(`The team could not be registered (HTTP ${response.status})`);
  }
  // The server answers with the created team (with its new id): we validate it too
  return teamSchema.parse(await response.json());
}

// PATCH: change only one part of a team (here, mark it as paid)
export async function markTeamAsPaid(id) {
  const response = await fetch(`${API_URL}/teams/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paid: true }),
  });
  if (!response.ok) {
    throw new Error(`The payment could not be saved (HTTP ${response.status})`);
  }
  return teamSchema.parse(await response.json());
}

// DELETE: remove a team from the server
export async function deleteTeam(id) {
  const response = await fetch(`${API_URL}/teams/${id}`, { method: "DELETE" });
  if (!response.ok) {
    throw new Error(`The team could not be deleted (HTTP ${response.status})`);
  }
}
