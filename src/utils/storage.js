// localStorage persistence for meal records
const STORAGE_KEY = 'everybite_meals';

export function getStoredMeals() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveMeal(meal) {
  const meals = getStoredMeals();
  const newMeal = {
    ...meal,
    id: meal.id || Date.now(),
    createdAt: meal.createdAt || new Date().toISOString(),
  };
  meals.push(newMeal);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(meals));
  return newMeal;
}

export function deleteMeal(id) {
  const meals = getStoredMeals().filter((m) => m.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(meals));
  return meals;
}

export function updateMeal(id, updates) {
  const meals = getStoredMeals();
  const idx = meals.findIndex((m) => m.id === id);
  if (idx === -1) return meals;
  meals[idx] = { ...meals[idx], ...updates };
  // Recalculate totals if foods changed
  if (updates.foods) {
    meals[idx].totalCalories = updates.foods.reduce((s, f) => s + (f.calories || 0), 0);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(meals));
  return meals;
}

// Seed localStorage with mock data only on first visit
export function initMealsWithMock(mockMeals) {
  const existing = getStoredMeals();
  if (existing.length === 0) {
    const seeded = mockMeals.map((m) => ({
      ...m,
      createdAt: m.date ? new Date(m.date + 'T' + (m.time || '12:00') + ':00').toISOString() : new Date().toISOString(),
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
  return existing;
}
