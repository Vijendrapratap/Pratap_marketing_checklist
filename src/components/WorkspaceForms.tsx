"use client";

import {useEffect, useRef, useState, type ReactNode} from "react";
import {ArrowRight, Check, Plus, Trash2, X} from "lucide-react";
import {channels, leadStages, type BrandMeta, type DailyTask, type Prospect} from "@/types/command-os";
import {guides, starter, isSales} from "@/lib/routines";
import {pipelineGuide, positioning, suggestedDate} from "@/lib/pipeline";
import {BrandOptions, useBrands} from "./BrandPill";

export type Save = (url:string, method:"POST"|"PATCH"|"DELETE", body?:unknown)=>Promise<unknown>;

export function Modal({title,close,children,error}:{title:string;close:()=>void;children:ReactNode;error:string|null}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const dialog = ref.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog ref={ref} aria-label={title} onCancel={close} onClick={e=>{if(e.target === e.currentTarget) close()}}>
    <section className="editor">
      <header><h2>{title}</h2><button className="icon-btn" aria-label="Close" onClick={close}><X size={20}/></button></header>
      {error && <p className="alert" role="alert">{error}</p>}
      {children}
    </section>
  </dialog>;
}

function Submit({label}:{label:string}) {
  return <button className="primary" type="submit">{label}</button>;
}

export function BrandForm({brand,audience,save}:{brand?:BrandMeta;audience?:string;save:Save}) {
  const [selected,setSelected] = useState(starter);
  return <form onSubmit={e=>{
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    void save("/api/brands","POST",{id:brand?.id,name:data.get("name"),audience:data.get("audience"),paused:data.get("paused")==="on",guides:selected});
  }}>
    <label>Brand name<input name="name" defaultValue={brand?.name} placeholder="Your brand" maxLength={60} required/></label>
    <label>Target audience<input name="audience" defaultValue={audience} placeholder="Who do you want to reach?"/></label>
    {brand ? <>
      <label className="check-line"><input type="checkbox" name="paused" defaultChecked={brand.paused}/>Pause this brand</label>
      <p>Paused brands keep their routines and leads. Their tasks and follow-ups are hidden from Today.</p>
    </> : <>
      <fieldset><legend>Daily routine · {selected.reduce((s,k)=>s+guides[k].minutes,0)} min</legend>
      {Object.entries(guides).map(([key,g])=><label className="check-line" key={key}>
        <input type="checkbox" checked={selected.includes(key)} onChange={e=>setSelected(e.target.checked?[...selected,key]:selected.filter(k=>k!==key))}/>
        {g.title}<small>{g.minutes}m</small></label>)}</fieldset>
    </>}
    <footer><Submit label={brand?"Save brand":"Add brand"}/></footer>
  </form>;
}

export function TaskForm({brand,task,save,repeat,sales}:{brand:string;task?:DailyTask;save:Save;repeat:boolean;sales:boolean}) {
  const brands = useBrands();
  const [title,setTitle] = useState(task?.title ?? "");
  const [group,setGroup] = useState((task?isSales(task):sales)?"Sales":"Marketing");
  const [channel,setChannel] = useState<string>(task?.channel ?? "Other");
  const [minutes,setMinutes] = useState(String(task?.durationMin ?? 10));
  const [steps,setSteps] = useState(task?.steps?.join("\n") ?? "");
  const [removing,setRemoving] = useState(false);
  if (!Object.values(brands).some(b=>!b.paused)) {
    return <p className="empty">Resume a brand from the sidebar or add a new one to start a task.</p>;
  }
  const path = task ? "/api/tasks/"+task.id : "/api/tasks";
  return <form onSubmit={e=>{
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    void save(path,task?"PATCH":"POST",{title, brand:data.get("brand"),block:group==="Sales"?"outreach-leads":"radar-create",channel,durationMin:Number(minutes),steps:steps.split("\n"),repeat:data.get("repeat")==="on"});
  }}>
    {!task && <label>Start from a guide<select defaultValue="" onChange={e=>{
      const g = guides[e.target.value];
      setTitle(g?.title ?? ""); setGroup(g?.sales?"Sales":"Marketing");setChannel(g?.channel ?? "Other");setSteps(g?.steps.join("\n") ?? "");setMinutes(String(g?.minutes ?? 10));
    }}><option value="">Custom task</option>{Object.entries(guides).map(([k,g])=><option key={k} value={k}>{g.title}</option>)}</select></label>}
    <label>Task name<input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="What needs doing?"/></label>
    <div className="pair"><label>Brand<select name="brand" defaultValue={brand}><BrandOptions activeOnly/></select></label>
      <label>Category<select value={group} onChange={e=>setGroup(e.target.value)}><option>Marketing</option><option>Sales</option></select></label>
      <label>Channel<select value={channel} onChange={e=>setChannel(e.target.value)}>{channels.map(c=><option key={c}>{c}</option>)}</select></label>
      <label>Minutes<input type="number" min="1" max="180" required value={minutes} onChange={e=>setMinutes(e.target.value)}/></label>
    </div>
    <label>Steps · one per line<textarea rows={6} value={steps} onChange={e=>setSteps(e.target.value)} placeholder={"Open the brand profile\nRead yesterday’s comments\nReply to each question"}/></label>
    <label className="check-line"><input type="checkbox" name="repeat" defaultChecked={task?!!task.routineId:repeat}/>Repeat daily</label>
    {removing && <p>Remove this task from today{task?.routineId?" and future days":""}? Past checklists will stay in History.</p>}
    <footer>{task && <button className="danger plain" type="button" onClick={()=>removing?void save(path,"DELETE"):setRemoving(true)}><Trash2 size={15}/>{removing?"Confirm removal":"Remove task"}</button>}
      <Submit label={task?"Save changes":"Add task"}/></footer>
  </form>;
}

