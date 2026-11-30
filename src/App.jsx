import TeamForm from "./components/TeamForm";
import TeamList from "./components/TeamList";

export default function App() {
  return (
    <>
      <header className="header">
        <h1 className="logo" aria-label="5 a-side">
          <span className="logo-five">5</span>
          <span className="logo-text">
            A-<span className="logo-s">5</span>IDE
          </span>
        </h1>
        <p className="tagline">Weekend five-a-side league · Team registration</p>
      </header>

      <main className="layout">
        <section aria-labelledby="form-title" className="panel">
          <h2 id="form-title">Register your team</h2>
          <TeamForm />
        </section>

        <section aria-labelledby="teams-title">
          <h2 id="teams-title">Registered teams</h2>
          <TeamList />
        </section>
      </main>

      <footer className="footer">5 a-side · Mission M4 · Web Development I</footer>
    </>
  );
}
