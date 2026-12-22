export const GENDER_OPTIONS = ['Male', 'Female', 'Other'];

export const ACTIVITY_OPTIONS = [
  { value: 'Sedentary', label: 'Sedentary', desc: 'Little or no exercise' },
  { value: 'Light', label: 'Lightly Active', desc: 'Light exercise 1–3 days/week' },
  { value: 'Moderate', label: 'Moderately Active', desc: 'Moderate exercise 3–5 days/week' },
  { value: 'Active', label: 'Active', desc: 'Hard exercise 6–7 days/week' },
  { value: 'Very Active', label: 'Very Active', desc: 'Intense daily training or physical job' },
];

export const GOAL_OPTIONS = [
  { value: 'Weight Loss', label: 'Weight Loss', desc: 'Sustainable fat loss with high protein' },
  { value: 'Weight Gain', label: 'Weight Gain', desc: 'Clean surplus for healthy muscle gain' },
  { value: 'Maintain Weight', label: 'Maintain Weight', desc: 'Steady energy and balanced nutrition' },
  { value: 'General Fitness', label: 'General Fitness', desc: 'Improve stamina, recovery, and wellness' },
];

export const DIET_OPTIONS = [
  { value: 'Vegetarian', label: 'Vegetarian', desc: 'Plant foods with dairy & paneer' },
  { value: 'Non-Vegetarian', label: 'Non-Vegetarian', desc: 'Includes eggs, chicken & fish' },
  { value: 'Vegan', label: 'Vegan', desc: '100% plant-based whole foods' },
];

export const EXERCISE_OPTIONS = [
  'Gym Workout',
  'Walking',
  'Running',
  'Yoga',
  'Home Workout',
  'Cycling / Sports',
  'No Exercise',
];

export const WORKOUT_FREQUENCY_OPTIONS = [
  '0 days/week',
  '1–2 days/week',
  '3–4 days/week',
  '5–6 days/week',
  'Daily (7 days/week)',
];

export const COMMON_ALLERGIES = ['Peanuts', 'Tree Nuts', 'Dairy', 'Gluten', 'Soy', 'Eggs', 'Fish'];

export function normalizeActivityLevel(value) {
  const normalized = String(value || '').trim().toLowerCase();
  if (normalized === 'lightly active' || normalized === 'light') return 'Light';
  if (normalized === 'moderately active' || normalized === 'moderate') return 'Moderate';
  if (normalized === 'active') return 'Active';
  if (normalized === 'very active') return 'Very Active';
  if (normalized === 'sedentary') return 'Sedentary';
  return 'Moderate';
}

export function buildProfileFormState(profileData, currentUser) {
  const validGoals = GOAL_OPTIONS.map((g) => g.value);
  const validDiets = DIET_OPTIONS.map((d) => d.value);
  return {
    name: profileData?.name || currentUser?.name || '',
    age: profileData?.age ? String(profileData.age) : '',
    gender: GENDER_OPTIONS.includes(profileData?.gender) ? profileData.gender : 'Male',
    height: profileData?.height ? String(profileData.height) : '',
    weight: profileData?.weight ? String(profileData.weight) : '',
    activityLevel: normalizeActivityLevel(profileData?.activityLevel),
    goal: validGoals.includes(profileData?.goal) ? profileData.goal : 'General Fitness',
    dietaryPreference: validDiets.includes(profileData?.dietaryPreference)
      ? profileData.dietaryPreference
      : 'Vegetarian',
    exercise: EXERCISE_OPTIONS.includes(profileData?.exercise)
      ? profileData.exercise
      : 'Gym Workout',
    workoutFrequency: WORKOUT_FREQUENCY_OPTIONS.includes(profileData?.workoutFrequency)
      ? profileData.workoutFrequency
      : '3–4 days/week',
    allergies: profileData?.allergies || '',
    dietaryRestrictions: profileData?.dietaryRestrictions || '',
  };
}

export function validateProfileForm(form) {
  const age = Number(form.age);
  const height = Number(form.height);
  const weight = Number(form.weight);

  if (!String(form.name || '').trim()) {
    return 'Full name is required.';
  }
  if (!Number.isFinite(age) || age < 18 || age > 100) {
    return 'Age must be between 18 and 100.';
  }
  if (!Number.isFinite(height) || height < 100 || height > 250) {
    return 'Height must be between 100 and 250 cm.';
  }
  if (!Number.isFinite(weight) || weight < 25 || weight > 350) {
    return 'Weight must be between 25 and 350 kg.';
  }
  return '';
}

export function calculateQuickBmi(heightCm, weightKg) {
  const h = Number(heightCm);
  const w = Number(weightKg);
  if (!Number.isFinite(h) || !Number.isFinite(w) || h < 100 || h > 250 || w < 25 || w > 350) {
    return null;
  }
  const bmi = w / Math.pow(h / 100, 2);
  let category = 'Normal weight';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi < 25) category = 'Normal weight';
  else if (bmi < 30) category = 'Overweight';
  else category = 'Obesity range';
  return { bmi: Number(bmi.toFixed(1)), category };
}
