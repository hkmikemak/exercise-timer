import { FC } from "react";
import { TimerMode } from "../services/timerService";
import { useTimer } from "../hooks/useTimer";

const TimeComponent: FC = () => {
  const { mode, totalSets, countdown, displayText } = useTimer();

  return (
    <>
      <h1>{mode !== TimerMode.IDLE ? `Set ${totalSets}` : ""}</h1>
      <h1>{mode === TimerMode.EXERCISE ? "Exercise 🏃" : mode === TimerMode.REST ? "Rest 💤" : "Get Ready"}</h1>
      <div className="font-time">{mode === TimerMode.COUNTDOWN ? countdown : mode !== TimerMode.IDLE ? displayText : ""}</div>
    </>
  );
};

export { TimeComponent };
