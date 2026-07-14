import React, { createContext, useContext, useState, useCallback } from 'react';
import { getStoredMeals, saveMeal, deleteMeal, updateMeal, initMealsWithMock } from '../utils/storage';
import { getDemoMeals } from '../data/mockData';

const MealContext = createContext(null);

export function MealProvider({ children }) {
  const [meals, setMeals] = useState(() => initMealsWithMock(getDemoMeals()));

  const addMeal = useCallback((meal) => {
    const newMeal = saveMeal(meal);
    setMeals((prev) => [...prev, newMeal]);
    return newMeal;
  }, []);

  const removeMeal = useCallback((id) => {
    const updated = deleteMeal(id);
    setMeals(updated);
  }, []);

  const editMeal = useCallback((id, updates) => {
    const updated = updateMeal(id, updates);
    setMeals(updated);
  }, []);

  return (
    <MealContext.Provider value={{ meals, addMeal, removeMeal, editMeal }}>
      {children}
    </MealContext.Provider>
  );
}

export function useMeals() {
  const ctx = useContext(MealContext);
  if (!ctx) throw new Error('useMeals must be used within MealProvider');
  return ctx;
}
