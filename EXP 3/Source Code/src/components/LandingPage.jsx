import { BrandLogo, Icon } from "./Icons";

const FEATURES = [
  {
    icon: "target",
    title: "Science-Backed Calorie & Macro Targets",
    desc: "Automatic BMI, BMR, and TDEE calculations powered by the Mifflin-St Jeor equation tailored to your age, body metrics, and goal.",
  },
  {
    icon: "utensils",
    title: "Personalized Daily & 7-Day Meal Plans",
    desc: "Balanced Vegetarian, Non-Vegetarian, and Vegan menus scaled to your exact calorie target with smart allergy substitutions.",
  },
  {
    icon: "droplet",
    title: "Smart Hydration Tracking",
    desc: "Weight-based daily water goals with one-tap logging, undo history, timestamped entries, and a 7-day consistency chart.",
  },
  {
    icon: "cart",
    title: "Auto-Generated Grocery Lists",
    desc: "Your weekly shopping checklist adapts to your diet preference and allergies, with custom items and cloud persistence.",
  },
  {
    icon: "chart",
    title: "Nutrition Analytics & Insights",
    desc: "Monitor daily calories, protein, carbs, fat, fibre, streaks, and body weight trends over 7 and 30 days.",
  },
  {
    icon: "shield",
    title: "Secure & Cloud-Synced",
    desc: "JWT-authenticated accounts backed by MongoDB Atlas so your profile, plans, and progress are always safe on any device.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Build Your Health Profile",
    desc: "Share your age, height, weight, activity level, dietary preference, fitness goal, and any food allergies in under two minutes.",
  },
  {
    num: "02",
    title: "Get Your Personalized Plan",
    desc: "NutriPlan calculates your daily calorie and macro targets and builds a tailored daily and weekly meal schedule with smart swaps.",
  },
  {
    num: "03",
    title: "Track & Transform Daily",
    desc: "Check off meals, log water intake, shop with your dynamic grocery list, and watch your nutrition analytics improve week by week.",
  },
];

const BENEFITS = [
  { value: "5", label: "Balanced meals per day", desc: "Structured timing from breakfast through dinner keeps energy steady." },
  { value: "7-Day", label: "Rotating meal variety", desc: "Diverse whole-food dishes so healthy eating never feels repetitive." },
  { value: "100%", label: "Allergy-aware swaps", desc: "Automatic ingredient substitutions for dairy, nuts, gluten, soy, and more." },
  { value: "24/7", label: "Real-time cloud sync", desc: "Every meal, glass of water, and grocery tick saved securely in MongoDB." },
];

