export interface TimerSettings {
  exerciseDurationInSeconds: number;
  restDurationInSeconds: number;
}

export const MIN_DURATION_IN_SECONDS = 10;

const STORAGE_KEY = "exercise-timer-settings";
const DEFAULT_SETTINGS: TimerSettings = {
  exerciseDurationInSeconds: 60,
  restDurationInSeconds: 15,
};

class SettingsService {
  private static instance: SettingsService;

  private constructor() {}

  public static getInstance(): SettingsService {
    if (!SettingsService.instance) {
      SettingsService.instance = new SettingsService();
    }
    return SettingsService.instance;
  }

  public getSettings(): TimerSettings {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return { ...DEFAULT_SETTINGS };
      }

      const parsed = JSON.parse(raw) as Partial<TimerSettings>;
      const exercise = Number(parsed.exerciseDurationInSeconds);
      const rest = Number(parsed.restDurationInSeconds);

      return {
        exerciseDurationInSeconds:
          Number.isFinite(exercise) && exercise >= MIN_DURATION_IN_SECONDS
            ? exercise
            : DEFAULT_SETTINGS.exerciseDurationInSeconds,
        restDurationInSeconds:
          Number.isFinite(rest) && rest >= MIN_DURATION_IN_SECONDS
            ? rest
            : DEFAULT_SETTINGS.restDurationInSeconds,
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  public saveSettings(settings: TimerSettings): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors (e.g., private browsing or quota exceeded)
    }
  }
}

export { SettingsService };
