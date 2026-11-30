import { teamListSchema } from "../schemas/team";

// The base URL comes from the .env file (only VITE_ variables reach the client)
const API_URL = import.meta.env.VITE_API_URL;

// Service layer: the ONLY place in the app that knows about the network.
export async function getTeams() {
  const response = await fetch(`${API_URL}/teams`);
  // fetch does NOT reject on 4xx/5xx, so we always check response.ok
  if (!response.ok) {
    throw new Error(`Could not load the teams (HTTP ${response.status})`);
  }
  // Validate what the server answers before trusting it
  return teamListSchema.parse(await response.json());
}