export default function LandingPage({ onGetStarted, onLogin }) {
  return (
    <div className="landing-page">
      {/* Navigation */}
      <header className="landing-nav">
        <div className="landing-container landing-nav-inner">
          <BrandLogo />
          <nav className="landing-nav-links" aria-label="Main navigation">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#benefits">Benefits</a>
          </nav>
          <div className="landing-nav-actions">
            <button type="button" className="btn-ghost" onClick={onLogin}>
              Login
            </button>
            <button type="button" className="btn-primary" onClick={onGetStarted}>
              Get Started
              <Icon name="arrowRight" size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="landing-container landing-hero-grid">
          <div className="landing-hero-copy">
            <span className="landing-pill">
              <Icon name="sparkles" size={14} />
              Personalized Nutrition Platform
            </span>
            <h1>
              Eat Smart. Live Healthy. <span>Transform Your Lifestyle.</span>
            </h1>
            <p className="landing-tagline">
              &ldquo;Bodies aren&apos;t built in the gym; they&apos;re built in the kitchen.&rdquo;
            </p>
            <p className="landing-intro">
              Smart Diet Planner crafts science-backed daily and weekly meal plans, tracks your
              hydration and macros, and turns your nutrition goals into a realistic, delicious
              everyday routine.
            </p>
            <div className="landing-hero-ctas">
              <button type="button" className="btn-primary btn-lg" onClick={onGetStarted}>
                Start Your Free Plan
                <Icon name="arrowRight" size={18} />
              </button>
              <button type="button" className="btn-outline btn-lg" onClick={onLogin}>
                I Have an Account
              </button>
            </div>
            <div className="landing-trust-row">
              <span><Icon name="checkCircle" size={16} /> Mifflin-St Jeor Calculator</span>
              <span><Icon name="checkCircle" size={16} /> Veg, Vegan &amp; Non-Veg</span>
              <span><Icon name="checkCircle" size={16} /> Allergy-Safe Substitutions</span>
            </div>
          </div>

          <div className="landing-hero-visual">
            <div className="hero-photo-frame">
              <img
                src="/images/hero-nutrition.jpg"
                alt="Fresh balanced nourishment bowl with quinoa, roasted sweet potato, avocado, chickpeas, and lemon-mint water"
              />
              <div className="hero-float-card hero-float-top">
                <div className="hero-float-icon green">
                  <Icon name="flame" size={18} />
                </div>
                <div>
                  <strong>2,150 kcal</strong>
                  <span>Personalized daily target</span>
                </div>
              </div>
              <div className="hero-float-card hero-float-bottom">
                <div className="hero-float-icon blue">
                  <Icon name="droplet" size={18} />
                </div>
                <div>
                  <strong>2.4 L / day</strong>
                  <span>Hydration goal on track</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Highlight Bar */}
      <section className="landing-stats-strip" id="benefits">
        <div className="landing-container landing-stats-grid">
          {BENEFITS.map((item) => (
            <div className="landing-stat-box" key={item.label}>
              <strong>{item.value}</strong>
              <h3>{item.label}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="landing-section" id="features">
        <div className="landing-container">
          <div className="landing-section-head">
            <span className="section-eyebrow">EVERYTHING YOU NEED</span>
            <h2>Designed to make healthy eating effortless</h2>
            <p>
              From calorie precision to grocery aisle checklists, every tool works together seamlessly
              around your personal preferences.
            </p>
          </div>

          <div className="landing-features-grid">
            {FEATURES.map((feature) => (
              <article className="landing-feature-card" key={feature.title}>
                <div className="feature-icon-box">
                  <Icon name={feature.icon} size={22} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="landing-section landing-section-alt" id="how-it-works">
        <div className="landing-container landing-how-grid">
          <div className="landing-how-media">
            <img
              src="/images/auth-kitchen.jpg"
              alt="Bright modern kitchen counter with glass meal-prep jars, smoothies, oats, and fresh salad"
            />
          </div>
          <div className="landing-how-content">
            <span className="section-eyebrow">HOW IT WORKS</span>
            <h2>From profile setup to daily momentum in 3 steps</h2>
            <div className="steps-list">
              {STEPS.map((step) => (
                <div className="step-item" key={step.num}>
                  <span className="step-num">{step.num}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" className="btn-primary btn-lg" onClick={onGetStarted}>
              Create My Personalized Plan
              <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="landing-cta-section">
        <div className="landing-container">
          <div className="landing-cta-card">
            <span className="landing-cta-eyebrow">READY TO BEGIN?</span>
            <h2>Start building healthier habits today.</h2>
            <p>
              Create your account in seconds and unlock a tailored meal plan, hydration tracker,
              smart grocery list, and personal nutrition dashboard.
            </p>
            <div className="landing-cta-actions">
              <button type="button" className="btn-light btn-lg" onClick={onGetStarted}>
                Get Started Free
                <Icon name="arrowRight" size={18} />
              </button>
              <button type="button" className="btn-cta-ghost btn-lg" onClick={onLogin}>
                Login to Dashboard
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <div>
            <BrandLogo size="sm" />
            <p className="footer-copy">
              Smart personalized nutrition planning built with the MERN stack. Eat mindfully,
              hydrate daily, and live better.
            </p>
          </div>
          <div className="footer-links">
            <div>
              <h4>Platform</h4>
              <a href="#features">Features</a>
              <a href="#how-it-works">How It Works</a>
              <a href="#benefits">Benefits</a>
            </div>
            <div>
              <h4>Account</h4>
              <button type="button" onClick={onLogin}>Login</button>
              <button type="button" onClick={onGetStarted}>Register</button>
            </div>
          </div>
        </div>
        <div className="landing-container landing-footer-bottom">
          <span>© 2026 NutriPlan · Smart Diet Planner</span>
          <span>MERN Stack Nutrition &amp; Wellness Platform</span>
        </div>
      </footer>
    </div>
  );
}
