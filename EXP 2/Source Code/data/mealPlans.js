const WEEK_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

function normalizeDietPreference(preference = '') {
  const value = String(preference).trim().toLowerCase();
  if (value === 'vegan') return 'Vegan';
  if (value === 'non-vegetarian') return 'Non-Vegetarian';
  return 'Vegetarian';
}

function parseAllergyTokens(allergies = '', restrictions = '') {
  const combined = `${allergies || ''},${restrictions || ''}`
    .toLowerCase()
    .split(/[,;/|]+|\band\b/)
    .map((s) => s.trim())
    .filter(Boolean);

  const tokens = new Set();
  combined.forEach((raw) => {
    if (/peanut/.test(raw)) tokens.add('peanut');
    if (/\bnuts?\b|almond|walnut|cashew|pistachio|tree nut/.test(raw)) tokens.add('nuts');
    if (/dairy|milk|lactose|paneer|curd|yogurt|cheese|butter/.test(raw)) tokens.add('dairy');
    if (/gluten|wheat|chapati|roti|bread|celiac/.test(raw)) tokens.add('gluten');
    if (/soy|soya|tofu|edamame/.test(raw)) tokens.add('soy');
    if (/egg/.test(raw)) tokens.add('egg');
    if (/fish|seafood|prawn|shrimp|shellfish/.test(raw)) tokens.add('fish');
    if (/chicken|poultry/.test(raw)) tokens.add('chicken');
  });
  return Array.from(tokens);
}

const ALLERGY_SUBSTITUTIONS = [
  {
    token: 'peanut',
    pattern: /peanut butter/gi,
    replacement: 'sunflower seed butter',
    note: 'Replaced peanut butter with sunflower seed butter'
  },
  {
    token: 'peanut',
    pattern: /roasted peanuts|peanuts|peanut sundal/gi,
    replacement: 'roasted pumpkin seeds',
    note: 'Replaced peanuts with roasted pumpkin seeds'
  },
  {
    token: 'nuts',
    pattern: /mixed nuts|almonds|walnuts|nuts/gi,
    replacement: 'pumpkin and chia seeds',
    note: 'Replaced tree nuts with pumpkin and chia seeds'
  },
  {
    token: 'dairy',
    pattern: /paneer curry/gi,
    replacement: 'tofu and spinach curry',
    note: 'Replaced paneer curry with dairy-free tofu curry'
  },
  {
    token: 'dairy',
    pattern: /paneer bhurji/gi,
    replacement: 'tofu bhurji',
    note: 'Replaced paneer bhurji with tofu bhurji'
  },
  {
    token: 'dairy',
    pattern: /paneer/gi,
    replacement: 'tofu',
    note: 'Replaced paneer with tofu'
  },
  {
    token: 'dairy',
    pattern: /plain curd|curd|buttermilk/gi,
    replacement: 'unsweetened coconut yogurt',
    note: 'Replaced dairy curd/buttermilk with coconut yogurt'
  },
  {
    token: 'dairy',
    pattern: /\bmilk\b/gi,
    replacement: 'fortified oat milk',
    note: 'Replaced cow milk with fortified oat milk'
  },
  {
    token: 'gluten',
    pattern: /whole-wheat bread|whole-wheat toast/gi,
    replacement: 'gluten-free millet toast',
    note: 'Replaced whole-wheat bread with gluten-free millet toast'
  },
  {
    token: 'gluten',
    pattern: /chapati/gi,
    replacement: 'jowar/ragi millet roti',
    note: 'Replaced wheat chapati with gluten-free millet roti'
  },
  {
    token: 'gluten',
    pattern: /\boats\b/gi,
    replacement: 'certified gluten-free quinoa flakes',
    note: 'Replaced oats with gluten-free quinoa flakes'
  },
  {
    token: 'soy',
    pattern: /tofu curry/gi,
    replacement: 'chickpea and spinach curry',
    note: 'Replaced tofu curry with chickpea curry'
  },
  {
    token: 'soy',
    pattern: /tofu bhurji/gi,
    replacement: 'besan and vegetable scramble',
    note: 'Replaced tofu bhurji with besan vegetable scramble'
  },
  {
    token: 'soy',
    pattern: /tofu|soya chunks|soya chunk curry/gi,
    replacement: 'boiled chickpeas',
    note: 'Replaced soy/tofu with boiled chickpeas'
  },
  {
    token: 'egg',
    pattern: /boiled eggs|egg curry|egg bhurji|egg dosa|omelette|eggs/gi,
    replacement: 'grilled paneer/tofu scramble',
    note: 'Replaced eggs with paneer/tofu scramble'
  },
  {
    token: 'fish',
    pattern: /grilled fish|fish curry/gi,
    replacement: 'grilled lemon-herb chicken',
    note: 'Replaced fish with grilled chicken'
  },
  {
    token: 'chicken',
    pattern: /chicken curry|grilled chicken|chicken stew|chicken and vegetable pulao|chicken/gi,
    replacement: 'spiced chickpea and paneer bowl',
    note: 'Replaced chicken with chickpea & paneer protein bowl'
  }
];