export function LeadForm({brand,lead,today,save}:{brand:string;lead?:Prospect;today:string;save:Save}) {
  const [stage,setStage] = useState<Prospect["stage"]>(lead?.stage ?? "New");
  const [checked,setChecked] = useState(lead?.checked ?? []);
  const [followUp,setFollowUp] = useState(lead?.followUp ?? today);
  const [action,setAction] = useState(lead?.nextAction ?? pipelineGuide[stage].action);
  const [brandId,setBrand] = useState(brand);
  const [draft,setDraft] = useState(lead?.notes ?? "");
  const guide = pipelineGuide[stage];
  const profile = positioning[brandId];
  const next = leadStages[leadStages.indexOf(stage)+1];
  function changeStage(value:Prospect["stage"]) {
    setStage(value);
    setChecked(value===lead?.stage?lead.checked:[]);
    setAction(pipelineGuide[value].action);
    setFollowUp(suggestedDate(today,value));
  }
  return <form onSubmit={e=>{
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    void save("/api/prospects","POST",{...Object.fromEntries(data),id:lead?.id,checked,stage,brand:brandId,notes:draft,followUp,nextAction:action});
  }}>
    <div className="pair">
      <label>Brand<select value={brandId} onChange={e=>setBrand(e.target.value)}><BrandOptions/></select></label>
      <label>Stage<select value={stage} onChange={e=>changeStage(e.target.value as Prospect["stage"])}>{leadStages.map(s=><option key={s}>{s}</option>)}</select></label>
      <label>Name<input name="name" required defaultValue={lead?.name} placeholder="Full name"/></label>
      <label>Company & role<input name="company" defaultValue={lead?.company} placeholder="Company, title"/></label>
      <label>Contact<input name="contact" defaultValue={lead?.contact} placeholder="Email or profile URL"/></label>
      <label>Source<input name="source" defaultValue={lead?.source} placeholder="X, LinkedIn, referral…"/></label>
    </div>
    <fieldset><legend>{guide.action}</legend>
      {profile && stage==="New" && <p>{profile.buyer}. {profile.signal}</p>}
      {guide.steps.map((text,i)=><label className="check-line" key={i}><input type="checkbox" checked={checked.includes(i)} onChange={e=>setChecked(e.target.checked?[...checked,i]:checked.filter(n=>n!==i))}/>{text}</label>)}
      {next && stage!=="Won" && <button type="button" className="text-link" onClick={()=>changeStage(next)}>Move to {next} <ArrowRight size={14}/></button>}
    </fieldset>
    {!["Won","Closed"].includes(stage) && <div className="pair"><label>Next action<input value={action} required onChange={e=>setAction(e.target.value)}/></label>
      <label>Follow up on<input type="date" required value={followUp} onChange={e=>setFollowUp(e.target.value)}/></label></div>}
    <label>Notes & message drafts<textarea rows={4} value={draft} onChange={e=>setDraft(e.target.value)} placeholder="What did you learn? What did you promise?"/></label>
    {profile && !["Won","Closed"].includes(stage) && <button type="button" className="text-link" onClick={e=>{
      const name = new FormData(e.currentTarget.form!).get("name")?.toString().split(" ")[0] || "[Name]";
      setDraft([draft,`Hi ${name}, I saw [specific update]. How are you handling [relevant challenge]? I can share ${profile.offer}. Would that be useful?`].filter(Boolean).join("\n\n"));
    }}><Plus size={15}/>Insert intro draft</button>}
    <footer><Submit label={lead?"Save lead":"Add lead"}/></footer>
  </form>;
}

export function CheckBox({checked,label,toggle}:{checked:boolean;label:string;toggle:()=>void}) {
  return <button className="tick" role="checkbox" aria-checked={checked} aria-label={label} onClick={toggle}><span>{checked && <Check size={14} strokeWidth={3}/>}</span></button>;
}
