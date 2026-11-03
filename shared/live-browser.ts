/**
 * Live Browser Workspace — Visual Browser Automation contract.
 * Product: Live Browser · Tech: Browser Runtime + Automation (+ optional Computer Use).
 */

import type { DomainActionLabel } from "./domain-knowledge.js";

export type LiveBrowserRuntimeKind = "browser_runtime" | "local_agent" | "demo" | "unavailable";

export type LiveBrowserSessionStatus =
  | "starting"
  | "navigating"
  | "ready"
  | "busy"
  | "error"
  | "closed";

/** Normalized viewport box (0–1) for overlays on streamed frames. */
export type LiveBrowserElementBox = {
  x: number;
  y: number;
  w: number;
  h: number;
};

export type LiveBrowserElementHint = {
  id: string;
  label: string;
  role: DomainActionLabel["role"];
  box: LiveBrowserElementBox;
  selectorHint?: string;
};

export type LiveBrowserFrame = {
  frameId: string;
  capturedAt: string;
  url: string;
  title: string;
  /** JPEG, base64 without data: prefix */
  screenshotJpegBase64?: string;
  viewportWidth: number;
  viewportHeight: number;
  elements: LiveBrowserElementHint[];
};

export type LiveBrowserSession = {
  sessionId: string;
  status: LiveBrowserSessionStatus;
  runtime: LiveBrowserRuntimeKind;
  currentUrl?: string;
  errorMessage?: string;
  latestFrame?: LiveBrowserFrame;
};

export type BrowserAutomationAction =
  | { type: "navigate"; url: string }
  | { type: "back" }
  | { type: "forward" }
  | { type: "reload" }
  | { type: "click"; x: number; y: number; elementId?: string }
  | { type: "type"; text: string; elementId?: string; submit?: boolean }
  | { type: "scroll"; deltaY: number }
  | { type: "wait"; ms: number };

export type RecordedBrowserStep = {
  id: string;
  order: number;
  at: string;
  action: BrowserAutomationAction;
  summary: string;
  /** Vision/automation hint captured after step */
  elementLabel?: string;
};

export type LiveBrowserRecording = {
  sessionId: string;
  startedAt: string;
  steps: RecordedBrowserStep[];
};

export type CreateLiveBrowserSessionRequest = {
  url: string;
  viewportWidth?: number;
  viewportHeight?: number;
};

export type CreateLiveBrowserSessionResponse = {
  session: LiveBrowserSession;
};

export type GetLiveBrowserSessionResponse = {
  session: LiveBrowserSession;
};

export type PostLiveBrowserActionRequest = {
  action: BrowserAutomationAction;
  /** Append to capability recording when true (default true) */
  record?: boolean;
};

export type PostLiveBrowserActionResponse = {
  session: LiveBrowserSession;
  recordedStep?: RecordedBrowserStep;
};

export type GetLiveBrowserRecordingResponse = {
  recording: LiveBrowserRecording;
};
