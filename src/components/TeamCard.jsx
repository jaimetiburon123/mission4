import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markTeamAsPaid, deleteTeam } from "../services/teams";

const DAY_LABELS = { friday: "Fri", saturday: "Sat", sunday: "Sun" };

export default function TeamCard({ team }) {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false); // showing "Are you sure?"

  // After any change, the ["teams"] list is stale -> refetch it
  const refreshTeams = () => queryClient.invalidateQueries({ queryKey: ["teams"] });

  const payMutation = useMutation({
    mutationFn: () => markTeamAsPaid(team.id),
    onSuccess: refreshTeams,
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteTeam(team.id),
    onSuccess: refreshTeams,
  });

  const busy = payMutation.isPending || deleteMutation.isPending;
  const error = payMutation.error ?? deleteMutation.error;

  return (
    <li className={`team-card ${busy ? "is-busy" : ""}`}>
      <div className={`shirt shirt-${team.shirtColour}`} aria-hidden="true">
        {team.players}
      </div>
      <div className="team-info">
        <h3>{team.teamName}</h3>
        <p>
          Captain: <strong>{team.captain}</strong>
        </p>
        <p>
          {team.players} players · {team.matchDays.map((d) => DAY_LABELS[d] ?? d).join(", ")}
        </p>
        <p className="badges">
          <span className={`badge badge-${team.level}`}>{team.level}</span>
          <span className={`badge ${team.paid ? "badge-paid" : "badge-unpaid"}`}>
            {team.paid ? "Paid ✅" : "Pending payment"}
          </span>
        </p>

        {confirming ? (
          // Our own confirmation inside the card (instead of the browser's window.confirm)
          <div className="card-actions confirm" role="group" aria-label="Confirm deletion">
            <span>Delete “{team.teamName}”?</span>
            <button
              type="button"
              className="btn-small btn-delete-strong"
              onClick={() => deleteMutation.mutate()}
              disabled={busy}
            >
              {deleteMutation.isPending ? "Deleting…" : "Yes, delete"}
            </button>
            <button
              type="button"
              className="btn-small"
              onClick={() => setConfirming(false)}
              disabled={busy}
              autoFocus // keyboard users land on the safe option
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="card-actions">
            {!team.paid && (
              <button
                type="button"
                className="btn-small btn-pay"
                onClick={() => payMutation.mutate()}
                disabled={busy}
              >
                {payMutation.isPending ? "Saving…" : "Mark as paid ✅"}
              </button>
            )}
            <button
              type="button"
              className="btn-small btn-delete"
              onClick={() => setConfirming(true)}
              disabled={busy}
              aria-label={`Delete ${team.teamName}`}
            >
              Delete 🗑️
            </button>
          </div>
        )}

        {error && (
          <p className="error" role="alert">
            {error.message}
          </p>
        )}
      </div>
    </li>
  );
}
