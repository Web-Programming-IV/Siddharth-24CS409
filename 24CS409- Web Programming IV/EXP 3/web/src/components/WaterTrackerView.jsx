export default function WaterTrackerView({
  consumedMl,
  targetMl,
  onAddWater,
  onUndoWater,
  onResetWater,
}) {
  const safeTarget = Math.max(targetMl, 1);
  const progress = Math.min(consumedMl / safeTarget, 1);
  const remainingMl = Math.max(targetMl - consumedMl, 0);

  return (
    <div className="subpage-stack">
      <div className="hero-banner water-hero-banner">
        <div>
          <span className="eyebrow">DAILY HYDRATION</span>
          <h1>{(consumedMl / 1000).toFixed(2)} L / {(targetMl / 1000).toFixed(2)} L</h1>
          <p>{Math.round(progress * 100)}% of your daily water goal completed</p>
        </div>
        <div className="water-hero-progress">
          <div className="water-progress-track">
            <div className="water-progress-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <span>{Math.floor(consumedMl / 250)} glasses logged today</span>
        </div>
      </div>

      <div className="profile-cards-grid">
        <article className="stat-card">
          <div className="stat-top"><span>Consumed Today</span><span className="stat-icon blue">💧</span></div>
          <h2>{(consumedMl / 1000).toFixed(2)} <small>L ({consumedMl} ml)</small></h2>
          <p><span>Each glass</span><b>250 ml</b></p>
        </article>

        <article className="stat-card">
          <div className="stat-top"><span>Remaining Goal</span><span className="stat-icon green">🎯</span></div>
          <h2>{(remainingMl / 1000).toFixed(2)} <small>L ({remainingMl} ml)</small></h2>
          <p><span>Daily target</span><b>{(targetMl / 1000).toFixed(2)} L</b></p>
        </article>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Add Water</h3>
            <p>Each glass adds 250 ml toward your weight-based daily hydration goal.</p>
          </div>
          <div className="water-action-group">
            <button
              type="button"
              className="secondary-btn"
              disabled={consumedMl < 250}
              onClick={onUndoWater}
            >
              Undo 250 ml
            </button>
            <button
              type="button"
              className="secondary-btn"
              disabled={consumedMl === 0}
              onClick={onResetWater}
            >
              Reset
            </button>
          </div>
        </div>

        <div className="water-quick-grid">
          {[1, 2, 3, 4].map((slot) => (
            <div className="water-quick-card" key={slot}>
              <span className="water-drop-icon">💧</span>
              <strong>250 ml</strong>
              <small>Glass #{slot}</small>
              <button type="button" className="primary-btn" onClick={() => onAddWater(250)}>
                + Add
              </button>
            </div>
          ))}
        </div>

        <p className="muted-note">
          Your water target is an approximate daily estimate based on body weight. Adjust it for your activity, climate, and health needs.
        </p>
      </section>
    </div>
  );
}
