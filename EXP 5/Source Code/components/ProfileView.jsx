import { useState } from "react";
import { updateProfile } from "../../../../Experiment 6 - Connecting Frontend with Backend/web/src/api";
import { Icon } from "../../../../Experiment 3 - Building the Frontend with React/web/src/components/Icons";
import { BmiGauge } from "../../../../Experiment 3 - Building the Frontend with React/web/src/components/Charts";
import {
  ACTIVITY_OPTIONS,
  COMMON_ALLERGIES,
  DIET_OPTIONS,
  EXERCISE_OPTIONS,
  GENDER_OPTIONS,
  GOAL_OPTIONS,
  WORKOUT_FREQUENCY_OPTIONS,
  buildProfileFormState,
  calculateQuickBmi,
  validateProfileForm,
} from "../profileUtils";

export default function ProfileView({ currentUser, profileData, nutritionPlan, onProfileUpdated }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(() => buildProfileFormState(profileData, currentUser));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const startEditing = () => {
    setForm(buildProfileFormState(profileData, currentUser));
    setError("");
    setStatusMessage("");
    setEditing(true);
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const toggleAllergyChip = (chip) => {
    const current = form.allergies
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.some((c) => c.toLowerCase() === chip.toLowerCase());
    const next = exists
      ? current.filter((c) => c.toLowerCase() !== chip.toLowerCase())
      : [...current, chip];
    setForm((prev) => ({ ...prev, allergies: next.join(", ") }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const validationError = validateProfileForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError("");
    setStatusMessage("");

    try {
      const token = localStorage.getItem("token");
      const result = await updateProfile(token, {
        ...form,
        name: form.name.trim(),
        age: Number(form.age),
        height: Number(form.height),
        weight: Number(form.weight),
        allergies: form.allergies.trim(),
        dietaryRestrictions: form.dietaryRestrictions.trim(),
      });

      if (!result.success) {
        throw new Error(result.message || "Could not update profile.");
      }

      setEditing(false);
      setStatusMessage("Profile updated! Your nutrition targets, meal plans, and grocery list have been refreshed.");
      await onProfileUpdated(result.user);
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const displayName = profileData?.name || currentUser?.name || "Member";
  const quickBmi = calculateQuickBmi(profileData?.height, profileData?.weight);
  const bmi = nutritionPlan?.bmi ?? quickBmi?.bmi ?? null;
  const bmiCategory = nutritionPlan?.bmiCategory ?? quickBmi?.category ?? "Normal weight";

  return (
    <div className="subpage-stack">
      <section className="page-hero">
        <div className="profile-hero-left">
          <div className="profile-avatar-lg">{displayName.charAt(0).toUpperCase()}</div>
          <div className="page-hero-copy">
            <span className="eyebrow-light">PERSONAL PROFILE</span>
            <h1>{displayName}</h1>
            <p>
              {currentUser?.email} • {profileData?.goal || "Goal not set"} •{" "}
              {profileData?.dietaryPreference || "Vegetarian"}
            </p>
          </div>
        </div>
        {!editing && (
          <button type="button" className="btn-hero-light" onClick={startEditing}>
            <Icon name="edit" size={16} /> Edit Profile
          </button>
        )}
      </section>

      {statusMessage && (
        <div className="alert alert-success">
          <Icon name="checkCircle" size={17} />
          <span>{statusMessage}</span>
        </div>
      )}
      {error && (
        <div className="alert alert-error">
          <Icon name="alert" size={17} />
          <span>{error}</span>
        </div>
      )}

      {editing ? (
        <form className="card" onSubmit={handleSave}>
          <div className="card-head">
            <div>
              <h3>Edit Profile Details</h3>
              <p>Saving recalculates your calories, macros, daily/weekly plans, and grocery list.</p>
            </div>
          </div>

          <div className="form-grid-3">
            <label className="form-field">
              <span>Full Name</span>
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>
            <label className="form-field">
              <span>Age (years)</span>
              <input name="age" type="number" min="18" max="100" value={form.age} onChange={handleChange} required />
            </label>
            <label className="form-field">
              <span>Gender</span>
              <select name="gender" value={form.gender} onChange={handleChange}>
                {GENDER_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label className="form-field">
              <span>Height (cm)</span>
              <input name="height" type="number" min="100" max="250" step="0.1" value={form.height} onChange={handleChange} required />
            </label>
            <label className="form-field">
              <span>Weight (kg)</span>
              <input name="weight" type="number" min="25" max="350" step="0.1" value={form.weight} onChange={handleChange} required />
            </label>
            <label className="form-field">
              <span>Activity Level</span>
              <select name="activityLevel" value={form.activityLevel} onChange={handleChange}>
                {ACTIVITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label} — {o.desc}</option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Exercise Type</span>
              <select name="exercise" value={form.exercise} onChange={handleChange}>
                {EXERCISE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label className="form-field">
              <span>Workout Frequency</span>
              <select name="workoutFrequency" value={form.workoutFrequency} onChange={handleChange}>
                {WORKOUT_FREQUENCY_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
            <label className="form-field">
              <span>Dietary Preference</span>
              <select name="dietaryPreference" value={form.dietaryPreference} onChange={handleChange}>
                {DIET_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
            <label className="form-field">
              <span>Fitness Goal</span>
              <select name="goal" value={form.goal} onChange={handleChange}>
                {GOAL_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
          </div>

          <div style={{ marginTop: 18 }}>
            <span className="field-label-sm">Quick Allergy Filters</span>
            <div className="allergy-chips">
              {COMMON_ALLERGIES.map((chip) => {
                const active = form.allergies.toLowerCase().includes(chip.toLowerCase());
                return (
                  <button
                    type="button"
                    key={chip}
                    className={`chip-toggle ${active ? "active" : ""}`}
                    onClick={() => toggleAllergyChip(chip)}
                  >
                    {active && <Icon name="check" size={13} />}
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="form-grid-2">
            <label className="form-field">
              <span>Food Allergies (Optional)</span>
              <input name="allergies" placeholder="e.g., Peanuts, Dairy, Gluten" value={form.allergies} onChange={handleChange} />
            </label>
            <label className="form-field">
              <span>Dietary Restrictions (Optional)</span>
              <input name="dietaryRestrictions" placeholder="e.g., Low sodium, Lactose-free" value={form.dietaryRestrictions} onChange={handleChange} />
            </label>
          </div>

          <div className="form-actions-row">
            <button type="button" className="btn-outline" onClick={() => setEditing(false)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      ) : (
        <div className="profile-layout-grid">
          <section className="card">
            <div className="card-head">
              <div>
                <h3>Body &amp; Personal Metrics</h3>
                <p>Core details stored in your MongoDB profile</p>
              </div>
              <span className="pill-tag">PERSONAL</span>
            </div>
            <div className="kv-list">
              <div className="kv-row"><span>Full Name</span><strong>{displayName}</strong></div>
              <div className="kv-row"><span>Email</span><strong>{currentUser?.email}</strong></div>
              <div className="kv-row"><span>Age</span><strong>{profileData?.age ? `${profileData.age} years` : "—"}</strong></div>
              <div className="kv-row"><span>Gender</span><strong>{profileData?.gender || "—"}</strong></div>
              <div className="kv-row"><span>Height</span><strong>{profileData?.height ? `${profileData.height} cm` : "—"}</strong></div>
              <div className="kv-row"><span>Weight</span><strong>{profileData?.weight ? `${profileData.weight} kg` : "—"}</strong></div>
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <div>
                <h3>Lifestyle &amp; Preferences</h3>
                <p>Used to personalize meals and calorie targets</p>
              </div>
              <span className="pill-tag">{(profileData?.dietaryPreference || "Vegetarian").toUpperCase()}</span>
            </div>
            <div className="kv-list">
              <div className="kv-row"><span>Activity Level</span><strong>{profileData?.activityLevel || "—"}</strong></div>
              <div className="kv-row"><span>Exercise Type</span><strong>{profileData?.exercise || "—"}</strong></div>
              <div className="kv-row"><span>Workout Frequency</span><strong>{profileData?.workoutFrequency || "3–4 days/week"}</strong></div>
              <div className="kv-row"><span>Fitness Goal</span><strong>{profileData?.goal || "—"}</strong></div>
              <div className="kv-row"><span>Allergies</span><strong>{profileData?.allergies || "None"}</strong></div>
              <div className="kv-row"><span>Dietary Restrictions</span><strong>{profileData?.dietaryRestrictions || "None"}</strong></div>
            </div>
          </section>

          {bmi && (
            <section className="card profile-bmi-card">
              <div className="card-head">
                <div>
                  <h3>BMI &amp; Healthy Weight Range</h3>
                  <p>Calculated from your current height and weight</p>
                </div>
                {nutritionPlan?.healthyWeightRange && (
                  <span className="pill-tag">
                    Ideal: {nutritionPlan.healthyWeightRange.min}–{nutritionPlan.healthyWeightRange.max} kg
                  </span>
                )}
              </div>
              <BmiGauge bmi={bmi} category={bmiCategory} />
            </section>
          )}
        </div>
      )}
    </div>
  );
}
