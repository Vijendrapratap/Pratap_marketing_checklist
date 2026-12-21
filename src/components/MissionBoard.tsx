"use client";

import {useState} from "react";
import {
  ArrowRight, BriefcaseBusiness, CalendarDays, ChevronDown, ChevronsDownUp, ChevronsUpDown,
  Clock3, Ellipsis, ListChecks, Megaphone, NotebookPen, Pencil, Play, Plus, SlidersHorizontal,
} from "lucide-react";
import {channels, type BrandMeta, type CommandOSState, type DailyTask, type Prospect} from "@/types/command-os";
import {isSales} from "@/lib/routines";
import {due, positioning} from "@/lib/pipeline";
import {BrandIcon, ChannelIcon, useBrands} from "./BrandPill";
import {CheckBox, type Save} from "./WorkspaceForms";

const groups = ["All tasks","Marketing","Sales"] as const;
type Group = typeof groups[number];

interface Actions {
  save: Save;
  focus:(task:DailyTask)=>void;
  edit:(brand:string,task?:DailyTask,sales?:boolean)=>void;
  lead:(brand:string,lead?:Prospect)=>void;
  pipeline:(brand:string,onlyDue?:boolean)=>void;
  studio:(brand:string)=>void;
}

function TaskDetails({task,actions}:{task:DailyTask;actions:Actions}) {
  const [notes,setNotes] = useState(task.notes ?? "");
  const [writing,setWriting] = useState(Boolean(task.notes));
  const profile = positioning[task.brand];
  const sales = isSales(task);
  const url = "/api/tasks/"+task.id;
  return <div className="task-detail">
    {profile && <p className="hint">{sales ? profile.buyer+". "+profile.signal : profile.topic}</p>}
    {task.steps?.map((label,i)=>{
      const checked = !!task.checked?.includes(i);
      return <button className="step" role="checkbox" aria-checked={checked} key={i} onClick={()=>void actions.save(url,"PATCH",{step:i,done:!checked})}>
        <span className="step-index">{checked?"✓":i+1}</span>{label}
      </button>;
    })}
    <div className="actions">
      <button className="text-link" onClick={()=>actions.focus(task)}><Play size={14}/>Start {task.durationMin} min</button>
      <button className="text-link" onClick={()=>setWriting(!writing)}><NotebookPen size={15}/>Notes</button>
      {sales ? <>
        <button className="text-link" onClick={()=>actions.lead(task.brand)}><Plus size={15}/>Add lead</button>
        <button className="text-link" onClick={()=>actions.pipeline(task.brand)}>Lead pipeline <ArrowRight size={14}/></button>
      </> : <button className="text-link" onClick={()=>actions.studio(task.brand)}>Content studio <ArrowRight size={14}/></button>}
      <button className="text-link" onClick={()=>actions.edit(task.brand,task)}><Pencil size={14}/>Edit task</button>
    </div>
    {writing && <div className="notes"><textarea rows={3} aria-label="Task notes" placeholder="Save a link, draft, result or reminder…" value={notes} onChange={e=>setNotes(e.target.value)}/>
      <button disabled={notes===(task.notes ?? "")} className="secondary" onClick={()=>void actions.save(url,"PATCH",{notes})}>{notes===(task.notes ?? "") && notes?"Saved":"Save notes"}</button></div>}
  </div>;
}

function TaskRow({task,actions}:{task:DailyTask;actions:Actions}) {
  const [open,setOpen] = useState(false);
  const sales = isSales(task);
  return <div className={`task${task.completed?" finished":""}${open?" expanded":""}`}>
    <div className="task-row">
      <CheckBox label={task.title} checked={task.completed} toggle={()=>void actions.save("/api/tasks/"+task.id,"PATCH",{completed:!task.completed})}/>
      <button className="task-open" aria-expanded={open} onClick={()=>setOpen(!open)}>
        <span className="channel" title={task.channel}><ChannelIcon name={task.channel}/></span>
        <span className="task-title">{task.title}</span>
        <span className="numbers">{!!task.steps?.length && <><ListChecks size={16}/>{task.checked?.length ?? 0}/{task.steps.length}</>}</span>
        <span className={sales?"category sales":"category"}>{sales?<BriefcaseBusiness size={13}/>:<Megaphone size={13}/>}{sales?"Sales":"Marketing"}</span>
        <span className="minutes"><Clock3 size={15}/>{task.durationMin} min</span>
        <ChevronDown className="expand-icon" size={17}/>
      </button>
    </div>
    {open && <TaskDetails task={task} actions={actions}/>}
  </div>;
}

