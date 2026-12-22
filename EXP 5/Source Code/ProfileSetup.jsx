import { useState } from "react";
import { updateProfile } from "../../../Experiment 6 - Connecting Frontend with Backend/web/src/api";
import { BrandLogo, Icon } from "../../../Experiment 3 - Building the Frontend with React/web/src/components/Icons";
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
} from "./profileUtils";

export default function ProfileSetup({ currentUser, onComplete, onLogout }) {
  const [form, setForm] = useState(() => buildProfileFormState(null, currentUser));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const bmiPreview = calculateQuickBmi(form.height, form.weight);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError("");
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateProfileForm(form);
    if (validationError) {
      setError(validationError);
      window.scrollTo({ top: 0, behavior: "smooth" });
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
        dietaryRestrictions: form.dietaryRestrictions.trim(),
      });

      if (!result.success) {
        throw new Error(result.message || "Could not save profile details.");
      }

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
      setError(err.message || "Could not save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="setup-page">
      <header className="setup-topbar">
        <BrandLogo />
        {onLogout && (
          <button type="button" className="btn-ghost" onClick={onLogout}>
            <Icon name="logout" size={16} />
            Logout
          </button>
        )}
      </header>

      <div className="setup-container">
        <div className="setup-intro">
          <span className="section-eyebrow">PROFILE SETUP</span>
          <h1>Let&apos;s personalize your nutrition plan</h1>
          <p>
            Tell us about your body, lifestyle, and preferences. NutriPlan uses this to calculate
            your calorie target, macros, daily meals, and safe grocery list.
          </p>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            <Icon name="alert" size={17} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="setup-form" noValidate>
          {/* 1. Personal Information */}
          <section className="card setup-section">
            <div className="setup-section-head">
              <span className="setup-step-badge">1</span>
              <div>
                <h3>Personal Information</h3>
                <p>Basic details used for personalized greetings and metabolic calculations.</p>
              </div>
            </div>
            <div className="form-grid-3">
              <label className="form-field">
                <span>Full Name</span>
                <input
                  name="name"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </label>
              <label className="form-field">
                <span>Age (years)</span>
                <input
                  name="age"
                  type="number"
                  placeholder="e.g., 24"
                  min="18"
                  max="100"
                  value={form.age}
                  onChange={handleChange}
                  required
                />
              </label>
              <label className="form-field">
                <span>Gender</span>
                <select name="gender" value={form.gender} onChange={handleChange}>
                  {GENDER_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* 2. Body Information */}
          <section className="card setup-section">
            <div className="setup-section-head">
              <span className="setup-step-badge">2</span>
              <div>
                <h3>Body Measurements</h3>
                <p>Enter your current height and weight to calculate BMI, BMR, and hydration goal.</p>
              </div>
            </div>
            <div className="form-grid-3 body-preview-grid">
              <label className="form-field">
                <span>Height (cm)</span>
                <input
                  name="height"
                  type="number"
                  placeholder="e.g., 172"
                  min="100"
                  max="250"
                  step="0.1"
                  value={form.height}
                  onChange={handleChange}
                  required
                />
              </label>
              <label className="form-field">
                <span>Weight (kg)</span>
                <input
                  name="weight"
                  type="number"
                  placeholder="e.g., 68"
                  min="25"
                  max="350"
                  step="0.1"
                  value={form.weight}
                  onChange={handleChange}
                  required
                />
              </label>
              <div className="bmi-live-box">
                <span>Live BMI Preview</span>
                {bmiPreview ? (
                  <>
                    <strong>{bmiPreview.bmi}</strong>
                    <small>{bmiPreview.category}</small>
                  </>
                ) : (
                  <small className="muted">Enter height &amp; weight</small>
                )}
              </div>
            </div>
          </section>

          {/* 3. Lifestyle */}
          <section className="card setup-section">
            <div className="setup-section-head">
              <span className="setup-step-badge">3</span>
              <div>
                <h3>Lifestyle &amp; Activity</h3>
                <p>Helps estimate your Total Daily Energy Expenditure (TDEE).</p>
              </div>
            </div>
            <div className="form-grid-3">
              <label className="form-field">
                <span>Activity Level</span>
                <select name="activityLevel" value={form.activityLevel} onChange={handleChange}>
                  {ACTIVITY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label} — {option.desc}
                    </option>
                  ))}
                </select>
              </label>
              <label className="form-field">
                <span>Exercise Type</span>
                <select name="exercise" value={form.exercise} onChange={handleChange}>
                  {EXERCISE_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
              <label className="form-field">
                <span>Workout Frequency</span>
                <select name="workoutFrequency" value={form.workoutFrequency} onChange={handleChange}>
                  {WORKOUT_FREQUENCY_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* 4. Dietary Preference */}
          <section className="card setup-section">
            <div className="setup-section-head">
              <span className="setup-step-badge">4</span>
              <div>
                <h3>Dietary Preference</h3>
                <p>Choose the eating pattern your daily and weekly meal plans should follow.</p>
              </div>
            </div>
            <div className="choice-cards-3">
              {DIET_OPTIONS.map((diet) => (
                <button
                  type="button"
                  key={diet.value}
                  className={`choice-card ${form.dietaryPreference === diet.value ? "selected" : ""}`}
                  onClick={() => setForm((prev) => ({ ...prev, dietaryPreference: diet.value }))}
                >
                  <div className="choice-card-top">
                    <strong>{diet.label}</strong>
                    <span className="choice-check">
                      {form.dietaryPreference === diet.value && <Icon name="check" size={14} />}
                    </span>
                  </div>
                  <p>{diet.desc}</p>
                </button>
              ))}
            </div>
          </section>

          {/* 5. Fitness Goal */}
          <section className="card setup-section">
            <div className="setup-section-head">
              <span className="setup-step-badge">5</span>
              <div>
                <h3>Fitness Goal</h3>
                <p>Sets your daily calorie adjustment and macronutrient ratio.</p>
              </div>
            </div>
            <div className="choice-cards-4">
              {GOAL_OPTIONS.map((goal) => (
                <button
                  type="button"
                  key={goal.value}
                  className={`choice-card ${form.goal === goal.value ? "selected" : ""}`}
                  onClick={() => setForm((prev) => ({ ...prev, goal: goal.value }))}
                >
                  <div className="choice-card-top">
                    <strong>{goal.label}</strong>
                    <span className="choice-check">
                      {form.goal === goal.value && <Icon name="check" size={14} />}
                    </span>
                  </div>
                  <p>{goal.desc}</p>
                </button>
              ))}
            </div>
          </section>

          {/* 6. Additional Information */}
          <section className="card setup-section">
            <div className="setup-section-head">
              <span className="setup-step-badge">6</span>
              <div>
                <h3>Allergies &amp; Dietary Restrictions</h3>
                <p>We automatically substitute matching allergens in your meal plans and grocery list.</p>
              </div>
            </div>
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
            <div className="form-grid-2">
              <label className="form-field">
                <span>Food Allergies (Optional)</span>
                <input
                  name="allergies"
                  placeholder="e.g., Peanuts, Dairy, Gluten"
                  value={form.allergies}
                  onChange={handleChange}
                />
              </label>
              <label className="form-field">
                <span>Other Dietary Restrictions (Optional)</span>
                <input
                  name="dietaryRestrictions"
                  placeholder="e.g., Low sodium, No shellfish, Lactose-free"
                  value={form.dietaryRestrictions}
                  onChange={handleChange}
                />
              </label>
            </div>
          </section>

          <div className="setup-submit-bar">
            <p>Your profile is stored securely in MongoDB and can be edited anytime.</p>
            <button type="submit" className="btn-primary btn-lg" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-sm" />
                  Generating Plan...
                </>
              ) : (
                <>
                  Save Profile &amp; Launch Dashboard
                  <Icon name="arrowRight" size={18} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
