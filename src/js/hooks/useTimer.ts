import { useEffect, useState } from "react";
import { TimerService, TimerState } from "../services/timerService";

const useTimer = (): TimerState => {
  const timer = TimerService.getInstance();
  const [state, setState] = useState<TimerState>(() => timer.getState());

  useEffect(() => timer.subscribe(setState), [timer]);

  return state;
};

export { useTimer };
