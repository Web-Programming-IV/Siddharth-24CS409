import { useState, useRef, useEffect } from "react";
import { Icon } from "../../../Experiment 3 - Building the Frontend with React/web/src/components/Icons";

const STATUS_META = {
  connected: { label: "Live Sync", tone: "live" },
  connecting: { label: "Connecting…", tone: "pending" },
  reconnecting: { label: "Reconnecting…", tone: "pending" },
  error: { label: "Sync Error", tone: "error" },
  offline: { label: "Offline", tone: "offline" },
};

function formatTime(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return "—";
  }
}

export function RealtimeStatusBadge({ realtime }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onClickOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  if (!realtime) return null;
  const meta = STATUS_META[realtime.status] || STATUS_META.offline;
  const sessionText =
    realtime.activeSessions > 1
      ? `${realtime.activeSessions} tabs synced`
      : realtime.isConnected
        ? "Live"
        : meta.label;

  return (
    <div className="rt-badge-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`rt-status-pill rt-tone-${meta.tone}`}
        onClick={() => setOpen((v) => !v)}
        title="WebSocket Real-Time Sync Status"
        aria-expanded={open}
      >
        <span className={`rt-dot rt-dot-${meta.tone}`} aria-hidden="true" />
        <span className="rt-pill-label">{sessionText}</span>
      </button>

      {open && (
        <div className="rt-popover" role="dialog" aria-label="Real-time connection details">
          <div className="rt-popover-head">
            <div>
              <strong>Real-Time WebSocket Sync</strong>
              <small>Socket.IO · {realtime.socketUrl}</small>
            </div>
            <span className={`rt-mini-status rt-tone-${meta.tone}`}>{meta.label}</span>
          </div>

          <div className="rt-meta-grid">
            <div>
              <span>Transport</span>
              <strong>{realtime.isConnected ? realtime.transport : "—"}</strong>
            </div>
            <div>
              <span>Active Tabs</span>
              <strong>{realtime.activeSessions || 0}</strong>
            </div>
            <div className="rt-meta-span">
              <span>Socket ID</span>
              <strong className="rt-mono">{realtime.socketId || "Disconnected"}</strong>
            </div>
          </div>

          {realtime.connectionError && (
            <div className="rt-error-note">
              <Icon name="alert" size={13} />
              <span>{realtime.connectionError}</span>
            </div>
          )}

          <div className="rt-popover-actions">
            <button type="button" className="btn-outline btn-sm" onClick={realtime.requestSyncPing}>
              <Icon name="refresh" size={13} />
              {realtime.isConnected ? "Ping Server" : "Reconnect"}
            </button>
            <span className="rt-last-time">Last sync: {formatTime(realtime.lastSyncedAt)}</span>
          </div>

          <div className="rt-event-list">
            <div className="rt-event-list-title">Recent Live Events</div>
            {realtime.eventLog.length === 0 ? (
              <p className="rt-empty-note">Waiting for live events from MongoDB actions…</p>
            ) : (
              <ul>
                {realtime.eventLog.slice(0, 5).map((ev) => (
                  <li key={ev.id}>
                    <span className={`rt-ev-dot rt-ev-${ev.type}`} />
                    <div className="rt-ev-copy">
                      <strong>{ev.summary}</strong>
                      {ev.detail && <small>{ev.detail}</small>}
                    </div>
                    <time>{formatTime(ev.timestamp)}</time>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function RealtimeFeedCard({ realtime }) {
  if (!realtime) return null;
  const meta = STATUS_META[realtime.status] || STATUS_META.offline;

  return (
    <section className="card rt-feed-card">
      <div className="card-head">
        <div>
          <h3>Live Sync Activity</h3>
          <p>Real-time Socket.IO events persisted to MongoDB Atlas across open sessions.</p>
        </div>
        <div className="rt-feed-right">
          <span className={`rt-status-pill rt-tone-${meta.tone}`}>
            <span className={`rt-dot rt-dot-${meta.tone}`} aria-hidden="true" />
            <span className="rt-pill-label">
              {meta.label}
              {realtime.activeSessions > 0 ? ` · ${realtime.activeSessions} session${realtime.activeSessions > 1 ? "s" : ""}` : ""}
            </span>
          </span>
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={realtime.requestSyncPing}
          >
            <Icon name="refresh" size={13} /> {realtime.isConnected ? "Ping" : "Reconnect"}
          </button>
        </div>
      </div>

      {realtime.eventLog.length === 0 ? (
        <div className="empty-inline">
          Connected and listening for live meal, hydration, weight, grocery, and profile events.
        </div>
      ) : (
        <ul className="rt-feed-list">
          {realtime.eventLog.slice(0, 6).map((ev) => (
            <li key={ev.id} className="rt-feed-row">
              <span className={`rt-ev-badge rt-ev-${ev.type}`}>
                {ev.type === "water" ? (
                  <Icon name="droplet" size={13} />
                ) : ev.type === "meal" ? (
                  <Icon name="utensils" size={13} />
                ) : ev.type === "grocery" ? (
                  <Icon name="cart" size={13} />
                ) : ev.type === "profile" ? (
                  <Icon name="user" size={13} />
                ) : (
                  <Icon name="zap" size={13} />
                )}
              </span>
              <div className="rt-ev-copy">
                <strong>{ev.summary}</strong>
                {ev.detail && <span>{ev.detail}</span>}
              </div>
              <time>{formatTime(ev.timestamp)}</time>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
