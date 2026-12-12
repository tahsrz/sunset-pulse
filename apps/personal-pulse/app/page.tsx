export default function PersonalLabHome() {
  return (
    <main className="page">
      <div className="eyebrow">SUNSET PULSE · PERSONAL LAB</div>
      <h1>A small space for experiments.</h1>
      <p className="intro">
        Games, creative experiments, and things I’m learning.
      </p>
      <section className="status" aria-labelledby="status-title">
        <span className="status-mark" aria-hidden="true" />
        <div>
          <h2 id="status-title">Start with a game</h2>
          <p>Take a quiet break with a chess match against Jamie.</p>
        </div>
      </section>
      <a className="experiment-link" href="/play/chess">Play a local chess match <span aria-hidden="true">→</span></a>
      <footer>Made by Taz · Personal projects</footer>
    </main>
  );
}
