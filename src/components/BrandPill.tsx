"use client";

import {createContext, useContext} from "react";
import { BRAND_META, type BrandId, type Channel } from "@/types/command-os";
import { CircleCheck, Camera, Video } from "lucide-react";

export const BrandContext = createContext(BRAND_META);
export function useBrands() {
  return useContext(BrandContext);
}

export function BrandOptions({activeOnly = false}: {activeOnly?: boolean}) {
  return Object.values(useBrands())
    .filter(b => !activeOnly || !b.paused)
    .map(b => <option key={b.id} value={b.id}>{b.name}{b.paused ? " (paused)" : ""}</option>);
}

export function BrandPill({ brand, compact = false }: {brand:BrandId; compact?:boolean}) {
  const meta = useBrands()[brand];
  return <span className="brand-label"><BrandIcon id={brand}/>{compact ? meta.shortName : meta.name}</span>;
}

export function BrandIcon({id}:{id:string}) {
  const meta = useBrands()[id];
  if (id === "synthex") return <svg className="brand-icon" viewBox="0 0 28 28" aria-hidden="true">
    <rect width="28" height="28" rx="7" fill="#ff672b"/>
    <g stroke="white" strokeWidth="2.4">{Array.from({length:12},(_,i)=><path key={i} transform={`rotate(${30*i} 14 14)`} d="M14 4.3v7.2"/>)}</g>
  </svg>;
  if (id === "codesstellar") return <svg className="brand-icon" viewBox="0 0 28 28" aria-hidden="true">
    <rect width="28" height="28" rx="7" fill="#7652ee"/>
    <path fill="white" d="m14 3.7 8.9 5v4.2L14 8 9 11v6l5 3 8.9-5v4.2L14 24.3l-9-5.2V8.9Z"/>
    <path fill="white" d="m14 11 4.9 3-4.9 3-2-1v-4z"/>
  </svg>;
  if (id === "pratapai") return <svg className="brand-icon" viewBox="0 0 28 28" aria-hidden="true">
    <rect width="28" height="28" rx="7" fill="#0ba786"/>
    <path fill="white" d="M14 3Q15.5 12.5 25 14 15.5 15.5 14 25 12.5 15.5 3 14 12.5 12.5 14 3"/>
  </svg>;
  return <span className="brand-icon" style={{backgroundColor:meta.accentHex}}>{meta.name[0].toUpperCase()}</span>;
}

export function ChannelIcon({name}:{name?:Channel}) {
  if (name === "X") return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#101114" d="M2 2h6.4l5.1 6.9L19.4 2H22l-7.3 8.5L22.4 22H16L10.4 14 3.6 22H1l8.2-9.5Zm3.3 1.8L17 20.2h2.1L7.4 3.8Z"/></svg>;
  if (name === "LinkedIn") return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="3" fill="#0a73bd"/><circle cx="6.5" cy="7" r="1.8" fill="white"/><path fill="white" d="M5 10h3v9H5zm5 0h3v1.3c.5-1 1.6-1.6 3-1.6 2.6 0 3.5 1.6 3.5 4V19h-3v-4.6c0-1.5-.5-2-1.6-2-1.3 0-1.9.9-1.9 2V19h-3z"/></svg>;
  if (name === "Email") return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285f4" d="M1 7v12q0 1 1 1h3.5V9z"/><path fill="#34a853" d="M23 7v12q0 1-1 1h-3.5V9z"/><path fill="#ea4335" d="M1 8V6q0-4 4-1l7 5 7-5q4-3 4 1v2L12 16Z"/><path fill="#fbbc04" d="M18.5 5.4 19 5q4-3 4 1v2l-4.5 3.3Z"/><path fill="#c5221f" d="M5.5 5.4 5 5Q1 2 1 6v2l4.5 3.3Z"/></svg>;
  if (name === "Video") return <Video color="#ef4242"/>;
  if (name === "Instagram") return <Camera color="#cd3580"/>;
  return <CircleCheck/>;
}
