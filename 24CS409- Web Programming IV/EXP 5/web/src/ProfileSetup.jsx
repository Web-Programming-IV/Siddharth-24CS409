import { useState } from "react";
import { updateProfile } from "../../../Experiment 6 - Connecting Frontend with Backend/web/src/api";
import {
  ACTIVITY_OPTIONS,
  DIET_OPTIONS,
  EXERCISE_OPTIONS,
  GENDER_OPTIONS,
  GOAL_OPTIONS,
  buildProfileFormState,
  validateProfileForm,
} from "./profileUtils";

export default function ProfileSetup({ currentUser, onComplete }) {
  const [form, setForm] = useState(() => buildProfileFormState(null, currentUser));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateProfileForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setLoading(true);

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

      if (!result.success) throw new Error(result.message);

      if (result.user) {
        const storedUser = JSON.parse(localStorage.getItem("user") || "{}");
        localStorage.setItem(
          "user",
          JSON.stringify({ ...storedUser, name: result.user.name || form.name.trim() })
        );
      }

      localStorage.setItem("profileComplete", "true");
      onComplete(result.user);
    } catch (err) {
      setError(err.message || "Could not save profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card auth-card-wide" onSubmit={handleSubmit}>
        <h1>Tell Us About Yourself 🌿</h1>
        <p>We&apos;ll create a personalized nutrition and meal plan for you.</p>

        <div className="form-grid">
          <label className="field-group field-span">
            <span>Full Name</span>
            <input
              name="name"
              placeholder="Full Name"
              required
              value={form.name}
              onChange={handleChange}
            />
          </label>

          <label className="field-group">
            <span>Age</span>
            <input
              name="age"
              type="number"
              placeholder="Age (18–100)"
              min="18"
              max="100"
              required
              value={form.age}
              onChange={handleChange}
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
              placeholder="Height (cm)"
              min="100"
              max="250"
              step="0.1"
              required
              value={form.height}
              onChange={handleChange}
            />
          </label>

          <label className="field-group">
            <span>Weight (kg)</span>
            <input
              name="weight"
              type="number"
              placeholder="Weight (kg)"
              min="25"
              max="350"
              step="0.1"
              required
              value={form.weight}
              onChange={handleChange}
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
            <span>Food Allergies (Optional)</span>
            <input
              name="allergies"
              placeholder="e.g., Peanuts, Dairy, Gluten"
              value={form.allergies}
              onChange={handleChange}
            />
          </label>
        </div>

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Details & Continue"}
        </button>
      </form>
    </div>
  );
}