function applyAllergySubstitutions(text, allergyTokens, appliedSet) {
  let updated = String(text || '');
  for (const rule of ALLERGY_SUBSTITUTIONS) {
    if (!allergyTokens.includes(rule.token)) continue;
    if (rule.pattern.test(updated)) {
      rule.pattern.lastIndex = 0;
      updated = updated.replace(rule.pattern, rule.replacement);
      if (appliedSet) appliedSet.add(rule.note);
    }
    rule.pattern.lastIndex = 0;
  }
  return updated;
}

function getBaseMealsByPreference(preference) {
  const normalized = normalizeDietPreference(preference);

  if (normalized === 'Vegan') {
    return [
      {
        meal: 'Breakfast',
        time: '7:30 AM',
        dish: 'Oats, banana and peanut butter',
        portion: 'Oats 50 g, banana 1 medium, peanut butter 1 tbsp, fortified plant milk 200 ml',
        foods: ['Oats (50 g)', 'Banana (1 medium)', 'Peanut butter (1 tbsp)', 'Fortified plant milk (200 ml)'],
        prepTip: 'Simmer oats in plant milk for 5 minutes; top with sliced banana and nut/seed butter.',
        calories: 420, protein: 14, carbs: 61, fat: 14, fibre: 10,
      },
      {
        meal: 'Mid-Morning Snack',
        time: '10:30 AM',
        dish: 'Roasted chana and guava',
        portion: 'Roasted chana 30 g, guava 1 small',
        foods: ['Roasted chana (30 g)', 'Guava (1 small)'],
        prepTip: 'Sprinkle chaat masala and a squeeze of lime on fresh guava slices.',
        calories: 170, protein: 7, carbs: 29, fat: 3, fibre: 8,
      },
      {
        meal: 'Lunch',
        time: '1:00 PM',
        dish: 'Rice, dal, tofu and vegetables',
        portion: 'Cooked rice 150 g, dal 150 g, tofu 100 g, vegetables 1 cup',
        foods: ['Cooked rice (150 g)', 'Dal (150 g)', 'Tofu (100 g)', 'Vegetables (1 cup)'],
        prepTip: 'Pan-sear tofu cubes with turmeric and black pepper for crisp texture.',
        calories: 560, protein: 27, carbs: 78, fat: 14, fibre: 12,
      },
      {
        meal: 'Evening Snack',
        time: '4:30 PM',
        dish: 'Sprouts sundal',
        portion: 'Mixed sprouts 1 cup, lemon and cucumber',
        foods: ['Mixed sprouts (1 cup)', 'Lemon', 'Cucumber'],
        prepTip: 'Lightly steam sprouts for 4 minutes to improve digestibility.',
        calories: 190, protein: 12, carbs: 30, fat: 3, fibre: 8,
      },
      {
        meal: 'Dinner',
        time: '7:30 PM',
        dish: 'Chapati with tofu curry',
        portion: 'Chapati 2 medium, tofu 120 g, vegetables 1 cup',
        foods: ['Chapati (2 medium)', 'Tofu curry (120 g)', 'Vegetables (1 cup)'],
        prepTip: 'Use fresh tomato-ginger base instead of heavy cream for light evening digestion.',
        calories: 500, protein: 25, carbs: 60, fat: 15, fibre: 10,
      },
    ];
  }

  if (normalized === 'Non-Vegetarian') {
    return [
      {
        meal: 'Breakfast',
        time: '7:30 AM',
        dish: 'Boiled eggs, whole-wheat toast and fruit',
        portion: 'Eggs 2, whole-wheat bread 2 slices, orange 1 small',
        foods: ['Boiled eggs (2)', 'Whole-wheat bread (2 slices)', 'Orange (1 small)'],
        prepTip: 'Season soft-boiled eggs with cracked black pepper and a pinch of sea salt.',
        calories: 390, protein: 23, carbs: 42, fat: 14, fibre: 7,
      },
      {
        meal: 'Mid-Morning Snack',
        time: '10:30 AM',
        dish: 'Curd and papaya',
        portion: 'Plain curd 150 g, papaya 1 cup',
        foods: ['Plain curd (150 g)', 'Papaya (1 cup)'],
        prepTip: 'Chill diced papaya for a refreshing probiotic mid-morning boost.',
        calories: 160, protein: 7, carbs: 25, fat: 4, fibre: 3,
      },
      {
        meal: 'Lunch',
        time: '1:00 PM',
        dish: 'Rice with chicken curry and vegetables',
        portion: 'Cooked rice 150 g, cooked chicken 120 g, vegetables 1 cup',
        foods: ['Cooked rice (150 g)', 'Chicken curry (120 g)', 'Vegetables (1 cup)'],
        prepTip: 'Marinate chicken in curd, turmeric, and ginger for tender lean protein.',
        calories: 570, protein: 38, carbs: 62, fat: 16, fibre: 7,
      },
      {
        meal: 'Evening Snack',
        time: '4:30 PM',
        dish: 'Roasted chana and banana',
        portion: 'Roasted chana 30 g, banana 1 small',
        foods: ['Roasted chana (30 g)', 'Banana (1 small)'],
        prepTip: 'Great pre-workout carb and protein pairing 45 minutes before exercise.',
        calories: 190, protein: 7, carbs: 35, fat: 3, fibre: 6,
      },
      {
        meal: 'Dinner',
        time: '7:30 PM',
        dish: 'Chapati with egg curry',
        portion: 'Chapati 2 medium, eggs 2, vegetables 1 cup',
        foods: ['Chapati (2 medium)', 'Egg curry (2 eggs)', 'Vegetables (1 cup)'],
        prepTip: 'Pair with a crisp cucumber-tomato salad for extra micronutrients and fibre.',
        calories: 500, protein: 25, carbs: 52, fat: 18, fibre: 8,
      },
    ];
  }

  return [
    {
      meal: 'Breakfast',
      time: '7:30 AM',
      dish: 'Oats with banana and nuts',
      portion: 'Oats 50 g, banana 1 medium, mixed nuts 10 g, milk 200 ml',
      foods: ['Oats (50 g)', 'Banana (1 medium)', 'Mixed nuts (10 g)', 'Milk (200 ml)'],
      prepTip: 'Prepare overnight in the fridge for an effortless high-fibre morning meal.',
      calories: 410, protein: 16, carbs: 58, fat: 13, fibre: 8,
    },
    {
      meal: 'Mid-Morning Snack',
      time: '10:30 AM',
      dish: 'Sprouts salad',
      portion: 'Steamed green gram sprouts 1 cup, cucumber and lemon',
      foods: ['Green gram sprouts (1 cup)', 'Cucumber', 'Lemon'],
      prepTip: 'Toss with diced tomato, coriander, and lemon juice just before eating.',
      calories: 160, protein: 10, carbs: 27, fat: 2, fibre: 7,
    },
    {
      meal: 'Lunch',
      time: '1:00 PM',
      dish: 'Rice, dal, paneer and vegetables',
      portion: 'Cooked rice 150 g, dal 150 g, paneer 75 g, vegetables 1 cup',
      foods: ['Cooked rice (150 g)', 'Dal (150 g)', 'Paneer (75 g)', 'Vegetables (1 cup)'],
      prepTip: 'Combine dal with rice for a complete amino acid protein profile.',
      calories: 570, protein: 28, carbs: 68, fat: 18, fibre: 10,
    },
    {
      meal: 'Evening Snack',
      time: '4:30 PM',
      dish: 'Curd and seasonal fruit',
      portion: 'Plain curd 150 g, one seasonal fruit',
      foods: ['Plain curd (150 g)', 'Seasonal fruit (1 serving)'],
      prepTip: 'Top plain curd with cinnamon powder for natural sweetness without added sugar.',
      calories: 180, protein: 7, carbs: 30, fat: 4, fibre: 4,
    },
    {
      meal: 'Dinner',
      time: '7:30 PM',
      dish: 'Chapati with paneer curry',
      portion: 'Chapati 2 medium, paneer 100 g, vegetables 1 cup',
      foods: ['Chapati (2 medium)', 'Paneer curry (100 g)', 'Vegetables (1 cup)'],
      prepTip: 'Lightly grill paneer cubes first and fold into simmered spinach or tomato gravy.',
      calories: 500, protein: 25, carbs: 52, fat: 19, fibre: 9,
    },
  ];
}

