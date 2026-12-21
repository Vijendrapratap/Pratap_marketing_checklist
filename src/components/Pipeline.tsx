"use client";

import {useState} from "react";
import {ArrowRight, CalendarDays, ChevronRight, Plus} from "lucide-react";
import {leadStages, type CommandOSState, type Prospect} from "@/types/command-os";
import {due, pipelineGuide, positioning} from "@/lib/pipeline";
import {BrandPill, useBrands} from "./BrandPill";

export function Pipeline({state,brand,edit,onlyDue}:{
  state:CommandOSState;brand:string;edit:(brand:string,lead?:Prospect)=>void;onlyDue:boolean;
}) {
  const [filter,setFilter] = useState(onlyDue?"Due":"All");
  const brands = useBrands();
  const today = state.settings.activeDate;
  const [search,setSearch] = useState("");
  const leads = state.prospects.filter(p=>brand==="all" || brand===p.brand);
  const matches = (lead:Prospect, key:string) => key==="All" || (key==="Due"?due(lead,today) && !brands[lead.brand].paused:key===lead.stage);
  const visible = leads.filter(p=>matches(p,filter) && [p.company,p.name,p.contact].join(" ").toLowerCase().includes(search.toLowerCase())).sort((a,b)=>(a.followUp||"9999").localeCompare(b.followUp||"9999"));
  return <div className="module">
    <div className="section-title"><h1>Lead pipeline</h1><button className="primary" onClick={()=>edit(brand)}><Plus size={17}/>Add lead</button></div>
    <div className="pipeline-filter">{["All","Due",...leadStages].map(key=><button key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{key} <b>{leads.filter(p=>matches(p,key)).length}</b></button>)}</div>
    <input className="search" aria-label="Search leads" placeholder="Search name, company or contact…" value={search} onChange={e=>setSearch(e.target.value)}/>
    {visible.length>0?<div className="panel lead-list">{visible.map(p=><button className="lead-row" key={p.id} onClick={()=>edit(p.brand,p)}>
      <div><strong>{p.name}</strong><p>{p.company || p.contact}</p></div>
      <BrandPill brand={p.brand} compact/>
      <div><strong>{p.stage}</strong><p>{p.nextAction || pipelineGuide[p.stage].action}</p></div>
      <span className={due(p,today)?"overdue":""}>{p.followUp && <><CalendarDays size={14}/>{p.followUp===today?"Today":p.followUp}</>}</span>
      <ChevronRight size={16}/>
    </button>)}</div>:<p className="empty">{leads.length?"No leads match this view.":"Start with one person who has a clear reason to talk to you."}</p>}
    <h2>Who to look for</h2>
    <div className="buyer-grid">{Object.values(brands).filter(b=>brand==="all"?!b.paused:brand===b.id).map(b=>{
      const profile = positioning[b.id];
      return <section className="panel" key={b.id}>
        <BrandPill brand={b.id}/>
        <strong>{profile?.buyer || state.brandPlaybooks.find(pb=>pb.brand===b.id)?.targetAudience || "Choose a potential buyer"}</strong>
        <p>{profile?.signal || "Identify a recent change that gives you a reason to reach out."}</p>
        {profile && <p>Offer {profile.offer}.</p>}
        <button className="text-link" onClick={()=>edit(b.id)}>Add lead <ArrowRight size={14}/></button>
      </section>;
    })}</div>
    <h2>From first contact to a client</h2>
    <section className="panel">{leadStages.map((stage,i)=><details key={stage}><summary>{i+1}. {stage} · {pipelineGuide[stage].action}</summary>
      {pipelineGuide[stage].steps.map(step=><p key={step}>{step}</p>)}
    </details>)}</section>
  </div>;
}