function Summary({date,tasks}:{date:string;tasks:DailyTask[]}) {
  const remaining = tasks.filter(t=>!t.completed);
  const minutes = remaining.reduce((sum,t)=>sum+t.durationMin,0);
  const done = tasks.length-remaining.length;
  const percent = tasks.length?Math.round(done/tasks.length*100):0;
  return <section className="summary" aria-label="Daily progress">
    <div className="date"><CalendarDays size={15}/>{new Date(date).toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",timeZone:"UTC"})}</div>
    <h1>Today’s checklist</h1>
    <div className="progress-line">
      <span><strong>{done} of {tasks.length}</strong> tasks completed</span><i/><span><Clock3 size={15}/>{minutes>=60?Math.floor(minutes/60)+"h ":""}{minutes%60}m left</span>
    </div>
    <div className="track-line"><progress max="100" value={percent} aria-label="Tasks completed"/><strong>{percent}%</strong></div>
  </section>;
}

export function MissionBoard({state,brand,tasks,actions,manage}:{
  state:CommandOSState; brand:string; tasks:DailyTask[]; actions:Actions; manage:(brand:BrandMeta)=>void;
}) {
  const brands = useBrands();
  const [group,setGroup] = useState<Group>("All tasks");
  const [closed,setClosed] = useState<string[]>([]);
  const [status,setStatus] = useState("All");
  const [channel,setChannel] = useState("All");
  const [filters,setFilters] = useState(false);
  const filtered = status!=="All" || channel!=="All";
  const inGroup = (task:DailyTask,g:Group)=>g==="All tasks" || (isSales(task)?g==="Sales":g==="Marketing");
  const visible = tasks.filter(task=> inGroup(task,group) &&
    (status==="All" || (status==="Completed")===task.completed) && (channel==="All" || channel===(task.channel ?? "Other")));
  const shown = Object.values(brands).filter(b=>!b.paused && (brand==="all" || brand===b.id));
  const collapsed = shown.every(b=>closed.includes(b.id));
  const followUps = state.prospects.filter(p=>shown.some(b=>b.id===p.brand) && due(p,state.settings.activeDate));
  const pending = state.carryOverTasks.filter(t=>shown.some(b=>b.id===t.brand));
  return <>
    <Summary date={state.settings.activeDate} tasks={tasks}/>
    {followUps.length>0 && group!=="Marketing" && <button className="due" onClick={()=>actions.pipeline(brand,true)}><CalendarDays size={17}/>{followUps.length} lead{followUps.length>1?"s":""} due for follow-up <ArrowRight size={16}/></button>}
    <div className="toolbar">
      <div className="groups" role="group" aria-label="Task category">{groups.map(g=><button key={g} aria-pressed={group===g} onClick={()=>setGroup(g)}>{g} <span>{tasks.filter(t=>inGroup(t,g)).length}</span></button>)}</div>
      <div className="tools">
        <button className="secondary" aria-label="Filter tasks" aria-expanded={filters} data-active={filtered} onClick={()=>setFilters(!filters)}><SlidersHorizontal size={15}/><span>Filter</span></button>
        <button className="secondary" title={collapsed?"Expand all brands":"Collapse all brands"} aria-label={collapsed?"Expand all brands":"Collapse all brands"} onClick={()=>setClosed(collapsed?[]:shown.map(b=>b.id))}>{collapsed?<ChevronsUpDown size={17}/>:<ChevronsDownUp size={17}/>}</button>
      </div>
    </div>
    {filters && <div className="filter-row">
      <label>Status<select value={status} onChange={e=>setStatus(e.target.value)}>{["All","Incomplete","Completed"].map(s=><option key={s}>{s}</option>)}</select></label>
      <label>Channel<select value={channel} onChange={e=>setChannel(e.target.value)}>{["All",...channels].map(s=><option key={s}>{s}</option>)}</select></label>
      <button className="text-link" onClick={()=>{setChannel("All");setStatus("All")}}>Clear</button>
    </div>}
    {shown.map(b=>{
      const list = visible.filter(t=>t.brand===b.id);
      const isClosed = closed.includes(b.id);
      if (!list.length && filtered) return null;
      return <section className="brand-section" key={b.id}>
        <header>
          <button className="brand-heading" aria-expanded={!isClosed} onClick={()=>setClosed(isClosed?closed.filter(id=>id!==b.id):[...closed,b.id])}>
            <ChevronDown className="expand-icon" size={17}/><BrandIcon id={b.id}/><h2>{b.name}</h2>
            <span className="count">{list.filter(t=>t.completed).length}/{list.length}</span>
          </button>
          <button className="icon-btn" aria-label={"Add task for "+b.name} onClick={()=>actions.edit(b.id,undefined,group==="Sales")}><Plus size={18}/></button>
          <button className="icon-btn" aria-label={"Manage "+b.name} onClick={()=>manage(b)}><Ellipsis size={18}/></button>
        </header>
        {!isClosed && <div className="task-list">{list.map(task=><TaskRow task={task} actions={actions} key={task.id}/>)}
          {!list.length && <button className="text-link empty" onClick={()=>actions.edit(b.id,undefined,group==="Sales")}><Plus size={16}/>Add a task for {b.name}</button>}
        </div>}
      </section>;
    })}
    {filtered && !visible.length && <p className="empty">No tasks match these filters.</p>}
    {!shown.length && <p className="empty">Choose a brand in the sidebar to resume its daily routine.</p>}
    {pending.length>0 && <section className="panel"><h2>Unfinished one-off tasks</h2>{pending.map(t=><div className="simple-row" key={t.id}>
      <span>{brands[t.brand].name} · {t.title}</span>
      <button className="text-link" onClick={()=>void actions.save("/api/tasks/"+t.id,"PATCH",{promoteCarryOver:true})}>Add to today</button>
      <button className="plain" onClick={()=>void actions.save("/api/tasks/"+t.id,"PATCH",{dismissCarryOver:true})}>Dismiss</button>
    </div>)}</section>}
  </>;
}
