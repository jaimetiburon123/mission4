import { z } from "zod";

// Shape of a team as the API (json-server) returns it.
// json-server generates TEXT ids, so the id is a string.
export const teamSchema = z.object({
  id: z.string(),
  teamName: z.string(),
  captain: z.string(),
  email: z.email(),
  players: z.number().int(),
  shirtColour: z.string(),
  matchDays: z.array(z.string()),
  level: z.enum(["casual", "competitive"]),
  phone: z.string().optional(),
  paid: z.boolean(),
});

export const teamListSchema = z.array(teamSchema);