const WEEKLY_DISHES = {
  Vegan: [
    ['Oats, banana and peanut butter', 'Vegetable poha with peanuts', 'Ragi dosa with sambar', 'Oats porridge with dates', 'Idli with sambar', 'Vegetable upma', 'Besan chilla'],
    ['Roasted chana and guava', 'Apple with almonds', 'Banana and walnuts', 'Papaya bowl', 'Dates and roasted peanuts', 'Pear and pumpkin seeds', 'Seasonal fruit bowl'],
    ['Rice, dal, tofu and vegetables', 'Chapati with chickpea curry', 'Rice with rajma and salad', 'Millet rice with tofu curry', 'Lemon rice with lentil sundal', 'Rice with mixed bean curry', 'Chapati with soya chunk curry'],
    ['Sprouts sundal', 'Hummus with carrot sticks', 'Roasted makhana', 'Peanut sundal', 'Corn and cucumber salad', 'Steamed green gram', 'Banana with peanut butter'],
    ['Chapati with tofu curry', 'Vegetable khichdi with tofu', 'Dosa with sambar', 'Chapati with chana masala', 'Vegetable pulao with dal', 'Ragi dosa with tofu bhurji', 'Rice with lentil and vegetable stew'],
  ],
  'Non-Vegetarian': [
    ['Boiled eggs, whole-wheat toast and fruit', 'Vegetable omelette with toast', 'Oats with boiled eggs', 'Egg dosa with chutney', 'Idli with egg bhurji', 'Whole-wheat toast with omelette', 'Ragi dosa with boiled eggs'],
    ['Curd and papaya', 'Boiled egg and orange', 'Apple with curd', 'Banana and almonds', 'Papaya and pumpkin seeds', 'Buttermilk and guava', 'Roasted chana and fruit'],
    ['Rice with chicken curry and vegetables', 'Chapati with grilled chicken', 'Rice with fish curry and vegetables', 'Chicken and vegetable pulao', 'Rice with egg curry and salad', 'Chapati with fish curry', 'Rice with chicken and dal'],
    ['Roasted chana and banana', 'Boiled egg and fruit', 'Peanut sundal', 'Curd with fruit', 'Roasted makhana', 'Sprouts salad', 'Banana with nuts'],
    ['Chapati with egg curry', 'Rice with grilled fish', 'Chapati with chicken stew', 'Dosa with egg curry', 'Vegetable khichdi with boiled eggs', 'Chapati with fish curry', 'Rice with chicken and vegetables'],
  ],
  Vegetarian: [
    ['Oats with banana and nuts', 'Idli with sambar', 'Vegetable poha with peanuts', 'Ragi dosa with sambar', 'Vegetable upma with curd', 'Dosa with sambar', 'Besan chilla with curd'],
    ['Sprouts salad', 'Apple with almonds', 'Banana and walnuts', 'Papaya bowl with seeds', 'Roasted chana and orange', 'Seasonal fruit with nuts', 'Guava and pumpkin seeds'],
    ['Rice, dal, paneer and vegetables', 'Chapati with chana masala', 'Rice with rajma and salad', 'Vegetable pulao with curd', 'Rice, sambar and paneer', 'Chapati with paneer bhurji', 'Rice with dal and mixed vegetables'],
    ['Curd and seasonal fruit', 'Roasted makhana', 'Peanut sundal', 'Buttermilk and banana', 'Sprouts chaat', 'Fruit and nuts', 'Steamed green gram sundal'],
    ['Chapati with paneer curry', 'Vegetable khichdi with curd', 'Dosa with sambar', 'Chapati with mixed dal', 'Vegetable pulao with paneer', 'Ragi dosa with sambar', 'Chapati with soya chunk curry'],
  ],
};

