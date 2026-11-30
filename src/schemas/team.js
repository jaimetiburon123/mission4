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


// ---------------------------------------------------------------
// Form schema: the single source of truth for the registration form.
// Every rule and every error message lives here, not in the components.
// ---------------------------------------------------------------
// Maximum number of teams the league accepts
export const LEAGUE_SIZE = 8;

export const SHIRT_COLOURS = ["white", "black", "red", "blue", "green", "yellow"];
export const MATCH_DAYS = ["friday", "saturday", "sunday"];
export const LEVELS = ["casual", "competitive"];

export const teamFormSchema = z
  .object({
    teamName: z
      .string()
      .trim()
      .min(3, "The team name needs at least 3 characters")
      .max(25, "The team name can have at most 25 characters"),
    captain: z.string().trim().min(2, "Tell us the captain's name"),
    email: z.email("That email doesn't look valid"),
    // HTML inputs always give text: z.coerce turns "6" into 6 before checking
    players: z.coerce
      .number({ error: "Write the number of players" })
      .int("Players must be a whole number")
      .min(5, "A five-a-side team needs at least 5 players")
      .max(10, "A squad can have at most 10 players"),
    shirtColour: z.enum(SHIRT_COLOURS, { error: "Choose a shirt colour" }),
    matchDays: z
      .array(z.enum(MATCH_DAYS))
      .min(1, "Pick at least one match day"),
    level: z.enum(LEVELS, { error: "Choose a level" }),
    phone: z
      .string()
      .trim()
      .regex(/^(\d{9})?$/, "The phone number must have 9 digits"),
    acceptsRules: z.literal(true, { error: "You must accept the league rules" }),
  })
  // Cross-field rule: competitive teams must leave a phone number
  .refine((data) => data.level !== "competitive" || data.phone !== "", {
    error: "Competitive teams must give a phone number",
    path: ["phone"], // the error is attached to the phone field
  });
