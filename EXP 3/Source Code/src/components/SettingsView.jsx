import { useState } from "react";
import { changePassword, updateProfile } from "../../../../Experiment 6 - Connecting Frontend with Backend/web/src/api";
import { Icon } from "./Icons";

export default function SettingsView({
  currentUser,
  profileData,
  nutritionPlan,
  dietPlan,
  onSettingsUpdated,
  onLogout,
}) {
  const existingSettings = profileData?.settings || {};
  const [waterGoalOverride, setWaterGoalOverride] = useState(
    existingSettings.dailyWaterGoalMl ? String(existingSettings.dailyWaterGoalMl) : ""
  );
  const [mealReminders, setMealReminders] = useState(existingSettings.mealReminders !== false);
  const [hydrationReminders, setHydrationReminders] = useState(existingSettings.hydrationReminders !== false);
  const [motivationalQuotes, setMotivationalQuotes] = useState(existingSettings.motivationalQuotes !== false);
  const [unitSystem, setUnitSystem] = useState(existingSettings.unitSystem || "metric");

  const [prefMsg, setPrefMsg] = useState("");
  const [prefErr, setPrefErr] = useState("");
  const [prefSaving, setPrefSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setPrefMsg("");
    setPrefErr("");

    let parsedWater = null;
    if (waterGoalOverride.trim()) {
      const val = Number(waterGoalOverride);
      if (!Number.isFinite(val) || val < 1000 || val > 6000) {
        setPrefErr("Custom water goal must be between 1000 ml and 6000 ml.");
        return;
      }
      parsedWater = Math.round(val);
    }

    setPrefSaving(true);
    try {
      const token = localStorage.getItem("token");
      const res = await updateProfile(token, {
        settings: {
          dailyWaterGoalMl: parsedWater,
          mealReminders,
          hydrationReminders,
          motivationalQuotes,
          unitSystem,
        },
      });
      if (!res.success) throw new Error(res.message || "Could not save settings.");
      setPrefMsg("Preferences saved to your account.");
      if (onSettingsUpdated) onSettingsUpdated(res.user);
    } catch (err) {
      setPrefErr(err.message || "Unable to update preferences.");
    } finally {
      setPrefSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");

    if (newPassword.length < 6) {
      setPwErr("New password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwErr("New passwords do not match.");
      return;
    }

    setPwSaving(true);
    try {
      const token = localStorage.getItem("token");
      const res = await changePassword(token, { currentPassword, newPassword });
      if (!res.success) throw new Error(res.message || "Could not update password.");
      setPwMsg("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err) {
      setPwErr(err.message || "Unable to update password.");
    } finally {
      setPwSaving(false);
    }
  };

  const handleExportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: {
        name: profileData?.name || currentUser?.name,
        email: currentUser?.email,
      },
      profile: {
        age: profileData?.age,
        gender: profileData?.gender,
        height: profileData?.height,
        weight: profileData?.weight,
        activityLevel: profileData?.activityLevel,
        goal: profileData?.goal,
        dietaryPreference: profileData?.dietaryPreference,
        allergies: profileData?.allergies,
        dietaryRestrictions: profileData?.dietaryRestrictions,
      },
      nutritionTargets: nutritionPlan,
      dailyMealPlan: dietPlan,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nutriplan-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="subpage-stack">
      <div className="settings-grid">
        {/* Preferences */}
        <section className="card">
          <div className="card-head">
            <div>
              <h3>App &amp; Hydration Preferences</h3>
              <p>Customize reminders, units, and your daily water target.</p>
            </div>
            <span className="pill-tag">MONGODB</span>
          </div>

          {prefMsg && <div className="alert alert-success"><Icon name="checkCircle" size={16} /><span>{prefMsg}</span></div>}
          {prefErr && <div className="alert alert-error"><Icon name="alert" size={16} /><span>{prefErr}</span></div>}

          <form className="settings-form" onSubmit={handleSavePreferences}>
            <label className="form-field">
              <span>Custom Daily Water Target (ml) — leave blank for auto weight-based goal</span>
              <input
                type="number"
                min="1000"
                max="6000"
                step="50"
                placeholder={`Auto (${nutritionPlan?.waterGoalMl || 2400} ml)`}
                value={waterGoalOverride}
                onChange={(e) => setWaterGoalOverride(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Preferred Unit System</span>
              <select value={unitSystem} onChange={(e) => setUnitSystem(e.target.value)}>
                <option value="metric">Metric (cm, kg, ml)</option>
                <option value="imperial">Imperial Display</option>
              </select>
            </label>

            <div className="toggle-list">
              <label className="toggle-row">
                <div>
                  <strong>Meal Schedule Reminders</strong>
                  <span>Highlight upcoming meals on your dashboard.</span>
                </div>
                <input
                  type="checkbox"
                  checked={mealReminders}
                  onChange={(e) => setMealReminders(e.target.checked)}
                />
              </label>

              <label className="toggle-row">
                <div>
                  <strong>Hydration Prompts</strong>
                  <span>Show gentle hydration progress nudges.</span>
                </div>
                <input
                  type="checkbox"
                  checked={hydrationReminders}
                  onChange={(e) => setHydrationReminders(e.target.checked)}
                />
              </label>

              <label className="toggle-row">
                <div>
                  <strong>Daily Motivational Message</strong>
                  <span>Display a wellness quote inside your greeting card.</span>
                </div>
                <input
                  type="checkbox"
                  checked={motivationalQuotes}
                  onChange={(e) => setMotivationalQuotes(e.target.checked)}
                />
              </label>
            </div>

            <button type="submit" className="btn-primary" disabled={prefSaving}>
              {prefSaving ? "Saving..." : "Save Preferences"}
            </button>
          </form>
        </section>

        {/* Security / Change Password */}
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Security &amp; Password</h3>
              <p>Update your account password securely (bcrypt hashed).</p>
            </div>
            <span className="kpi-icon tone-emerald"><Icon name="lock" size={17} /></span>
          </div>

          {pwMsg && <div className="alert alert-success"><Icon name="checkCircle" size={16} /><span>{pwMsg}</span></div>}
          {pwErr && <div className="alert alert-error"><Icon name="alert" size={16} /><span>{pwErr}</span></div>}

          <form className="settings-form" onSubmit={handleChangePassword}>
            <label className="form-field">
              <span>Current Password</span>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </label>
            <label className="form-field">
              <span>New Password</span>
              <input
                type="password"
                minLength={6}
                placeholder="Minimum 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </label>
            <label className="form-field">
              <span>Confirm New Password</span>
              <input
                type="password"
                minLength={6}
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                required
              />
            </label>
            <button type="submit" className="btn-primary" disabled={pwSaving}>
              {pwSaving ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>
      </div>

      {/* Data & Session */}
      <section className="card settings-footer-card">
        <div>
          <h3>Data Export &amp; Session</h3>
          <p>Download a JSON backup of your profile and nutrition plan, or sign out of this browser.</p>
        </div>
        <div className="settings-footer-actions">
          <button type="button" className="btn-outline" onClick={handleExportData}>
            <Icon name="download" size={16} /> Export Plan (JSON)
          </button>
          <button type="button" className="btn-danger" onClick={onLogout}>
            <Icon name="logout" size={16} /> Logout
          </button>
        </div>
      </section>
    </div>
  );
}
