const DAY_LABELS = { friday: "Fri", saturday: "Sat", sunday: "Sun" };

export default function TeamCard({ team }) {
  return (
    <li className="team-card">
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
      </div>
    </li>
  );
}
