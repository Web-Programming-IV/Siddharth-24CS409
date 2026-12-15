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
        calories: 420,
        protein: 14,
        carbs: 61,
        fat: 14,
        fibre: 10,
      },
      {
        meal: 'Mid-Morning Snack',
        time: '10:30 AM',
        dish: 'Roasted chana and guava',
        portion: 'Roasted chana 30 g, guava 1 small',
        foods: ['Roasted chana (30 g)', 'Guava (1 small)'],
        calories: 170,
        protein: 7,
        carbs: 29,
        fat: 3,
        fibre: 8,
      },
      {
        meal: 'Lunch',
        time: '1:00 PM',
        dish: 'Rice, dal, tofu and vegetables',
        portion: 'Cooked rice 150 g, dal 150 g, tofu 100 g, vegetables 1 cup',
        foods: ['Cooked rice (150 g)', 'Dal (150 g)', 'Tofu (100 g)', 'Vegetables (1 cup)'],
        calories: 560,
        protein: 27,
        carbs: 78,
        fat: 14,
        fibre: 12,
      },
      {
        meal: 'Evening Snack',
        time: '4:30 PM',
        dish: 'Sprouts sundal',
        portion: 'Mixed sprouts 1 cup, lemon and cucumber',
        foods: ['Mixed sprouts (1 cup)', 'Lemon', 'Cucumber'],
        calories: 190,
        protein: 12,
        carbs: 30,
        fat: 3,
        fibre: 8,
      },
      {
        meal: 'Dinner',
        time: '7:30 PM',
        dish: 'Chapati with tofu curry',
        portion: 'Chapati 2 medium, tofu 120 g, vegetables 1 cup',
        foods: ['Chapati (2 medium)', 'Tofu curry (120 g)', 'Vegetables (1 cup)'],
        calories: 500,
        protein: 25,
        carbs: 60,
        fat: 15,
        fibre: 10,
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
        calories: 390,
        protein: 23,
        carbs: 42,
        fat: 14,
        fibre: 7,
      },
      {
        meal: 'Mid-Morning Snack',
        time: '10:30 AM',
        dish: 'Curd and papaya',
        portion: 'Plain curd 150 g, papaya 1 cup',
        foods: ['Plain curd (150 g)', 'Papaya (1 cup)'],
        calories: 160,
        protein: 7,
        carbs: 25,
        fat: 4,
        fibre: 3,
      },
      {
        meal: 'Lunch',
        time: '1:00 PM',
        dish: 'Rice with chicken curry and vegetables',
        portion: 'Cooked rice 150 g, cooked chicken 120 g, vegetables 1 cup',
        foods: ['Cooked rice (150 g)', 'Chicken curry (120 g)', 'Vegetables (1 cup)'],
        calories: 570,
        protein: 38,
        carbs: 62,
        fat: 16,
        fibre: 7,
      },
      {
        meal: 'Evening Snack',
        time: '4:30 PM',
        dish: 'Roasted chana and banana',
        portion: 'Roasted chana 30 g, banana 1 small',
        foods: ['Roasted chana (30 g)', 'Banana (1 small)'],
        calories: 190,
        protein: 7,
        carbs: 35,
        fat: 3,
        fibre: 6,
      },
      {
        meal: 'Dinner',
        time: '7:30 PM',
        dish: 'Chapati with egg curry',
        portion: 'Chapati 2 medium, eggs 2, vegetables 1 cup',
        foods: ['Chapati (2 medium)', 'Egg curry (2 eggs)', 'Vegetables (1 cup)'],
        calories: 500,
        protein: 25,
        carbs: 52,
        fat: 18,
        fibre: 8,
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
      calories: 410,
      protein: 16,
      carbs: 58,
      fat: 13,
      fibre: 8,
    },
    {
      meal: 'Mid-Morning Snack',
      time: '10:30 AM',
      dish: 'Sprouts salad',
      portion: 'Steamed green gram sprouts 1 cup, cucumber and lemon',
      foods: ['Green gram sprouts (1 cup)', 'Cucumber', 'Lemon'],
      calories: 160,
      protein: 10,
      carbs: 27,
      fat: 2,
      fibre: 7,
    },
    {
      meal: 'Lunch',
      time: '1:00 PM',
      dish: 'Rice, dal, paneer and vegetables',
      portion: 'Cooked rice 150 g, dal 150 g, paneer 75 g, vegetables 1 cup',
      foods: ['Cooked rice (150 g)', 'Dal (150 g)', 'Paneer (75 g)', 'Vegetables (1 cup)'],
      calories: 570,
      protein: 28,
      carbs: 68,
      fat: 18,
      fibre: 10,
    },
    {
      meal: 'Evening Snack',
      time: '4:30 PM',
      dish: 'Curd and seasonal fruit',
      portion: 'Plain curd 150 g, one seasonal fruit',
      foods: ['Plain curd (150 g)', 'Seasonal fruit (1 serving)'],
      calories: 180,
      protein: 7,
      carbs: 30,
      fat: 4,
      fibre: 4,
    },
    {
      meal: 'Dinner',
      time: '7:30 PM',
      dish: 'Chapati with paneer curry',
      portion: 'Chapati 2 medium, paneer 100 g, vegetables 1 cup',
      foods: ['Chapati (2 medium)', 'Paneer curry (100 g)', 'Vegetables (1 cup)'],
      calories: 500,
      protein: 25,
      carbs: 52,
      fat: 19,
      fibre: 9,
    },
  ];
}