const WEEKLY_PORTIONS = [
  ['Oats 50 g, banana 1 medium, nuts 10 g', 'One serving, prepared with vegetables and light oil', 'Two medium dosas with one cup sambar', 'One bowl oats with dates 2 pieces', 'Three idlis with one cup sambar', 'One bowl vegetable upma with peanuts', 'Two medium chillas with mint chutney'],
  ['Roasted chana 30 g and one small guava', 'One medium apple and almonds 10 g', 'One small banana and walnuts 10 g', 'Papaya 1 cup', 'Dates 2 pieces and roasted peanuts 15 g', 'One pear and pumpkin seeds 10 g', 'One cup seasonal fruit'],
  ['Cooked rice 150 g, dal 150 g, protein source 100 g, vegetables 1 cup', 'Two chapatis, chickpeas 150 g and salad', 'Cooked rice 150 g, rajma 150 g and salad', 'Millet rice 150 g, tofu or paneer 100 g and vegetables', 'One serving lemon rice and one cup lentil sundal', 'Cooked rice 150 g, mixed beans 150 g and vegetables', 'Two chapatis and soya chunks 100 g cooked'],
  ['One cup sprouts with lemon and cucumber', 'Hummus 3 tbsp with carrot sticks', 'Roasted makhana 25 g', 'One cup peanut sundal', 'One cup corn and cucumber salad', 'One cup steamed green gram', 'One small banana and peanut butter 1 tbsp'],
  ['Two chapatis, protein curry 120 g and vegetables 1 cup', 'One bowl vegetable khichdi and tofu or curd', 'Two medium dosas with one cup sambar', 'Two chapatis and chickpea curry 150 g', 'One bowl vegetable pulao and one cup dal', 'Two ragi dosas with protein bhurji', 'Cooked rice 150 g and one bowl lentil vegetable stew'],
];

