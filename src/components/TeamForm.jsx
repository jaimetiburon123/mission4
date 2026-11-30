import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { teamFormSchema, SHIRT_COLOURS, MATCH_DAYS } from "../schemas/team";
import { createTeam } from "../services/teams";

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

export default function TeamForm() {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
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

  return (
    <form className="team-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="field">
        <label htmlFor="teamName">Team name</label>
        <input id="teamName" {...register("teamName")} />
        {errors.teamName && <p className="error">{errors.teamName.message}</p>}
      </div>

      <div className="field">
        <label htmlFor="captain">Captain</label>
        <input id="captain" autoComplete="name" {...register("captain")} />
        {errors.captain && <p className="error">{errors.captain.message}</p>}
      </div>

      <div className="field">
        <label htmlFor="email">Captain's email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="captain@example.com"
          {...register("email")}
        />
        {errors.email && <p className="error">{errors.email.message}</p>}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="players">Players</label>
          <input id="players" type="number" min="5" max="10" {...register("players")} />
          {errors.players && <p className="error">{errors.players.message}</p>}
        </div>

        <div className="field">
          <label htmlFor="shirtColour">Shirt colour</label>
          <select id="shirtColour" {...register("shirtColour")}>
            <option value="">Choose…</option>
            {SHIRT_COLOURS.map((colour) => (
              <option key={colour} value={colour}>
                {colour}
              </option>
            ))}
          </select>
          {errors.shirtColour && <p className="error">{errors.shirtColour.message}</p>}
        </div>
      </div>

      <fieldset className="field">
        <legend>Match days</legend>
        <div className="options">
          {MATCH_DAYS.map((day) => (
            <label key={day} className="option">
              <input type="checkbox" value={day} {...register("matchDays")} /> {day}
            </label>
          ))}
        </div>
        {errors.matchDays && <p className="error">{errors.matchDays.message}</p>}
      </fieldset>

      <fieldset className="field">
        <legend>Level</legend>
        <div className="options">
          <label className="option">
            <input type="radio" value="casual" {...register("level")} /> Casual
          </label>
          <label className="option">
            <input type="radio" value="competitive" {...register("level")} /> Competitive
          </label>
        </div>
        {errors.level && <p className="error">{errors.level.message}</p>}
      </fieldset>

      <div className="field">
        <label htmlFor="phone">Phone (required for competitive teams)</label>
        <input id="phone" type="tel" autoComplete="tel" placeholder="612345678" {...register("phone")} />
        {errors.phone && <p className="error">{errors.phone.message}</p>}
      </div>

      <div className="field">
        <label className="option option-plain">
          <input type="checkbox" {...register("acceptsRules")} /> I accept the league rules
        </label>
        {errors.acceptsRules && <p className="error">{errors.acceptsRules.message}</p>}
      </div>

      <button className="btn-primary" disabled={mutation.isPending}>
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
