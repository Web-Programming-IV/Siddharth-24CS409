import { useState } from "react";
import { updateProfile } from "../../../../Experiment 6 - Connecting Frontend with Backend/web/src/api";
import {
  ACTIVITY_OPTIONS,
  DIET_OPTIONS,
  EXERCISE_OPTIONS,
  GENDER_OPTIONS,
  GOAL_OPTIONS,
  buildProfileFormState,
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
      });

      if (!result.success) {
        throw new Error(result.message || "Could not update profile.");
      }

      setEditing(false);
      setStatusMessage("Profile updated and nutrition plans refreshed.");
      await onProfileUpdated(result.user);
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const bmiValue = nutritionPlan?.bmi ?? (
    profileData?.weight && profileData?.height
      ? Number((profileData.weight / Math.pow(profileData.height / 100, 2)).toFixed(1))
      : null
  );

  return (
    <div className="subpage-stack">
      <div className="hero-banner">
        <div>
          <span className="eyebrow">PERSONAL ACCOUNT</span>
          <h1>{profileData?.name || currentUser.name}</h1>
          <p>{currentUser.email} • Manage your body metrics, preferences and fitness goals.</p>
        </div>
        {!editing && (
          <button type="button" className="primary-btn-light" onClick={startEditing}>
            Edit Profile
          </button>
        )}
      </div>

      {statusMessage && <div className="banner-success">{statusMessage}</div>}
      {error && <div className="banner-error">{error}</div>}

      {editing ? (
        <form className="panel profile-form" onSubmit={handleSave}>
          <div className="panel-heading">
            <div>
              <h3>Update Personal Details</h3>
              <p>Changes will immediately recalculate your nutrition and meal plans.</p>
            </div>
          </div>

          <div className="form-grid">
            <label className="field-group">
              <span>Full Name</span>
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>

            <label className="field-group">
              <span>Age</span>
              <input
                name="age"
                type="number"
                min="18"
                max="100"
                value={form.age}
                onChange={handleChange}
                required
              />
            </label>

            <label className="field-group">
              <span>Gender</span>
              <select name="gender" value={form.gender} onChange={handleChange}>
                {GENDER_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>

            <label className="field-group">
              <span>Height (cm)</span>
              <input
                name="height"
                type="number"
                min="100"
                max="250"
                step="0.1"
                value={form.height}
                onChange={handleChange}
                required
              />
            </label>

            <label className="field-group">
              <span>Weight (kg)</span>
              <input
                name="weight"
                type="number"
                min="25"
                max="350"
                step="0.1"
                value={form.weight}
                onChange={handleChange}
                required
              />
            </label>

            <label className="field-group">
              <span>Activity Level</span>
              <select name="activityLevel" value={form.activityLevel} onChange={handleChange}>
                {ACTIVITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>

            <label className="field-group">
              <span>Fitness Goal</span>
              <select name="goal" value={form.goal} onChange={handleChange}>
                {GOAL_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>

            <label className="field-group">
              <span>Dietary Preference</span>
              <select name="dietaryPreference" value={form.dietaryPreference} onChange={handleChange}>
                {DIET_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>

            <label className="field-group">
              <span>Exercise Type</span>
              <select name="exercise" value={form.exercise} onChange={handleChange}>
                {EXERCISE_OPTIONS.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>

            <label className="field-group field-span">
              <span>Allergies (Optional)</span>
              <input
                name="allergies"
                placeholder="e.g., Peanuts, Dairy, Gluten"
                value={form.allergies}
                onChange={handleChange}
              />
            </label>
          </div>

          <div className="form-actions">
            <button type="button" className="secondary-btn" onClick={() => setEditing(false)}>
              Cancel
            </button>
            <button type="submit" className="primary-btn" disabled={saving}>
              {saving ? "Saving..." : "Save Profile Changes"}
            </button>
          </div>
        </form>
      ) : (
        <div className="profile-cards-grid">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Basic & Body Measurements</h3>
                <p>Personal metrics used for energy calculations</p>
              </div>
              {bmiValue && <span className="week-tag">BMI {bmiValue}</span>}
            </div>
            <div className="detail-rows">
              <div className="detail-row"><span>Full Name</span><strong>{profileData?.name || currentUser.name}</strong></div>
              <div className="detail-row"><span>Email</span><strong>{currentUser.email}</strong></div>
              <div className="detail-row"><span>Age</span><strong>{profileData?.age ? `${profileData.age} years` : "Not added"}</strong></div>
              <div className="detail-row"><span>Gender</span><strong>{profileData?.gender || "Not added"}</strong></div>
              <div className="detail-row"><span>Height</span><strong>{profileData?.height ? `${profileData.height} cm` : "Not added"}</strong></div>
              <div className="detail-row"><span>Weight</span><strong>{profileData?.weight ? `${profileData.weight} kg` : "Not added"}</strong></div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Diet & Fitness Lifestyle</h3>
                <p>Preferences shaping your daily and weekly plans</p>
              </div>
              {profileData?.dietaryPreference && (
                <span className="week-tag">{profileData.dietaryPreference.toUpperCase()}</span>
              )}
            </div>
            <div className="detail-rows">
              <div className="detail-row"><span>Activity Level</span><strong>{profileData?.activityLevel || "Not added"}</strong></div>
              <div className="detail-row"><span>Fitness Goal</span><strong>{profileData?.goal || "Not added"}</strong></div>
              <div className="detail-row"><span>Dietary Preference</span><strong>{profileData?.dietaryPreference || "Not added"}</strong></div>
              <div className="detail-row"><span>Exercise Type</span><strong>{profileData?.exercise || "Not added"}</strong></div>
              <div className="detail-row"><span>Allergies</span><strong>{profileData?.allergies || "None"}</strong></div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