function summarizeMeals(meals) {
  return meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.calories,
      protein: acc.protein + meal.protein,
      carbs: acc.carbs + meal.carbs,
      fat: acc.fat + meal.fat,
      fibre: acc.fibre + meal.fibre,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fibre: 0 }
  );
}

function getGoalTip(goal = '') {
  const g = String(goal).trim().toLowerCase();
  if (g === 'weight loss') return 'Portions are scaled for a gentle calorie deficit while emphasizing protein and fibre to keep you satisfied.';
  if (g === 'weight gain') return 'Portions are scaled slightly upward with calorie-dense whole foods to support healthy lean weight gain.';
  if (g === 'general fitness') return 'Balanced energy and protein timing support workouts, muscle recovery, and steady all-day focus.';
  return 'Meals are calibrated to your daily maintenance calories for balanced energy and long-term consistency.';
}

function scaleMeal(meal, scaleFactor, goal) {
  const g = String(goal || '').toLowerCase();
  const proteinBoost = g === 'weight loss' ? 1.08 : g === 'weight gain' ? 1.05 : 1;
  return {
    ...meal,
    calories: Math.round(meal.calories * scaleFactor),
    protein: Math.round(meal.protein * scaleFactor * proteinBoost),
    carbs: Math.round(meal.carbs * scaleFactor),
    fat: Math.round(meal.fat * scaleFactor),
    fibre: Math.round(meal.fibre * Math.max(0.85, Math.min(scaleFactor, 1.35))),
    portionScale: Number(scaleFactor.toFixed(2)),
  };
}

