import { useState } from "react";
import { Icon } from "./Icons";

export default function GroceryListView({
  dietaryPreference,
  allergies,
  substitutions = [],
  groceries = [],
  customItems = [],
  purchasedItems = [],
  onToggleItem,
  onAddCustom,
  onDeleteCustom,
  onReset,
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [newName, setNewName] = useState("");
  const [newQty, setNewQty] = useState("");
  const [newCat, setNewCat] = useState("Custom");
  const [copied, setCopied] = useState(false);

  const combined = [
    ...groceries.map((g) => ({ ...g, isCustom: false })),
    ...customItems.map((c) => ({ ...c, isCustom: true })),
  ];

  const categories = ["All", ...new Set(combined.map((item) => item.category || "Other"))];

  const filteredItems = combined.filter((item) => {
    const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      !search.trim() || item.name.toLowerCase().includes(search.trim().toLowerCase());
    return matchesCat && matchesSearch;
  });

  const totalItems = combined.length;
  const boughtCount = combined.filter((item) => purchasedItems.includes(item.name)).length;
  const pct = totalItems === 0 ? 0 : Math.round((boughtCount / totalItems) * 100);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddCustom({
      name: newName.trim(),
      quantity: newQty.trim() || "1 unit",
      category: newCat,
    });
    setNewName("");
    setNewQty("");
  };

  const handleCopy = () => {
    const pending = combined.filter((item) => !purchasedItems.includes(item.name));
    const text = pending.map((i) => `☐ ${i.name} — ${i.quantity} (${i.category})`).join("\n");
    navigator.clipboard?.writeText(`NutriPlan Shopping List (${dietaryPreference})\n\n${text}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="subpage-stack">
      <section className="page-hero">
        <div className="page-hero-copy">
          <span className="eyebrow-light">SMART SHOPPING LIST</span>
          <h1>Weekly Grocery Essentials</h1>
          <p>
            Tailored for your {dietaryPreference} plan • {boughtCount} of {totalItems} items checked ({pct}%)
          </p>
        </div>
        <div className="page-hero-actions">
          <button type="button" className="btn-hero-light" onClick={handleCopy}>
            <Icon name={copied ? "check" : "copy"} size={15} />
            {copied ? "Copied!" : "Copy Unchecked"}
          </button>
          <button
            type="button"
            className="btn-hero-outline"
            disabled={boughtCount === 0}
            onClick={onReset}
          >
            Reset Checked
          </button>
        </div>
      </section>

      {substitutions.length > 0 && (
        <div className="alert alert-info">
          <Icon name="shield" size={18} />
          <div>
            <strong>Allergen-safe grocery swaps:</strong> {substitutions.join(" • ")}
          </div>
        </div>
      )}

      {/* Progress & Add Custom Item */}
      <div className="grocery-top-grid">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Shopping Progress</h3>
              <p>Persisted automatically in MongoDB across sessions.</p>
            </div>
            <strong className="big-pct">{pct}%</strong>
          </div>
          <div className="progress-bar-lg">
            <span style={{ width: `${pct}%` }} />
          </div>
          <p className="muted-caption">{totalItems - boughtCount} items remaining in your basket.</p>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Add Custom Item</h3>
              <p>Include extras for your household.</p>
            </div>
          </div>
          <form className="grocery-add-form" onSubmit={handleAdd}>
            <input
              placeholder="Item name (e.g., Green tea)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
            <input
              placeholder="Qty (e.g., 1 box)"
              value={newQty}
              onChange={(e) => setNewQty(e.target.value)}
            />
            <select value={newCat} onChange={(e) => setNewCat(e.target.value)}>
              <option value="Custom">Custom</option>
              <option value="Vegetables">Vegetables</option>
              <option value="Fruits">Fruits</option>
              <option value="Grains">Grains</option>
              <option value="Protein">Protein</option>
              <option value="Pantry">Pantry</option>
            </select>
            <button type="submit" className="btn-primary">
              <Icon name="plus" size={16} /> Add
            </button>
          </form>
        </section>
      </div>

      {/* Filters & Items */}
      <section className="card">
        <div className="grocery-toolbar">
          <div className="search-box">
            <Icon name="search" size={16} />
            <input
              placeholder="Search groceries..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-chips-scroll">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                className={`chip-toggle ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="empty-inline">No items match your current filter or search.</div>
        ) : (
          <div className="grocery-grid">
            {filteredItems.map((item) => {
              const checked = purchasedItems.includes(item.name);
              return (
                <div
                  key={item._id || `${item.category}-${item.name}`}
                  className={`grocery-tile ${checked ? "is-checked" : ""}`}
                >
                  <label className="grocery-tile-label">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleItem(item.name)}
                    />
                    <span className="custom-checkbox">
                      {checked && <Icon name="check" size={13} strokeWidth={2.8} />}
                    </span>
                    <div className="grocery-tile-info">
                      <strong>
                        {item.name}
                        {item.substituted && <span className="swap-badge">Safe Swap</span>}
                      </strong>
                      <small>{item.quantity} • {item.category}</small>
                    </div>
                  </label>
                  {item.isCustom && item._id && (
                    <button
                      type="button"
                      className="icon-btn-subtle"
                      onClick={() => onDeleteCustom(item._id)}
                      title="Delete custom item"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {allergies && (
        <div className="alert alert-warning">
          <Icon name="alert" size={18} />
          <span>
            <strong>Allergy reminder:</strong> {allergies}. Double-check labels when shopping in store.
          </span>
        </div>
      )}
    </div>
  );
}
