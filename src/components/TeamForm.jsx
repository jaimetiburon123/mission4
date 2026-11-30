import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { teamFormSchema, SHIRT_COLOURS, MATCH_DAYS, LEAGUE_SIZE } from "../schemas/team";
import { createTeam, teamsQuery } from "../services/teams";

const DEFAULT_VALUES = {
  teamName: "",
  captain: "",
  email: "",
  players: 5,
  shirtColour: "",
  matchDays: [], // several checkboxes with the same name -> an array
  level: "casual",
  phone: "",
  acceptsRules: false,
};

// Visual order of the fields: used to focus the FIRST one with an error
const FIELD_ORDER = [
  "teamName", "captain", "email", "players", "shirtColour",
  "matchDays", "level", "phone", "acceptsRules",
];

export default function TeamForm() {
  const queryClient = useQueryClient();
  // Same key as the list -> no extra request (dedupe), just the shared cache
  const { data } = useQuery(teamsQuery);
  const leagueFull = (data?.teams.length ?? 0) >= LEAGUE_SIZE;

  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(teamFormSchema), // Zod decides what is valid
    defaultValues: DEFAULT_VALUES,
  });

  // useMutation: for operations that CHANGE data on the server (here, a POST)
  const mutation = useMutation({
    mutationFn: createTeam,
    onSuccess: () => {
      // Mark ["teams"] as stale -> TanStack Query fetches the list again on its own
      queryClient.invalidateQueries({ queryKey: ["teams"] });
      // Clear the form only when the server confirmed it (not right after mutate:
      // if the request failed, the user would lose everything they typed)
      reset();
    },
  });

  // handleSubmit only calls this when ALL the Zod rules pass
  function onSubmit(data) {
    mutation.mutate(data);
  }

  // Called by handleSubmit when there ARE errors: take the focus to the first wrong field
  function onInvalid(fieldErrors) {
    const firstWrong = FIELD_ORDER.find((name) => fieldErrors[name]);
    if (firstWrong) setFocus(firstWrong);
  }

  // Accessibility props for a field: marks it invalid and links it to its error message
  function a11y(name) {
    return {
      "aria-invalid": errors[name] ? "true" : "false",
      "aria-describedby": errors[name] ? `error-${name}` : undefined,
    };
  }

  return (
    <form className="team-form" onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate>
      <div className="field">
        <label htmlFor="teamName">Team name</label>
        <input id="teamName" {...register("teamName")} {...a11y("teamName")} />
        {errors.teamName && (
          <p id="error-teamName" className="error" role="alert">
            {errors.teamName.message}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="captain">Captain</label>
        <input id="captain" autoComplete="name" {...register("captain")} {...a11y("captain")} />
        {errors.captain && (
          <p id="error-captain" className="error" role="alert">
            {errors.captain.message}
          </p>
        )}
      </div>

      <div className="field">
        <label htmlFor="email">Captain's email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="captain@example.com"
          {...register("email")} {...a11y("email")}
        />
        {errors.email && (
          <p id="error-email" className="error" role="alert">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="players">Players</label>
          <input id="players" type="number" min="5" max="10" {...register("players")} {...a11y("players")} />
          {errors.players && (
          <p id="error-players" className="error" role="alert">
            {errors.players.message}
          </p>
        )}
        </div>

        <div className="field">
          <label htmlFor="shirtColour">Shirt colour</label>
          <select id="shirtColour" {...register("shirtColour")} {...a11y("shirtColour")}>
            <option value="">Choose…</option>
            {SHIRT_COLOURS.map((colour) => (
              <option key={colour} value={colour}>
                {colour}
              </option>
            ))}
          </select>
          {errors.shirtColour && (
          <p id="error-shirtColour" className="error" role="alert">
            {errors.shirtColour.message}
          </p>
        )}
        </div>
      </div>

      <fieldset className="field" aria-describedby={errors.matchDays ? "error-matchDays" : undefined}>
        <legend>Match days</legend>
        <div className="options">
          {MATCH_DAYS.map((day) => (
            <label key={day} className="option">
              <input type="checkbox" value={day} {...register("matchDays")} /> {day}
            </label>
          ))}
        </div>
        {errors.matchDays && (
          <p id="error-matchDays" className="error" role="alert">
            {errors.matchDays.message}
          </p>
        )}
      </fieldset>

      <fieldset className="field" aria-describedby={errors.level ? "error-level" : undefined}>
        <legend>Level</legend>
        <div className="options">
          <label className="option">
            <input type="radio" value="casual" {...register("level")} /> Casual
          </label>
          <label className="option">
            <input type="radio" value="competitive" {...register("level")} /> Competitive
          </label>
        </div>
        {errors.level && (
          <p id="error-level" className="error" role="alert">
            {errors.level.message}
          </p>
        )}
      </fieldset>

      <div className="field">
        <label htmlFor="phone">Phone (required for competitive teams)</label>
        <input id="phone" type="tel" autoComplete="tel" placeholder="612345678" {...register("phone")} {...a11y("phone")} />
        {errors.phone && (
          <p id="error-phone" className="error" role="alert">
            {errors.phone.message}
          </p>
        )}
      </div>

      <div className="field">
        <label className="option option-plain">
          <input type="checkbox" {...register("acceptsRules")} {...a11y("acceptsRules")} /> I accept the league rules
        </label>
        {errors.acceptsRules && (
          <p id="error-acceptsRules" className="error" role="alert">
            {errors.acceptsRules.message}
          </p>
        )}
      </div>

      {leagueFull && (
        <p className="full-notice" role="status">
          The league is full ({LEAGUE_SIZE} teams). Registrations are closed.
        </p>
      )}

      <button className="btn-primary" disabled={mutation.isPending || leagueFull}>
        {mutation.isPending ? "Registering…" : "Register team"}
      </button>

      {mutation.isError && (
        <p className="feedback feedback-error" role="alert">
          {mutation.error.message}
        </p>
      )}
      {mutation.isSuccess && (
        <p className="feedback feedback-success" role="status">
          Team “{mutation.data.teamName}” registered! ⚽
        </p>
      )}
    </form>
  );
}
