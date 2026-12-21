import { Pencil, Plus, Sparkles } from "lucide-react";
import type { CommandOSState, DailyTask } from "@/types/command-os";
import {BrandPill} from "./BrandPill";
import type {Save} from "./WorkspaceForms";

export function History({state,brand}:{state:CommandOSState;brand:string}) {
  const dates = Object.keys(state.history).sort().reverse();
  return <div className="module">
    <h1>History</h1><p>{state.settings.streakDays} consecutive days completed before today</p>
    {!dates.length && <p className="empty">Your first checklist will appear here tomorrow.</p>}
    {dates.map(date=>{
      const tasks = state.history[date].filter(t=>brand==="all" || brand===t.brand);
      return <section key={date} className="panel">
        <h2>{date} · {tasks.filter(t=>t.completed).length}/{tasks.length} tasks</h2>
        {tasks.map(t=><div className="simple-row" key={t.id}><BrandPill brand={t.brand} compact/><div><strong>{t.completed?"✓ ":""}{t.title}</strong>
          {!!t.steps?.length && <p>{t.checked?.length ?? 0}/{t.steps.length} steps</p>}<p className="whitespace-pre-wrap">{t.notes}</p></div></div>)}
      </section>;
    })}
  </div>;
}

export function Routines({state,brand,tasks,edit,save}:{
  state:CommandOSState; brand:string; tasks:DailyTask[]; edit:(brand:string,task?:DailyTask)=>void; save:Save;
}) {
  const habits = state.habits.filter(h=>!state.brands[h.brand].paused && (brand==="all" || brand===h.brand));
  return <div className="module">
    <div className="section-title"><h1>Routines</h1><button className="secondary" onClick={()=>edit(brand)}><Plus size={16}/>Daily task</button></div>
    <p>Changes apply today and repeat every morning. Turn off “Repeat daily” to keep a task just for today.</p>
    {Object.values(state.brands).filter(b=>!b.paused && (brand==="all"||brand===b.id)).map(b=>
      <section className="panel" key={b.id}>
        <div className="section-title"><BrandPill brand={b.id}/><button className="text-link" onClick={()=>edit(b.id)}><Plus size={14}/>Add task</button></div>
        {tasks.filter(t=>t.brand===b.id && t.routineId).map(t=><button key={t.id} className="simple-row" onClick={()=>edit(b.id,t)}>
          <span>{t.title}</span><small>{t.steps?.length ?? 0} steps · {t.durationMin} min</small><Pencil size={15}/>
        </button>)}
      </section>)}
    {habits.length>0 && <div className="panel"><h2>Weekly habits</h2>
      {habits.map(h=><div key={h.id} className="habit"><span>{h.label}</span><div>
        {h.days.map((done,i)=><button key={i} aria-label={h.label+" day "+(i+1)} aria-pressed={done} onClick={()=>void save("/api/habits","PATCH",{habitId:h.id,dayIndex:i})}>{"MTWTFSS"[i]}</button>)}
      </div></div>)}
    </div>}
    <section className="panel"><div className="section-title"><h2>Growth ideas</h2><button className="secondary" onClick={()=>void save("/api/growth-agent","POST",{action:"generate",focusBrand:brand})}><Sparkles size={15}/>Suggest actions</button></div>
      {state.growthSuggestions.filter(g=>!state.brands[g.brand].paused && (brand==="all" || brand===g.brand)).map(g=><div className="simple-row" key={g.id}>
        <BrandPill brand={g.brand} compact/>
        <div><strong>{g.title}</strong><p>{g.whyAlgorithmLikesIt}</p></div>
        <button className="text-link" onClick={()=>void save("/api/growth-agent","POST",{action:"accept",suggestionId:g.id})}>Add to {g.actionType==="idea"?"studio":"today"}</button>
      </div>)}
    </section>
  </div>;
}
