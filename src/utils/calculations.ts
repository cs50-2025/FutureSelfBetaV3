import { UserHabits, SimulationMetrics, ProjectionPoint } from '../types';

export const calculateMetrics = (habits: UserHabits): SimulationMetrics => {
  const { sleepHours, studyHours, screenTime, exerciseDays, stressLevel } = habits;

  // Normalize inputs to 0-1 scale roughly for internal calc
  const sleepFactor = Math.min(Math.max((sleepHours - 4) / 6, 0), 1); // 4h is bad, 10h is good
  const studyFactor = Math.min(studyHours / 10, 1); // Assuming daily hours, >10 is max
  const screenFactor = Math.min(screenTime / 12, 1); // >12 is bad
  const exerciseFactor = exerciseDays / 7;
  const stressFactor = (stressLevel - 1) / 9;

  // Academic Score: Increases with Study/Sleep, decreases with ScreenTime/Stress
  let academicScore = 50 + (studyFactor * 40) + (sleepFactor * 20) - (screenFactor * 10) - (stressFactor * 20);
  academicScore = Math.min(Math.max(academicScore, 0), 100);

  // Burnout Risk: Increases with Stress/ScreenTime/Over-studying, decreases with Sleep/Exercise
  // Over-studying penalty: if study > 8h
  const overStudy = Math.max(studyHours - 8, 0) * 5;
  let burnoutRisk = 20 + (stressFactor * 40) + (screenFactor * 20) + overStudy - (sleepFactor * 30) - (exerciseFactor * 20);
  burnoutRisk = Math.min(Math.max(burnoutRisk, 0), 100);

  // Health Score: Increases with Exercise/Sleep, decreases with Stress
  let healthScore = 40 + (exerciseFactor * 50) + (sleepFactor * 30) - (stressFactor * 20) - (screenFactor * 10);
  healthScore = Math.min(Math.max(healthScore, 0), 100);

  // Projections
  const projectionData: ProjectionPoint[] = [];
  const currentYear = new Date().getFullYear();

  let currentAcademic = academicScore;
  let currentBurnout = burnoutRisk;
  let currentHealth = healthScore;

  for (let i = 0; i < 5; i++) {
    const year = currentYear + i;
    
    // Trends
    const burnoutDrag = currentBurnout > 70 ? 1.5 : 1.0;
    
    // Academic trend
    if (habits.studyHours > 2 && habits.sleepHours > 6) {
      currentAcademic += 2 / burnoutDrag;
    } else {
      currentAcademic -= 2 * burnoutDrag;
    }

    // Burnout trend
    if (habits.stressLevel > 6 || habits.sleepHours < 6) {
      currentBurnout += 3;
    } else {
      currentBurnout -= 2;
    }

    // Health trend
    if (habits.exerciseDays > 2 && habits.sleepHours > 6) {
      currentHealth += 1 / burnoutDrag;
    } else {
      currentHealth -= 3 * burnoutDrag;
    }

    // Clamp values
    currentAcademic = Math.min(Math.max(currentAcademic, 0), 100);
    currentBurnout = Math.min(Math.max(currentBurnout, 0), 100);
    currentHealth = Math.min(Math.max(currentHealth, 0), 100);

    projectionData.push({
      year,
      academic: Math.round(currentAcademic),
      burnout: Math.round(currentBurnout),
      health: Math.round(currentHealth),
    });
  }

  return {
    academicScore: Math.round(academicScore),
    burnoutRisk: Math.round(burnoutRisk),
    healthScore: Math.round(healthScore),
    projectionData,
  };
};