const WEEKLY_DISHES = {
  Vegan: [
    [
      'Oats, banana and peanut butter',
      'Vegetable poha with peanuts',
      'Ragi dosa with sambar',
      'Oats porridge with dates',
      'Idli with sambar',
      'Vegetable upma',
      'Besan chilla',
    ],
    [
      'Roasted chana and guava',
      'Apple with almonds',
      'Banana and walnuts',
      'Papaya bowl',
      'Dates and roasted peanuts',
      'Pear and pumpkin seeds',
      'Seasonal fruit bowl',
    ],
    [
      'Rice, dal, tofu and vegetables',
      'Chapati with chickpea curry',
      'Rice with rajma and salad',
      'Millet rice with tofu curry',
      'Lemon rice with lentil sundal',
      'Rice with mixed bean curry',
      'Chapati with soya chunk curry',
    ],
    [
      'Sprouts sundal',
      'Hummus with carrot sticks',
      'Roasted makhana',
      'Peanut sundal',
      'Corn and cucumber salad',
      'Steamed green gram',
      'Banana with peanut butter',
    ],
    [
      'Chapati with tofu curry',
      'Vegetable khichdi with tofu',
      'Dosa with sambar',
      'Chapati with chana masala',
      'Vegetable pulao with dal',
      'Ragi dosa with tofu bhurji',
      'Rice with lentil and vegetable stew',
    ],
  ],
  'Non-Vegetarian': [
    [
      'Boiled eggs, whole-wheat toast and fruit',
      'Vegetable omelette with toast',
      'Oats with boiled eggs',
      'Egg dosa with chutney',
      'Idli with egg bhurji',
      'Whole-wheat toast with omelette',
      'Ragi dosa with boiled eggs',
    ],
    [
      'Curd and papaya',
      'Boiled egg and orange',
      'Apple with curd',
      'Banana and almonds',
      'Papaya and pumpkin seeds',
      'Buttermilk and guava',
      'Roasted chana and fruit',
    ],
    [
      'Rice with chicken curry and vegetables',
      'Chapati with grilled chicken',
      'Rice with fish curry and vegetables',
      'Chicken and vegetable pulao',
      'Rice with egg curry and salad',
      'Chapati with fish curry',
      'Rice with chicken and dal',
    ],
    [
      'Roasted chana and banana',
      'Boiled egg and fruit',
      'Peanut sundal',
      'Curd with fruit',
      'Roasted makhana',
      'Sprouts salad',
      'Banana with nuts',
    ],
    [
      'Chapati with egg curry',
      'Rice with grilled fish',
      'Chapati with chicken stew',
      'Dosa with egg curry',
      'Vegetable khichdi with boiled eggs',
      'Chapati with fish curry',
      'Rice with chicken and vegetables',
    ],
  ],
  Vegetarian: [
    [
      'Oats with banana and nuts',
      'Idli with sambar',
      'Vegetable poha with peanuts',
      'Ragi dosa with sambar',
      'Vegetable upma with curd',
      'Dosa with sambar',
      'Besan chilla with curd',
    ],
    [
      'Sprouts salad',
      'Apple with almonds',
      'Banana and walnuts',
      'Papaya bowl with seeds',
      'Roasted chana and orange',
      'Seasonal fruit with nuts',
      'Guava and pumpkin seeds',
    ],
    [
      'Rice, dal, paneer and vegetables',
      'Chapati with chana masala',
      'Rice with rajma and salad',
      'Vegetable pulao with curd',
      'Rice, sambar and paneer',
      'Chapati with paneer bhurji',
      'Rice with dal and mixed vegetables',
    ],
    [
      'Curd and seasonal fruit',
      'Roasted makhana',
      'Peanut sundal',
      'Buttermilk and banana',
      'Sprouts chaat',
      'Fruit and nuts',
      'Steamed green gram sundal',
    ],
    [
      'Chapati with paneer curry',
      'Vegetable khichdi with curd',
      'Dosa with sambar',
      'Chapati with mixed dal',
      'Vegetable pulao with paneer',
      'Ragi dosa with sambar',
      'Chapati with soya chunk curry',
    ],
  ],
};

