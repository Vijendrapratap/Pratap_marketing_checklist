"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarCheck2, ChevronRight, CirclePause, Clock3, History as HistoryIcon,
  Layers3, Menu, NotebookPen, PanelLeft, Plus, Radar, Repeat2, Send, Settings,
  UsersRound, X,
} from "lucide-react";
import { BrandContext, BrandIcon } from "./BrandPill";
import { BrandForm, LeadForm, Modal, TaskForm, type Save } from "./WorkspaceForms";
import { Pipeline } from "./Pipeline";
import { History, Routines } from "./Planner";
import { due } from "@/lib/pipeline";
import { AccountsAndSettings } from "@/components/AccountsAndSettings";
import { ContentStudio } from "@/components/ContentStudio";
import { EngageAndLeads } from "@/components/EngageAndLeads";
import { ExecutionTimerBar } from "@/components/ExecutionTimerBar";
import { MissionBoard } from "@/components/MissionBoard";
import { TopicRadar } from "@/components/TopicRadar";
import {
  type BrandMeta,
  type Prospect,
  type BrandId,
  type CommandOSState,
  type ContentFormat,
  type ContentIdea,
  type CreatorWatch,
  type DailyTask,
  type EngagementTarget,
  type RolloverMode,
} from "@/types/command-os";

const tabs = {
  mission: {label:"Today", icon:CalendarCheck2},
  routines: {label:"Routines",icon:Repeat2},
  pipeline: {label:"Lead pipeline",icon:UsersRound},
  studio: {label:"Content studio",icon:NotebookPen},
  radar: {label:"Topic radar",icon:Radar},
  engage: {label:"Outreach",icon:Send},
  history: {label:"History",icon:HistoryIcon},
  accounts: {label:"Settings",icon:Settings},
};
type TabId = keyof typeof tabs;
type Editor = {type:"brand";brand?:BrandMeta} | {type:"task";brand:string;task?:DailyTask;sales?:boolean} |
  {type:"lead";brand:string;lead?:Prospect};