function getDailyMealPlan(preference, options = {}) {
  const { targetCalories = null, goal = '', allergies = '', dietaryRestrictions = '' } = options;
  const baseMeals = getBaseMealsByPreference(preference);
  const baseTotals = summarizeMeals(baseMeals);
  const scaleFactor =
    targetCalories && Number.isFinite(targetCalories) && targetCalories > 0
      ? Math.max(0.65, Math.min(targetCalories / baseTotals.calories, 1.85))
      : 1;

  const allergyTokens = parseAllergyTokens(allergies, dietaryRestrictions);
  const substitutionsSet = new Set();

  const meals = baseMeals.map((raw) => {
    const scaled = scaleMeal(raw, scaleFactor, goal);
    const dish = applyAllergySubstitutions(scaled.dish, allergyTokens, substitutionsSet);
    const portion = applyAllergySubstitutions(scaled.portion, allergyTokens, substitutionsSet);
    const foods = (scaled.foods || []).map((f) =>
      applyAllergySubstitutions(f, allergyTokens, substitutionsSet)
    );
    const substituted = dish !== scaled.dish || portion !== scaled.portion;
    return {
      ...scaled,
      dish,
      portion,
      foods,
      substituted,
    };
  });

  const totals = summarizeMeals(meals);
  return {
    meals,
    totals,
    scaleFactor: Number(scaleFactor.toFixed(2)),
    substitutions: Array.from(substitutionsSet),
    goalTip: getGoalTip(goal),
  };
}

function getWeeklyMealPlan(preference, options = {}) {
  const { targetCalories = null, goal = '', allergies = '', dietaryRestrictions = '' } = options;
  const normalized = normalizeDietPreference(preference);
  const baseMeals = getBaseMealsByPreference(normalized);
  const baseTotals = summarizeMeals(baseMeals);
  const scaleFactor =
    targetCalories && Number.isFinite(targetCalories) && targetCalories > 0
      ? Math.max(0.65, Math.min(targetCalories / baseTotals.calories, 1.85))
      : 1;

  const dishesByMeal = WEEKLY_DISHES[normalized];
  const allergyTokens = parseAllergyTokens(allergies, dietaryRestrictions);
  const substitutionsSet = new Set();

  const weeklyPlan = WEEK_DAYS.map((day, dayIndex) => {
    const meals = baseMeals.map((base, mealIndex) => {
      const variance = 0.95 + ((dayIndex + mealIndex) % 4) * 0.035;
      const effectiveFactor = scaleFactor * variance;
      const scaled = scaleMeal(base, effectiveFactor, goal);
      const rawDish = dishesByMeal[mealIndex][dayIndex];
      const rawPortion = WEEKLY_PORTIONS[mealIndex][dayIndex];
      const dish = applyAllergySubstitutions(rawDish, allergyTokens, substitutionsSet);
      const portion = applyAllergySubstitutions(rawPortion, allergyTokens, substitutionsSet);
      return {
        meal: base.meal,
        time: base.time,
        dish,
        portion,
        calories: scaled.calories,
        protein: scaled.protein,
        carbs: scaled.carbs,
        fat: scaled.fat,
        fibre: scaled.fibre,
        substituted: dish !== rawDish || portion !== rawPortion,
      };
    });

    const summary = summarizeMeals(meals);

    return {
      day,
      breakfast: meals[0].dish,
      lunch: meals[2].dish,
      snacks: meals[3].dish,
      dinner: meals[4].dish,
      meals,
      summary,
    };
  });

  return {
    weeklyPlan,
    substitutions: Array.from(substitutionsSet),
    scaleFactor: Number(scaleFactor.toFixed(2)),
    goalTip: getGoalTip(goal),
  };
}