const WEEKLY_PORTIONS = [
  [
    'Oats 50 g, banana 1 medium, nuts 10 g',
    'One serving, prepared with vegetables and a small amount of oil',
    'Two medium dosas with one cup sambar',
    'One bowl oats with dates 2 pieces',
    'Three idlis with one cup sambar',
    'One bowl vegetable upma with peanuts',
    'Two medium chillas with chutney',
  ],
  [
    'Roasted chana 30 g and one small guava',
    'One medium apple and almonds 10 g',
    'One small banana and walnuts 10 g',
    'Papaya 1 cup',
    'Dates 2 pieces and roasted peanuts 15 g',
    'One pear and pumpkin seeds 10 g',
    'One cup seasonal fruit',
  ],
  [
    'Cooked rice 150 g, dal 150 g, protein source 100 g, vegetables 1 cup',
    'Two chapatis, chickpeas 150 g and salad',
    'Cooked rice 150 g, rajma 150 g and salad',
    'Millet rice 150 g, tofu or paneer 100 g and vegetables',
    'One serving lemon rice and one cup lentil sundal',
    'Cooked rice 150 g, mixed beans 150 g and vegetables',
    'Two chapatis and soya chunks 100 g cooked',
  ],
  [
    'One cup sprouts with lemon and cucumber',
    'Hummus 3 tbsp with carrot sticks',
    'Roasted makhana 25 g',
    'One cup peanut sundal',
    'One cup corn and cucumber salad',
    'One cup steamed green gram',
    'One small banana and peanut butter 1 tbsp',
  ],
  [
    'Two chapatis, protein curry 120 g and vegetables 1 cup',
    'One bowl vegetable khichdi and tofu or curd',
    'Two medium dosas with one cup sambar',
    'Two chapatis and chickpea curry 150 g',
    'One bowl vegetable pulao and one cup dal',
    'Two ragi dosas with protein bhurji',
    'Cooked rice 150 g and one bowl lentil vegetable stew',
  ],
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

function getDailyMealPlan(preference) {
  const meals = getBaseMealsByPreference(preference);
  const totals = summarizeMeals(meals);
  return { meals, totals };
}

function getWeeklyMealPlan(preference) {
  const normalized = normalizeDietPreference(preference);
  const baseMeals = getBaseMealsByPreference(normalized);
  const dishesByMeal = WEEKLY_DISHES[normalized];

  return WEEK_DAYS.map((day, dayIndex) => {
    const meals = baseMeals.map((base, mealIndex) => {
      const factor = 0.94 + ((dayIndex + mealIndex) % 4) * 0.04;
      return {
        meal: base.meal,
        time: base.time,
        dish: dishesByMeal[mealIndex][dayIndex],
        portion: WEEKLY_PORTIONS[mealIndex][dayIndex],
        calories: Math.round(base.calories * factor),
        protein: Math.round(base.protein * factor),
        carbs: Math.round(base.carbs * factor),
        fat: Math.round(base.fat * factor),
        fibre: Math.round(base.fibre * factor),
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
}

module.exports = {
  normalizeDietPreference,
  getDailyMealPlan,
  getWeeklyMealPlan,
};
