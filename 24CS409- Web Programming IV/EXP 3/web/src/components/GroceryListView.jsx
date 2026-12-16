import { useState } from "react";

export default function GroceryListView({
  dietaryPreference,
  allergies,
  groceries,
  purchasedItems,
  onToggleItem,
  onReset,
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", ...new Set(groceries.map((item) => item.category))];
  const filteredItems =
    selectedCategory === "All"
      ? groceries
      : groceries.filter((item) => item.category === selectedCategory);

  const totalItems = groceries.length;
  const boughtCount = groceries.filter((item) => purchasedItems.includes(item.name)).length;
  const progress = totalItems === 0 ? 0 : boughtCount / totalItems;

  return (
    <div className="subpage-stack">
      <div className="hero-banner">
        <div>
          <span className="eyebrow">WEEKLY SHOPPING LIST</span>
          <h1>Your Weekly Essentials</h1>
          <p>{dietaryPreference} food preferences • {boughtCount} of {totalItems} items collected</p>
        </div>
        <div className="water-hero-progress">
          <div className="water-progress-track">
            <div className="water-progress-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <span>{Math.round(progress * 100)}% completed</span>
        </div>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Shopping Categories</h3>
            <p>Filter your weekly grocery list by category.</p>
          </div>
          <button
            type="button"
            className="secondary-btn"
            disabled={boughtCount === 0}
            onClick={onReset}
          >
            Reset Checked
          </button>
        </div>

        <div className="day-chips-row">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`day-chip ${selectedCategory === category ? "selected" : ""}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h3>Items to Buy ({filteredItems.length})</h3>
            <p>Check off items as you shop.</p>
          </div>
          <span className="week-tag">{selectedCategory.toUpperCase()}</span>
        </div>

        <div className="grocery-cards-grid">
          {filteredItems.map((item) => {
            const isChecked = purchasedItems.includes(item.name);
            return (
              <label key={item.name} className={`grocery-card-item ${isChecked ? "bought" : ""}`}>
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggleItem(item.name)}
                />
                <div className="grocery-card-text">
                  <strong>{item.name}</strong>
                  <span>{item.quantity} • {item.category}</span>
                </div>
              </label>
            );
          })}
        </div>

        <p className="muted-note">
          Note: These are approximate weekly shopping quantities. Adjust them based on your actual portions and household needs.
        </p>
      </section>

      {allergies && (
        <div className="banner-allergy">
          <strong>Allergy reminder:</strong> {allergies}. Check product labels and ingredients before purchasing.
        </div>
      )}
    </div>
  );
}
