export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { ensureSessionSecret } = await import("@/lib/session");
    await ensureSessionSecret();
  }
}