interface CommandOSAppProps {
  initialState: CommandOSState;
  initialEnvReadiness: Record<string, boolean>;
  userEmail: string;
}

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (res.status === 401) {
    throw new Error("Sign in required");
  }
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || `Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export function CommandOSApp({
  initialState,
  userEmail,
}: CommandOSAppProps) {
  const router = useRouter();
  const [state, setState] = useState<CommandOSState>(initialState);
  const [activeTab, setActiveTab] = useState<TabId>("mission");
  const [brandFilter, setBrandFilter] = useState<BrandId | "all">("all");
  const [focus, setFocus] = useState({ id: "", session: 0 });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function mutate(
    url: string,
    method: "POST" | "PATCH" | "DELETE",
    body?: unknown
  ): Promise<{ state: CommandOSState; createdIdea?: ContentIdea; brandId?: string } | null> {
    try {
      const res = await apiJson<{ state: CommandOSState; createdIdea?: ContentIdea; brandId?: string }>(url, {
        method,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      setState(res.state);
      setErrorMsg(null);
      return res;
    } catch (err) {
      if (err instanceof Error && err.message === "Sign in required") {
        router.push("/");
        router.refresh();
        return null;
      }
      setErrorMsg(err instanceof Error ? err.message : "Action failed");
      return null;
    }
  }

  const [editor,setEditor] = useState<Editor|null>(null);
  const [collapsed,setCollapsed] = useState(false);
  const [dueOnly,setDueOnly] = useState(false);
  const mobileMenu = useRef<HTMLDialogElement>(null);
  const saving = useRef(false);
  const date = state.settings.activeDate;
  useEffect(()=>{
    async function checkDate() {
      if (new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Dubai"}).format(new Date())===date) return;
      try {
        const response = await apiJson<{state:CommandOSState}>("/api/state");
        setState(response.state);
      } catch (err) {
        if (err instanceof Error && err.message === "Sign in required") {
          router.push("/");
          router.refresh();
          return;
        }
        setErrorMsg("Could not load the new day. Refresh to retry.");
      }
    }
    window.addEventListener("focus",checkDate);
    const timer = window.setInterval(checkDate,30000);
    return ()=>{window.removeEventListener("focus",checkDate);window.clearInterval(timer)};
  },[date, router]);

  const brands = Object.values(state.brands);
  const active = brands.filter(b=>!b.paused);
  const defaultBrand = active[0]?.id ?? brands[0].id;
  const allTasks = state.tasks.filter(t=>!state.brands[t.brand].paused);
  const tasks = allTasks.filter(t=>brandFilter==="all" || t.brand===brandFilter);
  const timerTask = allTasks.find(t=>t.id===focus.id);
  const openTasks = allTasks.filter(t=>!t.completed);
  const planned = allTasks.reduce((a,t)=>a+t.durationMin,0);
  const budget = state.settings.dailyBudgetMinutes;
  const dueCount = state.prospects.filter(p=>due(p,date) && !state.brands[p.brand].paused).length;

  function go(tab:TabId, brand=brandFilter, onlyDue=false) {
    setActiveTab(tab);
    setBrandFilter(brand);
    setDueOnly(onlyDue);
    mobileMenu.current?.close();
    window.scrollTo({top:0});
  }
  function open(value:Editor) {
    mobileMenu.current?.close();
    setErrorMsg(null);
    setEditor(value);
  }
  function edit(brand:string,task?:DailyTask,sales=false) {
    open({type:"task",brand:brand==="all"?defaultBrand:brand,task,sales});
  }
  function lead(brand:string,item?:Prospect) {
    open({type:"lead",brand:brand==="all"?defaultBrand:brand,lead:item});
  }
  const saveForm:Save = async (url,method,body)=>{
    if (saving.current) return;
    saving.current=true;
    const result = await mutate(url,method,body);
    saving.current=false;
    if (!result) return;
    if (result.brandId) {
      const b = result.state.brands[result.brandId];
      go("mission", b.paused?"all":b.id);
    } else if (editor?.type==="task" && method!=="DELETE") {
      const target = (body as {brand:string}).brand;
      if (activeTab!=="routines" && activeTab!=="mission") go("mission",target);
      else if (brandFilter!=="all" && brandFilter!==target) setBrandFilter(target);
    } else if (editor?.type==="lead" && activeTab==="pipeline") {
      const target = (body as {brand:string}).brand;
      if (brandFilter!=="all" && target!==brandFilter) go("pipeline",target);
    }
    setEditor(null);
  };

  const navigation = <div className="nav-body">
    <header>
      <button className="wordmark" onClick={()=>go("mission","all")}>
        <svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true">
          <rect width="36" height="36" rx="10" fill="currentColor"/>
          <path fill="white" d="M5 26 12 14h5l-7 12zm8 0L23 9h5L18 26zm8 0 6-10 3 5-3 5z"/>
        </svg>Growth OS
      </button>
      <button className="icon-btn close-menu" aria-label="Close navigation" onClick={()=>mobileMenu.current?.close()}><X size={19}/></button>
    </header>
    <nav aria-label="Workspace">
      <h3>Workspace</h3>
      {(Object.keys(tabs) as TabId[]).filter(id=>id!=="accounts").map(id=>{
        const {label,icon:Icon}=tabs[id];
        const badge = id==="mission"?openTasks.length:id==="pipeline"?dueCount:0;
        return <button key={id} aria-current={activeTab===id?"page":undefined} onClick={()=>go(id)}>
          <Icon/>{label}{badge>0 && <small>{badge}</small>}
        </button>;
      })}
      <h3>Brands<button className="icon-btn" aria-label="Add brand" onClick={()=>open({type:"brand"})}><Plus size={17}/></button></h3>
      <button aria-pressed={brandFilter==="all"} onClick={()=>go(activeTab==="accounts"?"mission":activeTab,"all")}><Layers3/>All brands</button>
      {brands.map(b=><button key={b.id} aria-pressed={b.id===brandFilter} title={b.paused?"Paused · click to manage":b.tagline} onClick={()=>b.paused?open({type:"brand",brand:b}):go(activeTab==="accounts"?"mission":activeTab,b.id)}>
        <BrandIcon id={b.id}/><span>{b.name}</span>{b.paused && <CirclePause aria-label="Paused" className="paused"/>}
      </button>)}
    </nav>
    <div className="nav-bottom">
      <button className="budget" onClick={()=>go("accounts")} title="Adjust daily budget">
        <span><Clock3 size={15}/>Daily budget</span>
        <progress max={budget} value={planned} aria-label="Minutes planned"/>
        <small>{planned} / {budget} min planned</small>
      </button>
      <button className="settings" onClick={()=>go("accounts")}><Settings size={18}/>Settings</button>
      <div className="profile"><span>{userEmail.slice(0, 1).toUpperCase()}</span><div><strong>{userEmail}</strong><p>Signed in</p></div></div>
      <button className="settings" onClick={async ()=>{
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/");
        router.refresh();
      }}>Log out</button>
    </div>
  </div>;

  return <BrandContext.Provider value={state.brands}>
    <div className={"workspace"+(collapsed?" compact":"")}>
      <a href="#main-content" className="skip">Skip to main content</a>
      <aside>{navigation}</aside>
      <dialog className="mobile-menu" ref={mobileMenu} onClick={e=>{if(e.target===e.currentTarget)mobileMenu.current?.close()}}>{navigation}</dialog>
      <div className="canvas">
        <header className="topbar">
          <div className="crumb">
            <button className="icon-btn menu-trigger" aria-label="Open navigation" onClick={()=>mobileMenu.current?.showModal()}><Menu size={20}/></button>
            <button className="icon-btn collapse-trigger" aria-label="Toggle sidebar" onClick={()=>setCollapsed(!collapsed)}><PanelLeft size={18}/></button>
            <i/><span>{brandFilter==="all" || activeTab==="accounts"?"Workspace":state.brands[brandFilter].name}</span>
            <ChevronRight size={14}/><strong>{tabs[activeTab].label}</strong>
          </div>
          <div className="top-actions">
            <ExecutionTimerBar key={timerTask ? focus.session : date} task={timerTask} clear={()=>setFocus({id:"",session:0})}/>
            <button className="primary" onClick={()=>edit(brandFilter)}><Plus size={18}/>Add task</button>
          </div>
        </header>
        <main id="main-content" key={activeTab+brandFilter}>
          {errorMsg && !editor && <p className="alert" role="alert">{errorMsg}</p>}
          {activeTab==="mission" && <MissionBoard state={state} brand={brandFilter} tasks={tasks}
            manage={brand=>open({type:"brand",brand})} actions={{save:mutate,edit,lead,focus:task=>setFocus(prev=>({id:task.id,session:prev.session+1})),
              pipeline:(brand,onlyDue)=>go("pipeline",brand,onlyDue), studio:brand=>go("studio",brand)}}/>}
          {activeTab==="pipeline" && <Pipeline state={state} brand={brandFilter} edit={lead} onlyDue={dueOnly}/>}
          {activeTab==="history" && <History state={state} brand={brandFilter}/>}
          {activeTab==="routines" && <Routines state={state} brand={brandFilter} tasks={tasks} edit={edit} save={mutate}/>}
        {activeTab === "radar" && (
          <TopicRadar
            items={state.radar}
            creators={state.creators}
            brandFilter={brandFilter}
            onAddRadar={async (input) => {
              await mutate("/api/radar", "POST", input);
            }}
            onPromoteToIdea={async (id: string, format: ContentFormat) => {
              const res = await mutate(`/api/radar/${id}`, "PATCH", {
                promoteToFormat: format,
              });
              if (res?.createdIdea) {
                setActiveTab("studio");
              }
            }}
            onAddCreator={async (input) => {
              await mutate("/api/creators", "POST", input);
            }}
            onUpdateCreator={async (id, patch) => {
              await mutate("/api/creators", "PATCH", { id, ...patch });
            }}
            onDeleteCreator={async (id) => {
              await mutate(`/api/creators?id=${encodeURIComponent(id)}`, "DELETE");
            }}
            onCreateIdeaFromCreator={async (creator: CreatorWatch) => {
              await mutate("/api/content", "POST", {
                brand: creator.brand,
                format: creator.platform === "x" ? "thread" : "carousel",
                title: creator.contentIdea || `Inspired by ${creator.name}`,
                angle: `From ${creator.handle}: ${creator.talkingAbout}`,
              });
              setActiveTab("studio");
            }}
          />
        )}

        {activeTab === "studio" && (
          <ContentStudio
            ideas={state.content}
            brandFilter={brandFilter}
            onCreateIdea={async (input) => {
              await mutate("/api/content", "POST", input);
            }}
            onUpdateIdea={async (id, patch) => {
              await mutate(`/api/content/${id}`, "PATCH", patch);
            }}
            onDeleteIdea={async (id) => {
              await mutate(`/api/content/${id}`, "DELETE");
            }}
          />
        )}

        {activeTab === "engage" && (
          <EngageAndLeads
            outreachQuotas={state.outreachQuotas.filter(q=>!state.brands[q.brand].paused)}
            engagement={state.engagement.filter(e=>!state.brands[e.brand].paused)}
            brandFilter={brandFilter}
            onIncrementQuota={async (id, delta) => {
              await mutate("/api/outreach", "PATCH", { id, delta });
            }}
            onAddQuota={async (input) => {
              await mutate("/api/outreach", "POST", input);
            }}
            onDeleteQuota={async (id) => {
              await mutate(`/api/outreach?id=${encodeURIComponent(id)}`, "DELETE");
            }}
            onToggleEngage={async (target: EngagementTarget) => {
              await mutate(`/api/engage/${target.id}`, "PATCH", {
                commentedToday: !target.commentedToday,
              });
            }}
            onAddEngage={async (input) => {
              await mutate("/api/engage", "POST", input);
            }}
            onDeleteEngage={async (id) => {
              await mutate(`/api/engage/${id}`, "DELETE");
            }}
          />
        )}

        {activeTab === "accounts" && (
          <AccountsAndSettings
            settings={state.settings}
            playbooks={state.brandPlaybooks}
            platforms={state.platforms}
            apiConfig={state.apiConfig}
            onUpdateSettings={async (patch: {
              dailyBudgetMinutes?: number;
              rolloverMode?: RolloverMode;
            }) => {
              await mutate("/api/settings", "PATCH", patch);
            }}
            onUpdatePlaybook={async (brand, patch) => {
              await mutate("/api/playbooks", "PATCH", { brand, ...patch });
            }}
            onAddPlatform={async (input) => {
              await mutate("/api/platforms", "POST", input);
            }}
            onDeletePlatform={async (id) => {
              await mutate(`/api/platforms?id=${encodeURIComponent(id)}`, "DELETE");
            }}
            onSaveApiConfig={async (patch) => {
              await mutate("/api/api-config", "PATCH", patch);
            }}
          />
        )}
        </main>
      </div>
      {editor && <Modal error={errorMsg} close={()=>{setEditor(null);setErrorMsg(null)}} title={
        editor.type==="brand"?(editor.brand?"Manage "+editor.brand.name:"Add brand"):
        editor.type==="lead"?(editor.lead?"Edit lead":"Add lead"):(editor.task?"Edit task":"Add task")
      }>
        {editor.type==="brand" && <BrandForm brand={editor.brand}
          audience={state.brandPlaybooks.find(p=>p.brand===editor.brand?.id)?.targetAudience} save={saveForm}/>}
        {editor.type==="task" && <TaskForm {...editor} sales={!!editor.sales} repeat={activeTab==="routines"} save={saveForm}/>}
        {editor.type==="lead" && <LeadForm {...editor} today={date} save={saveForm}/>}
      </Modal>}
    </div>
  </BrandContext.Provider>;
}
