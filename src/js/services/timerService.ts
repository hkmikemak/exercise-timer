import { longBeep, shortBeep } from "../helpers/beeper";
import { speak } from "../helpers/voiceSpeaker";
import { MIN_DURATION_IN_SECONDS, SettingsService } from "./settingsService";

export enum TimerMode {
  IDLE,
  COUNTDOWN,
  EXERCISE,
  REST,
}

export interface TimerState {
  mode: TimerMode;
  isPaused: boolean;
  totalSets: number;
  countdown: number;
  displayText: string;
  exerciseDurationInSeconds: number;
  restDurationInSeconds: number;
}

const COUNTDOWN_DURATION_IN_SECONDS = 5;
const TICK_INTERVAL_MS = 100;

class TimerService {
  private static instance: TimerService;

  private readonly settingsService = SettingsService.getInstance();
  private readonly listeners = new Set<(state: TimerState) => void>();

  private _mode: TimerMode = TimerMode.IDLE;
  private _isPaused = true;
  private _totalSets = 1;
  private _countdown = COUNTDOWN_DURATION_IN_SECONDS;
  private _exerciseDurationInSeconds: number;
  private _restDurationInSeconds: number;

  private remainingMs = COUNTDOWN_DURATION_IN_SECONDS * 1000;
  private endTime = 0;
  private intervalId: ReturnType<typeof setInterval> | null = null;

  private constructor() {
    const savedSettings = this.settingsService.getSettings();
    this._exerciseDurationInSeconds = savedSettings.exerciseDurationInSeconds;
    this._restDurationInSeconds = savedSettings.restDurationInSeconds;
  }

  public static getInstance(): TimerService {
    if (!TimerService.instance) {
      TimerService.instance = new TimerService();
    }
    return TimerService.instance;
  }

  public get mode(): TimerMode {
    return this._mode;
  }

  public get isPaused(): boolean {
    return this._isPaused;
  }

  public get totalSets(): number {
    return this._totalSets;
  }

  public get countdown(): number {
    return this._countdown;
  }

  public get exerciseDurationInSeconds(): number {
    return this._exerciseDurationInSeconds;
  }

  public get restDurationInSeconds(): number {
    return this._restDurationInSeconds;
  }

  public get displayText(): string {
    return new Date(Math.max(0, this._countdown) * 1000).toISOString().substring(11, 19);
  }

  public getState(): TimerState {
    return {
      mode: this._mode,
      isPaused: this._isPaused,
      totalSets: this._totalSets,
      countdown: this._countdown,
      displayText: this.displayText,
      exerciseDurationInSeconds: this._exerciseDurationInSeconds,
      restDurationInSeconds: this._restDurationInSeconds,
    };
  }

  public subscribe(listener: (state: TimerState) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public start(): void {
    if (!this._isPaused) {
      return;
    }

    if (this._mode === TimerMode.IDLE) {
      this._mode = TimerMode.COUNTDOWN;
      this._countdown = COUNTDOWN_DURATION_IN_SECONDS;
      this.remainingMs = COUNTDOWN_DURATION_IN_SECONDS * 1000;
    }

    this._isPaused = false;
    this.endTime = Date.now() + this.remainingMs;
    this.clearInterval();
    this.intervalId = setInterval(() => this.tick(), TICK_INTERVAL_MS);
    this.notify();
  }

  public pause(): void {
    if (this._isPaused) {
      return;
    }

    this._isPaused = true;
    this.remainingMs = Math.max(0, this.endTime - Date.now());
    this.clearInterval();
    this.notify();
  }

  public togglePause(): void {
    if (this._isPaused) {
      this.start();
    } else {
      this.pause();
    }
  }

  public reset(): void {
    this.clearInterval();
    this._isPaused = true;
    this._mode = TimerMode.IDLE;
    this._totalSets = 1;
    this._countdown = COUNTDOWN_DURATION_IN_SECONDS;
    this.remainingMs = COUNTDOWN_DURATION_IN_SECONDS * 1000;
    this.notify();
  }

  public setExerciseDuration(seconds: number): void {
    if (!Number.isFinite(seconds) || seconds < MIN_DURATION_IN_SECONDS) {
      return;
    }

    this._exerciseDurationInSeconds = seconds;
    this.saveSettings();
    this.reset();
  }

  public setRestDuration(seconds: number): void {
    if (!Number.isFinite(seconds) || seconds < MIN_DURATION_IN_SECONDS) {
      return;
    }

    this._restDurationInSeconds = seconds;
    this.saveSettings();
    this.reset();
  }

  private saveSettings(): void {
    this.settingsService.saveSettings({
      exerciseDurationInSeconds: this._exerciseDurationInSeconds,
      restDurationInSeconds: this._restDurationInSeconds,
    });
  }

  private tick(): void {
    if (this._isPaused) {
      return;
    }

    const now = Date.now();
    this.remainingMs = Math.max(0, this.endTime - now);
    const nextCountdown = Math.ceil(this.remainingMs / 1000);

    if (nextCountdown === this._countdown) {
      return;
    }

    this._countdown = nextCountdown;

    if (this._countdown >= 1 && this._countdown <= 3) {
      shortBeep();
    } else if (this._countdown === 0) {
      this.advancePhase(now);
    }

    this.notify();
  }

  private advancePhase(now: number): void {
    const drift = now - this.endTime;
    const driftAdjustment = drift >= 0 && drift < 1000 ? drift : 0;

    if (this._mode === TimerMode.COUNTDOWN) {
      this._mode = TimerMode.EXERCISE;
      this._countdown = this._exerciseDurationInSeconds;
      this.remainingMs = this._exerciseDurationInSeconds * 1000 - driftAdjustment;
      this.endTime = now + this.remainingMs;
      longBeep()
        .then(() => speak(`Set ${this._totalSets} - Started`))
        .catch(() => {});
    } else if (this._mode === TimerMode.EXERCISE) {
      this._mode = TimerMode.REST;
      this._countdown = this._restDurationInSeconds;
      this.remainingMs = this._restDurationInSeconds * 1000 - driftAdjustment;
      this.endTime = now + this.remainingMs;
      longBeep()
        .then(() => speak("Rest"))
        .catch(() => {});
    } else {
      this._mode = TimerMode.EXERCISE;
      this._totalSets += 1;
      this._countdown = this._exerciseDurationInSeconds;
      this.remainingMs = this._exerciseDurationInSeconds * 1000 - driftAdjustment;
      this.endTime = now + this.remainingMs;
      longBeep()
        .then(() => speak(`Set ${this._totalSets} - Started`))
        .catch(() => {});
    }
  }

  private clearInterval(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private notify(): void {
    const state = this.getState();
    this.listeners.forEach(listener => listener(state));
  }
}

export { TimerService };