function generatePersonalizedGroceryList(dietaryPreference = 'Vegetarian', allergies = '', dietaryRestrictions = '') {
  const normalized = normalizeDietPreference(dietaryPreference);
  const allergyTokens = parseAllergyTokens(allergies, dietaryRestrictions);
  const substitutions = new Set();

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
    { name: 'Leafy spinach', quantity: '2 bunches', category: 'Vegetables' },
    { name: 'Green gram', quantity: '500 g', category: 'Pulses' },
    { name: 'Toor dal', quantity: '500 g', category: 'Pulses' },
    { name: 'Chickpeas', quantity: '250 g', category: 'Pulses' },
    { name: 'Peanuts', quantity: '150 g', category: 'Nuts & Seeds' },
    { name: 'Mixed nuts', quantity: '100 g', category: 'Nuts & Seeds' },
    { name: 'Dates', quantity: '100 g', category: 'Nuts & Seeds' },
    { name: 'Cold-pressed cooking oil', quantity: '250 ml', category: 'Pantry' },
    { name: 'Lemon', quantity: '5 pieces', category: 'Pantry' },
    { name: 'Fresh ginger & garlic', quantity: '150 g', category: 'Pantry' },
  ];

  if (normalized === 'Vegan') {
    items.push(
      { name: 'Tofu', quantity: '500 g', category: 'Protein' },
      { name: 'Soya chunks', quantity: '250 g', category: 'Protein' },
      { name: 'Fortified plant milk', quantity: '1 litre', category: 'Pantry' },
    );
  } else if (normalized === 'Non-Vegetarian') {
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

  // Apply allergen-aware filtering/swaps for the grocery list
  const adjusted = [];
  const seen = new Set();

  for (const item of items) {
    const lower = item.name.toLowerCase();
    let nextItem = { ...item };

    if (allergyTokens.includes('peanut') && lower.includes('peanut')) {
      nextItem = { name: 'Pumpkin seeds', quantity: '150 g', category: 'Nuts & Seeds', substituted: true };
      substitutions.add('Swapped Peanuts → Pumpkin seeds');
    } else if (allergyTokens.includes('nuts') && lower.includes('nut')) {
      nextItem = { name: 'Sunflower & chia seeds', quantity: '100 g', category: 'Nuts & Seeds', substituted: true };
      substitutions.add('Swapped Mixed nuts → Sunflower & chia seeds');
    } else if (allergyTokens.includes('dairy') && ['paneer', 'milk', 'curd'].some((k) => lower.includes(k))) {
      if (lower.includes('paneer')) {
        nextItem = { name: 'Firm tofu', quantity: '400 g', category: 'Protein', substituted: true };
        substitutions.add('Swapped Paneer → Firm tofu');
      } else if (lower.includes('milk')) {
        nextItem = { name: 'Fortified oat milk', quantity: '1 litre', category: 'Pantry', substituted: true };
        substitutions.add('Swapped Milk → Fortified oat milk');
      } else {
        nextItem = { name: 'Coconut yogurt', quantity: '400 g', category: 'Pantry', substituted: true };
        substitutions.add('Swapped Curd → Coconut yogurt');
      }
    } else if (allergyTokens.includes('gluten') && lower.includes('whole wheat')) {
      nextItem = { name: 'Jowar / millet flour', quantity: '1 kg', category: 'Grains', substituted: true };
      substitutions.add('Swapped Whole wheat flour → Jowar / millet flour');
    } else if (allergyTokens.includes('soy') && (lower.includes('tofu') || lower.includes('soya'))) {
      nextItem = { name: 'Extra chickpeas', quantity: '500 g', category: 'Pulses', substituted: true };
      substitutions.add('Swapped Soy/Tofu → Extra chickpeas');
    } else if (allergyTokens.includes('egg') && lower.includes('egg')) {
      nextItem = { name: 'Paneer or tofu', quantity: '300 g', category: 'Protein', substituted: true };
      substitutions.add('Swapped Eggs → Paneer or tofu');
    } else if (allergyTokens.includes('fish') && lower.includes('fish')) {
      nextItem = { name: 'Extra chicken breast', quantity: '300 g', category: 'Protein', substituted: true };
      substitutions.add('Swapped Fish → Extra chicken breast');
    } else if (allergyTokens.includes('chicken') && lower.includes('chicken')) {
      nextItem = { name: 'Extra chickpeas & lentils', quantity: '400 g', category: 'Pulses', substituted: true };
      substitutions.add('Swapped Chicken → Extra chickpeas & lentils');
    }

    if (!seen.has(nextItem.name.toLowerCase())) {
      seen.add(nextItem.name.toLowerCase());
      adjusted.push(nextItem);
    }
  }

  return {
    items: adjusted,
    substitutions: Array.from(substitutions)
  };
}

module.exports = {
  normalizeDietPreference,
  getDailyMealPlan,
  getWeeklyMealPlan,
  generatePersonalizedGroceryList,
};
