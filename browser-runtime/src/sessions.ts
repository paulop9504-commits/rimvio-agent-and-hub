import { randomUUID } from "node:crypto";
import { chromium, type Browser, type Page } from "playwright";
import type {
  BrowserAutomationAction,
  LiveBrowserElementHint,
  LiveBrowserFrame,
  LiveBrowserSession,
  RecordedBrowserStep,
} from "@rimvio/shared";

type SessionRecord = {
  session: LiveBrowserSession;
  page: Page;
  recording: RecordedBrowserStep[];
  viewport: { width: number; height: number };
};

let browser: Browser | null = null;
const sessions = new Map<string, SessionRecord>();

async function getBrowser(): Promise<Browser> {
  if (browser?.isConnected()) {
    return browser;
  }
  browser = await chromium.launch({ headless: true });
  return browser;
}

function normalizeUrl(raw: string): string {
  const t = raw.trim();
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}

async function captureFrame(page: Page, viewport: { width: number; height: number }): Promise<LiveBrowserFrame> {
  const url = page.url();
  const title = await page.title().catch(() => "");
  const buf = await page.screenshot({ type: "jpeg", quality: 55, fullPage: false });
  const elements = await extractElementHints(page, viewport);
  return {
    frameId: randomUUID(),
    capturedAt: new Date().toISOString(),
    url,
    title,
    screenshotJpegBase64: buf.toString("base64"),
    viewportWidth: viewport.width,
    viewportHeight: viewport.height,
    elements,
  };
}

async function extractElementHints(
  page: Page,
  viewport: { width: number; height: number },
): Promise<LiveBrowserElementHint[]> {
  const raw = await page.evaluate(() => {
    const sel = "button, a, input, textarea, [role='button'], [role='searchbox']";
    const nodes = Array.from(document.querySelectorAll(sel)).slice(0, 60);
    return nodes.map((el, i) => {
      const r = el.getBoundingClientRect();
      const tag = el.tagName.toLowerCase();
      let label =
        (el as HTMLElement).innerText?.trim().slice(0, 60) ||
        el.getAttribute("aria-label") ||
        el.getAttribute("placeholder") ||
        el.getAttribute("name") ||
        tag;
      let role: LiveBrowserElementHint["role"] = "unknown";
      if (tag === "input") {
        const type = (el.getAttribute("type") || "text").toLowerCase();
        role = type === "search" ? "search" : "input";
      } else if (tag === "a") {
        role = "link";
      } else if (tag === "button") {
        role = "button";
      }
      const id = el.id ? `#${el.id}` : el.getAttribute("name") ? `[name="${el.getAttribute("name")}"]` : undefined;
      return {
        id: `el-${i}`,
        label,
        role,
        box: { x: r.x, y: r.y, w: r.width, h: r.height },
        selectorHint: id,
      };
    });
  });

  return raw
    .filter((e) => e.box.w > 2 && e.box.h > 2)
    .map((e) => ({
      id: e.id,
      label: e.label,
      role: e.role,
      selectorHint: e.selectorHint,
      box: {
        x: e.box.x / viewport.width,
        y: e.box.y / viewport.height,
        w: e.box.w / viewport.width,
        h: e.box.h / viewport.height,
      },
    }));
}

function summarizeAction(action: BrowserAutomationAction): string {
  switch (action.type) {
    case "navigate":
      return `이동 · ${action.url}`;
    case "back":
      return "뒤로";
    case "forward":
      return "앞으로";
    case "reload":
      return "새로고침";
    case "click":
      return `클릭 · (${Math.round(action.x * 100)}%, ${Math.round(action.y * 100)}%)`;
    case "type":
      return `입력 · ${action.text.slice(0, 40)}`;
    case "scroll":
      return `스크롤 · ${action.deltaY}px`;
    case "wait":
      return `대기 · ${action.ms}ms`;
    default:
      return "작업";
  }
}

