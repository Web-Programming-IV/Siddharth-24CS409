import { useState } from "react";
import { Icon } from "./Icons";
import { BarTrendChart, HydrationRing } from "./Charts";

const QUICK_AMOUNTS = [
  { label: "Small Cup", amount: 150 },
  { label: "Standard Glass", amount: 250 },
  { label: "Bottle", amount: 500 },
  { label: "Large Flask", amount: 750 },
];

export default function WaterTrackerView({
  consumedMl = 0,
  targetMl = 2500,
  waterEntries = [],
  historySeries = [],
  onAddWater,
  onUndoWater,
  onResetWater,
  saving,
}) {
  const [customMl, setCustomMl] = useState("");
  const safeTarget = Math.max(targetMl, 1);
  const remainingMl = Math.max(safeTarget - consumedMl, 0);
  const totalGlasses = Math.max(1, Math.round(safeTarget / 250));
  const filledGlasses = Math.floor(consumedMl / 250);

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    const num = Math.round(Number(customMl));
    if (!Number.isFinite(num) || num < 25 || num > 3000) return;
    onAddWater(num);
    setCustomMl("");
  };

  const chartData = (historySeries || []).slice(-7).map((entry, idx, arr) => ({
    label: new Date(`${entry.date}T00:00:00`).toLocaleDateString("en-US", { weekday: "short" }),
    fullLabel: entry.date,
    value: entry.waterMl || 0,
    highlight: idx === arr.length - 1,
    met: (entry.waterMl || 0) >= safeTarget,
  }));

  return (
    <div className="subpage-stack">
      <div className="water-layout-grid">
        <section className="card water-hero-card">
          <div className="water-hero-inner">
            <HydrationRing consumedMl={consumedMl} targetMl={safeTarget} size={184} />
            <div className="water-hero-meta">
              <span className="pill-tag blue-tag">DAILY HYDRATION</span>
              <h2>{(consumedMl / 1000).toFixed(2)} L logged</h2>
              <p>
                {remainingMl > 0
                  ? `${remainingMl.toLocaleString()} ml remaining to reach your ${(safeTarget / 1000).toFixed(2)} L goal.`
                  : "Awesome! You hit your daily hydration goal today."}
              </p>
              <div className="water-mini-stats">
                <div>
                  <strong>{filledGlasses} / {totalGlasses}</strong>
                  <span>250 ml glasses</span>
                </div>
                <div>
                  <strong>{waterEntries.length}</strong>
                  <span>entries today</span>
                </div>
              </div>
              <div className="water-btn-row">
                <button
                  type="button"
                  className="btn-outline"
                  disabled={consumedMl <= 0 || saving}
                  onClick={onUndoWater}
                >
                  Undo Last
                </button>
                <button
                  type="button"
                  className="btn-ghost danger-ghost"
                  disabled={consumedMl === 0 || saving}
                  onClick={onResetWater}
                >
                  Reset Day
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Quick Add Water</h3>
              <p>Tap a preset or log a custom amount (saved to MongoDB).</p>
            </div>
          </div>

          <div className="water-preset-grid">
            {QUICK_AMOUNTS.map((item) => (
              <button
                type="button"
                key={item.amount}
                className="water-preset-btn"
                disabled={saving}
                onClick={() => onAddWater(item.amount)}
              >
                <span className="preset-icon"><Icon name="droplet" size={20} /></span>
                <strong>+{item.amount} ml</strong>
                <small>{item.label}</small>
              </button>
            ))}
          </div>

          <form className="custom-water-form" onSubmit={handleCustomSubmit}>
            <input
              type="number"
              min="25"
              max="3000"
              step="25"
              placeholder="Custom amount (ml), e.g., 350"
              value={customMl}
              onChange={(e) => setCustomMl(e.target.value)}
            />
            <button type="submit" className="btn-primary" disabled={saving || !customMl}>
              <Icon name="plus" size={16} /> Add
            </button>
          </form>
        </section>
      </div>

      <div className="water-bottom-grid">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>7-Day Hydration Consistency</h3>
              <p>Daily water intake compared to your goal.</p>
            </div>
            <span className="pill-tag blue-tag">WEEKLY TREND</span>
          </div>
          {chartData.length > 0 ? (
            <BarTrendChart
              data={chartData}
              targetValue={safeTarget}
              unit="ml"
              color="#2577B5"
              accentColor="#1D5F92"
              mutedColor="#CBE3F5"
              height={190}
            />
          ) : (
            <div className="empty-inline">Start logging water today to build your 7-day trend chart.</div>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Today&apos;s Log History</h3>
              <p>Timestamped hydration entries</p>
            </div>
            <span className="pill-tag">{waterEntries.length}</span>
          </div>
          {waterEntries.length === 0 ? (
            <div className="empty-inline">
              No water logged yet today. Tap any quick-add button above to start!
            </div>
          ) : (
            <ul className="water-log-list">
              {[...waterEntries].reverse().map((entry, idx) => (
                <li key={entry._id || idx}>
                  <span className="log-dot"><Icon name="droplet" size={14} /></span>
                  <strong>+{entry.amount} ml</strong>
                  <time>
                    {entry.loggedAt
                      ? new Date(entry.loggedAt).toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                        })
                      : "Today"}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
