"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Pause, Play, RotateCcw, Timer, X } from "lucide-react";
import type { DailyTask } from "@/types/command-os";

export function ExecutionTimerBar({task, clear}:{task?:DailyTask; clear:()=>void}) {
  const duration = (task?.durationMin ?? 25) * 60;
  const [seconds, setSeconds] = useState(duration);
  const [running, setRunning] = useState(Boolean(task));
  const remaining = useEffectEvent(() => seconds);
  useEffect(() => {
    if (!running) return;
    const deadline = Date.now() + remaining() * 1000;
    const tick = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setSeconds(left);
      if (!left) setRunning(false);
    }, 250);
    return () => window.clearInterval(tick);
  }, [running]);
  const clock = [Math.floor(seconds / 60),seconds % 60].map(n => String(n).padStart(2,"0")).join(":");
  return <div className="timer" title={task?.title}>
    <button className="plain" onClick={() => { if (!seconds) setSeconds(duration); setRunning(!running); }}
      aria-label={running ? "Pause timer" : "Start timer"}>
      <Timer size={17}/><span>{seconds === duration && !running && !task ? "Focus timer" : seconds ? clock : "Time’s up"}</span>
      {running ? <Pause size={13} fill="currentColor"/> : <Play size={12} fill="currentColor"/>}
    </button>
    {(task || seconds !== duration || running) && <button className="plain" aria-label="Reset timer" onClick={()=>{setRunning(false);setSeconds(duration);clear();}}>{task?<X size={16}/>:<RotateCcw size={15}/>}</button>}
  </div>;
}
