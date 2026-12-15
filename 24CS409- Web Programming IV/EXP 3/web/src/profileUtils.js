export const GENDER_OPTIONS = ['Male', 'Female', 'Other'];

export const ACTIVITY_OPTIONS = [
  { value: 'Sedentary', label: 'Sedentary (little or no exercise)' },
  { value: 'Light', label: 'Light (light exercise 1–3 days/week)' },
  { value: 'Moderate', label: 'Moderate (moderate exercise 3–5 days/week)' },
  { value: 'Active', label: 'Active (hard exercise 6–7 days/week)' },
  { value: 'Very Active', label: 'Very Active (intense daily training)' },
];

export const GOAL_OPTIONS = ['Weight Loss', 'Weight Gain', 'Maintain Weight'];

export const DIET_OPTIONS = ['Vegetarian', 'Non-Vegetarian', 'Vegan'];

export const EXERCISE_OPTIONS = [
  'Gym Workout',
  'Walking',
  'Running',
  'Yoga',
  'Home Workout',
  'No Exercise',
];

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
  return {
    name: profileData?.name || currentUser?.name || '',
    age: profileData?.age ? String(profileData.age) : '',
    gender: GENDER_OPTIONS.includes(profileData?.gender) ? profileData.gender : 'Male',
    height: profileData?.height ? String(profileData.height) : '',
    weight: profileData?.weight ? String(profileData.weight) : '',
    activityLevel: normalizeActivityLevel(profileData?.activityLevel),
    goal: GOAL_OPTIONS.includes(profileData?.goal) ? profileData.goal : 'Weight Gain',
    dietaryPreference: DIET_OPTIONS.includes(profileData?.dietaryPreference)
      ? profileData.dietaryPreference
      : 'Vegetarian',
    exercise: EXERCISE_OPTIONS.includes(profileData?.exercise)
      ? profileData.exercise
      : 'Gym Workout',
    allergies: profileData?.allergies || '',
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