async function applyAction(page: Page, action: BrowserAutomationAction, viewport: { width: number; height: number }) {
  switch (action.type) {
    case "navigate":
      await page.goto(normalizeUrl(action.url), { waitUntil: "domcontentloaded", timeout: 45_000 });
      break;
    case "back":
      await page.goBack({ waitUntil: "domcontentloaded", timeout: 30_000 }).catch(() => undefined);
      break;
    case "forward":
      await page.goForward({ waitUntil: "domcontentloaded", timeout: 30_000 }).catch(() => undefined);
      break;
    case "reload":
      await page.reload({ waitUntil: "domcontentloaded", timeout: 45_000 });
      break;
    case "click": {
      const x = action.x * viewport.width;
      const y = action.y * viewport.height;
      await page.mouse.click(x, y);
      await page.waitForTimeout(400);
      break;
    }
    case "type":
      if (action.elementId) {
        await page.locator(action.elementId).first().fill(action.text);
      } else {
        await page.keyboard.type(action.text, { delay: 20 });
      }
      if (action.submit) {
        await page.keyboard.press("Enter");
      }
      break;
    case "scroll":
      await page.mouse.wheel(0, action.deltaY);
      await page.waitForTimeout(300);
      break;
    case "wait":
      await page.waitForTimeout(Math.min(action.ms, 15_000));
      break;
  }
}

export async function createLiveBrowserSession(input: {
  url: string;
  viewportWidth?: number;
  viewportHeight?: number;
}): Promise<LiveBrowserSession> {
  const viewport = {
    width: input.viewportWidth ?? 1280,
    height: input.viewportHeight ?? 720,
  };
  const sessionId = randomUUID();
  const b = await getBrowser();
  const context = await b.newContext({ viewport });
  const page = await context.newPage();
  const session: LiveBrowserSession = {
    sessionId,
    status: "navigating",
    runtime: "browser_runtime",
    currentUrl: normalizeUrl(input.url),
  };
  sessions.set(sessionId, { session, page, recording: [], viewport });

  try {
    await page.goto(session.currentUrl!, { waitUntil: "domcontentloaded", timeout: 45_000 });
    const frame = await captureFrame(page, viewport);
    session.status = "ready";
    session.latestFrame = frame;
    session.currentUrl = frame.url;
  } catch (err) {
    session.status = "error";
    session.errorMessage = err instanceof Error ? err.message : "navigation_failed";
  }

  return session;
}

export async function getLiveBrowserSession(sessionId: string): Promise<LiveBrowserSession | null> {
  const rec = sessions.get(sessionId);
  if (!rec) {
    return null;
  }
  if (rec.session.status === "ready" || rec.session.status === "busy") {
    try {
      rec.session.latestFrame = await captureFrame(rec.page, rec.viewport);
      rec.session.currentUrl = rec.session.latestFrame.url;
    } catch {
      /* keep last frame */
    }
  }
  return rec.session;
}

export async function runLiveBrowserAction(
  sessionId: string,
  action: BrowserAutomationAction,
  record = true,
): Promise<{ session: LiveBrowserSession; recordedStep?: RecordedBrowserStep } | null> {
  const rec = sessions.get(sessionId);
  if (!rec) {
    return null;
  }
  rec.session.status = "busy";
  try {
    await applyAction(rec.page, action, rec.viewport);
    const frame = await captureFrame(rec.page, rec.viewport);
    rec.session.status = "ready";
    rec.session.latestFrame = frame;
    rec.session.currentUrl = frame.url;

    let recordedStep: RecordedBrowserStep | undefined;
    if (record) {
      recordedStep = {
        id: randomUUID(),
        order: rec.recording.length + 1,
        at: new Date().toISOString(),
        action,
        summary: summarizeAction(action),
      };
      rec.recording.push(recordedStep);
    }
    return { session: rec.session, recordedStep };
  } catch (err) {
    rec.session.status = "error";
    rec.session.errorMessage = err instanceof Error ? err.message : "action_failed";
    return { session: rec.session };
  }
}

export function getRecording(sessionId: string) {
  const rec = sessions.get(sessionId);
  if (!rec) {
    return null;
  }
  return {
    sessionId,
    startedAt: rec.recording[0]?.at ?? new Date().toISOString(),
    steps: rec.recording,
  };
}

export async function closeSession(sessionId: string): Promise<void> {
  const rec = sessions.get(sessionId);
  if (!rec) {
    return;
  }
  await rec.page.context().close().catch(() => undefined);
  rec.session.status = "closed";
  sessions.delete(sessionId);
}
