export function generateGroceryList(dietaryPreference = 'Vegetarian') {
  const normalized = String(dietaryPreference || '').trim().toLowerCase();

  const items = [
    { name: 'Rice', quantity: '1.5 kg', category: 'Grains' },
    { name: 'Oats', quantity: '350 g', category: 'Grains' },
    { name: 'Whole wheat flour', quantity: '1 kg', category: 'Grains' },
    { name: 'Ragi flour', quantity: '250 g', category: 'Grains' },
    { name: 'Banana', quantity: '7 pieces', category: 'Fruits' },
    { name: 'Apple', quantity: '3 pieces', category: 'Fruits' },
    { name: 'Papaya', quantity: '1 medium', category: 'Fruits' },
    { name: 'Guava', quantity: '3 pieces', category: 'Fruits' },
    { name: 'Mixed vegetables', quantity: '2 kg', category: 'Vegetables' },
    { name: 'Cucumber', quantity: '3 pieces', category: 'Vegetables' },
    { name: 'Tomato', quantity: '500 g', category: 'Vegetables' },
    { name: 'Onion', quantity: '500 g', category: 'Vegetables' },
    { name: 'Green gram', quantity: '500 g', category: 'Pulses' },
    { name: 'Toor dal', quantity: '500 g', category: 'Pulses' },
    { name: 'Chickpeas', quantity: '250 g', category: 'Pulses' },
    { name: 'Peanuts', quantity: '150 g', category: 'Nuts & Seeds' },
    { name: 'Mixed nuts', quantity: '100 g', category: 'Nuts & Seeds' },
    { name: 'Dates', quantity: '100 g', category: 'Nuts & Seeds' },
    { name: 'Cooking oil', quantity: '250 ml', category: 'Other' },
    { name: 'Lemon', quantity: '5 pieces', category: 'Other' },
  ];

  if (normalized === 'vegan') {
    items.push(
      { name: 'Tofu', quantity: '500 g', category: 'Protein' },
      { name: 'Soya chunks', quantity: '250 g', category: 'Protein' },
      { name: 'Fortified plant milk', quantity: '1 litre', category: 'Other' },
    );
  } else if (normalized === 'non-vegetarian') {
    items.push(
      { name: 'Eggs', quantity: '12 pieces', category: 'Protein' },
      { name: 'Chicken', quantity: '500 g', category: 'Protein' },
      { name: 'Fish', quantity: '300 g', category: 'Protein' },
      { name: 'Curd', quantity: '500 g', category: 'Dairy' },
    );
  } else {
    items.push(
      { name: 'Paneer', quantity: '400 g', category: 'Protein' },
      { name: 'Milk', quantity: '1 litre', category: 'Dairy' },
      { name: 'Curd', quantity: '500 g', category: 'Dairy' },
    );
  }

  return items;
}
