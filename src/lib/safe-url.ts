import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const BLOCKED_HOSTS = new Set([
  "localhost",
  "localhost.localdomain",
  "metadata.google.internal",
  "metadata.google.com",
]);

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  const nums = parts.map((part) => Number(part));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return ((nums[0] << 24) >>> 0) + (nums[1] << 16) + (nums[2] << 8) + nums[3];
}

function isPrivateOrLinkLocalIp(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) {
    const n = ipv4ToInt(ip);
    if (n === null) return true;
    const ranges: Array<[number, number]> = [
      [ipv4ToInt("0.0.0.0")!, ipv4ToInt("0.255.255.255")!],
      [ipv4ToInt("10.0.0.0")!, ipv4ToInt("10.255.255.255")!],
      [ipv4ToInt("100.64.0.0")!, ipv4ToInt("100.127.255.255")!],
      [ipv4ToInt("127.0.0.0")!, ipv4ToInt("127.255.255.255")!],
      [ipv4ToInt("169.254.0.0")!, ipv4ToInt("169.254.255.255")!],
      [ipv4ToInt("172.16.0.0")!, ipv4ToInt("172.31.255.255")!],
      [ipv4ToInt("192.168.0.0")!, ipv4ToInt("192.168.255.255")!],
      [ipv4ToInt("198.18.0.0")!, ipv4ToInt("198.19.255.255")!],
      [ipv4ToInt("224.0.0.0")!, ipv4ToInt("255.255.255.255")!],
    ];
    return ranges.some(([start, end]) => n >= start && n <= end);
  }
  if (version === 6) {
    const normalized = ip.toLowerCase();
    if (normalized === "::" || normalized === "::1") return true;
    if (normalized.startsWith("fe80:") || normalized.startsWith("fc") || normalized.startsWith("fd")) {
      return true;
    }
    if (normalized.startsWith("::ffff:")) {
      return isPrivateOrLinkLocalIp(normalized.slice("::ffff:".length));
    }
    return false;
  }
  return true;
}

function hostnameLooksBlocked(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host) return true;
  if (BLOCKED_HOSTS.has(host)) return true;
  if (host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
    return true;
  }
  if (isIP(host)) return isPrivateOrLinkLocalIp(host);
  return false;
}

export function parsePublicHttpUrl(raw: string): URL | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  if (parsed.username || parsed.password) return null;
  if (hostnameLooksBlocked(parsed.hostname)) return null;
  return parsed;
}

export async function assertPublicHttpUrl(raw: string): Promise<URL> {
  const parsed = parsePublicHttpUrl(raw);
  if (!parsed) {
    throw new Error("URL must be a public http or https address");
  }
  const host = parsed.hostname.replace(/^\[|\]$/g, "");
  if (!isIP(host)) {
    const records = await lookup(host, { all: true, verbatim: true });
    if (records.length === 0 || records.some((record) => isPrivateOrLinkLocalIp(record.address))) {
      throw new Error("URL must be a public http or https address");
    }
  }
  return parsed;
}

export async function fetchPublicHttpUrl(
  raw: string,
  init?: RequestInit,
): Promise<Response> {
  const parsed = await assertPublicHttpUrl(raw);
  return fetch(parsed, {
    ...init,
    redirect: "manual",
  });
}
