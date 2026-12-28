import { FC } from "react";
import { TimeComponent } from "./TimerComponent";
import { TimerService } from "../services/timerService";
import { useTimer } from "../hooks/useTimer";

const AppComponent: FC = () => {
  const timer = TimerService.getInstance();
  const { isPaused, exerciseDurationInSeconds, restDurationInSeconds } = useTimer();

  return (
    <>
      <main className="flex-grow-1 d-flex flex-column align-items-center justify-content-center">
        <TimeComponent />
      </main>
      <footer>
        <div className="d-flex flex-column flex-md-row">
          <div className="flex-grow-1 input-group input-group-sm mb-3 me-md-1">
            <span className="input-group-text">Exercise Duration 🏃 (s)</span>
            <input
              className="form-control"
              type="number"
              step="1"
              min="10"
              value={exerciseDurationInSeconds}
              onChange={e => {
                timer.setExerciseDuration(Number(e.target.value));
              }}
            />
            <div className="input-group-append">
              <button
                className="btn btn-outline-primary"
                type="button"
                onClick={() => {
                  timer.setExerciseDuration(exerciseDurationInSeconds + 1);
                }}>
                🔼
              </button>
              <button
                className="btn btn-outline-primary"
                type="button"
                onClick={() => {
                  timer.setExerciseDuration(exerciseDurationInSeconds - 1);
                }}>
                🔽
              </button>
            </div>
          </div>
          <div className="flex-grow-1 input-group input-group-sm mb-3 ms-md-1">
            <span className="input-group-text">Rest Duration 💤 (s)</span>
            <input
              className="form-control"
              type="number"
              step="1"
              min="10"
              value={restDurationInSeconds}
              onChange={e => {
                timer.setRestDuration(Number(e.target.value));
              }}
            />
            <div className="input-group-append">
              <button
                className="btn btn-outline-primary"
                type="button"
                onClick={() => {
                  timer.setRestDuration(restDurationInSeconds + 1);
                }}>
                🔼
              </button>
              <button
                className="btn btn-outline-primary"
                type="button"
                onClick={() => {
                  timer.setRestDuration(restDurationInSeconds - 1);
                }}>
                🔽
              </button>
            </div>
          </div>
        </div>
        <button
          className={["btn", "w-100", "mb-3", isPaused ? "btn-primary" : "btn-danger"].join(" ")}
          type="button"
          onClick={() => {
            timer.togglePause();
          }}>
          {isPaused ? "Start / Resume" : "Pause"}
        </button>
      </footer>
    </>
  );
};

export { AppComponent };
