import "./studio.css";
"use client";
import { useMemo, useState } from "react";

type Tab = "index.ts" | "schema.ts" | "verify.ts";
const initial: Record<Tab,string> = {
"index.ts": `import { createAction } from "@rimvio/sdk";
import { z } from "zod";
import { searchProduct, analyzePrice } from "./lib/api";

export const productPriceResearch = createAction({
  name: "product.price.research",
  description: "상품 가격을 검색하고 최저가를 분석합니다.",
  category: "shopping",
  input: z.object({
    productName: z.string(),
    marketplaces: z.array(z.string()).default(["coupang"]),
  }),
  steps: [
    { id: "search", action: "search", description: "상품 검색" },
    { id: "analyze", action: "analyze", description: "가격 분석" },
    { id: "verify", action: "verify", description: "결과 검증" },
  ],
  verification: { type: "auto", rules: ["price_valid", "source_trusted"] },
  recovery: { strategy: "retry", maxRetries: 3 },
});`,
"schema.ts": `import { z } from "zod";
export const InputSchema = z.object({
  productName: z.string().min(1),
  marketplaces: z.array(z.string()).min(1),
});
export const OutputSchema = z.object({
  lowestPrice: z.number().positive(),
  averagePrice: z.number().positive(),
  sources: z.array(z.object({
    name: z.string(), price: z.number().positive(),
    url: z.string().url(), checkedAt: z.string(),
  })),
});
export type ActionInput = z.infer<typeof InputSchema>;
export type ActionOutput = z.infer<typeof OutputSchema>;`,
"verify.ts": `import type { ActionContext, VerificationResult } from "@rimvio/sdk";
export async function verifyPriceResearch(output: unknown, ctx: ActionContext): Promise<VerificationResult> {
  if (!output || typeof output !== "object") return { status: "failed", reason: "Invalid output" };
  const data = output as Record<string, unknown>;
  const priceValid = typeof data.lowestPrice === "number" && data.lowestPrice > 0;
  const sourcesValid = Array.isArray(data.sources) && data.sources.length > 0;
  return {
    status: priceValid && sourcesValid ? "passed" : "partial",
    checks: [{ id: "price_valid", passed: priceValid }, { id: "sources", passed: sourcesValid }],
    evidence: ctx.evidence,
  };
}`
};
type Mode = "일반 모드" | "Rimvio 가이드 모드" | "디버깅 도움" | "코드 리뷰";
export default function StudioPage() {
 const [file,setFile]=useState<Tab>("index.ts"),[mode,setMode]=useState<Mode>("Rimvio 가이드 모드"),[code,setCode]=useState(initial);
 const [prompt,setPrompt]=useState(""),[chat,setChat]=useState([{who:"user",text:"쿠팡에서 갤럭시 S26 가격을 검색하고 최저가를 분석하는 Action을 만들어줘. Rimvio 가이드라인을 지켜서 코드 작성해."},{who:"ai",text:"Action 설계를 준비했습니다. 입력 스키마, 검색·분석 단계, 결과 검증과 복구 규칙을 코드에 반영합니다."}]);
 const [consoleText,setConsoleText]=useState("프로젝트 워크스페이스 로드됨 · 샘플 프로젝트"),[right,setRight]=useState("Preview"),[release,setRelease]=useState(false);
 const lines=useMemo(()=>code[file].split("\n"),[code,file]);
 function send(){if(!prompt.trim())return;setChat(c=>[...c,{who:"user",text:prompt},{who:"ai",text:"자연어 요청을 받았습니다. 이 프로토타입은 실제 LLM 코드 수정·실행 기능이 아직 연결되지 않았습니다. 에디터에서 코드를 직접 편집할 수 있습니다."}]);setPrompt("");}
 function run(){setConsoleText("✓ 코드 파일 확인\n✓ Action schema 샘플 확인\n⚠ 실제 빌드·테스트 런타임 미연결");}
 return <main className="rvstudio">
 <header className="rvtop"><span className="dots">● ● ●</span><a className="rvbrand" href="/">✳ Rimvio</a><nav><a href="/">Hub</a><a className="on" href="/studio">Studio</a><a href="/explore">Explore</a></nav><div className="rvsearch">⌕　Search in Rimvio… <kbd>⌘ K</kbd></div><span>♧</span><b className="rvavatar">R</b></header>
 <div className="rvgrid"><aside className="rvrail"><span>☰</span><span>▧</span><span className="purple">✦</span><span>▱</span><span>♧</span><span>▷</span><span>▥</span><span>⚙</span></aside>
 <aside className="rvexplorer"><h4>Explorer <small>×</small></h4><b>● product-price-research <em>v1.0.0</em></b><div className="tree">⌄ ▰ src<br/>　⌄ ▰ actions<br/>　　⌄ ▰ product-price-research</div>{(["index.ts","schema.ts","verify.ts"] as Tab[]).map(t=><button className={file===t?"treefile chosen":"treefile"} onClick={()=>setFile(t)} key={t}>▣　{t}</button>)}<div className="tree">　› ▰ lib<br/>　　TS api.ts<br/>　　TS utils.ts<br/>　› ▰ types<br/>　› ▰ tests<br/>　› ▰ docs<br/>　Ⓜ README.md<br/>　Ⓜ guide.md<br/>　{ } package.json<br/>　{ } tsconfig.json<br/>　{ } rimvio.config.ts</div><div className="creator"><strong>♜ Rimvio Creator</strong><p>나만의 Action을 만들고<br/>수익을 얻어보세요.</p><button onClick={()=>setChat(c=>[...c,{who:"ai",text:"Creator 시작: 설계 → 코드 → 테스트 → 검증 → Hub 배포"}])}>시작하기 →</button></div></aside>
 <section className="rvchat"><h3>✦ AI Assistant <small>Beta</small></h3><div className="modes">{(["일반 모드","Rimvio 가이드 모드","디버깅 도움","코드 리뷰"] as Mode[]).map(m=><button className={mode===m?"active":""} onClick={()=>setMode(m)} key={m}>{m}</button>)}</div><div className="feed">{chat.map((m,i)=><div className={m.who==="user"?"bubble user":"bubble ai"} key={i}><i>{m.who==="user"?"R":"✦"}</i>{m.text}</div>)}<div className="checks"><b>✓　Action 설계 완료</b><p>검색 → 가격 분석 → 결과 검증 구조</p><b>✓　파일 구조 생성</b><p>index.ts · schema.ts · verify.ts</p><b>◷　실제 테스트 미연결</b><p>실행 버튼은 현재 UI 체크만 수행합니다.</p></div><div className="done">🚀　<strong>product.price.research</strong><p>Shopping · Analysis · Web　　● Draft</p></div><b>다음은 어떠세요?</b><div className="suggest">{["이 Action을 고도화하기","다른 쇼핑몰도 지원하기","Hub 배포 준비하기"].map(s=><button key={s} onClick={()=>setPrompt(s)}>{s}</button>)}</div></div><div className="ask"><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}}} placeholder={mode==="Rimvio 가이드 모드"?"Rimvio 가이드라인에 맞춰 자연어로 코딩 요청…":"무엇을 만들거나 수정할까요?"}/><button onClick={send}>➤</button></div></section>
 <section className="rveditor"><div className="tabs">{(["index.ts","schema.ts","verify.ts"] as Tab[]).map(t=><button className={file===t?"tabon":""} onClick={()=>setFile(t)} key={t}>TS {t} ×</button>)}<button>＋</button><button className="run" onClick={run}>Run ▷</button></div><div className="crumb">src　›　actions　›　product-price-research　›　{file}</div><div className="code"><div className="nums">{lines.map((_,i)=><span key={i}>{i+1}</span>)}</div><textarea spellCheck={false} value={code[file]} onChange={e=>setCode(c=>({...c,[file]:e.target.value}))}/></div><div className="terminal"><div>Terminal　　Problems (0)　　Output　　Debug Console <span>zsh⌄</span></div><pre>{consoleText}\n› _</pre></div></section>
 <aside className="rvright"><div className="righttabs">{["Preview","Documentation","Analytics"].map(t=><button className={right===t?"tabon":""} onClick={()=>setRight(t)} key={t}>{t}</button>)}</div>{right==="Preview"?<div className="productpreview"><div className="prevbrand">✳ Rimvio <span>☰</span></div><div className="product"><div className="phone">▯<small>Galaxy</small></div><div><b>Galaxy S26</b><h2>1,248,000원</h2><small>↓ 12% (전월 대비)</small></div></div><div className="pricebox"><b>가격 분석 결과</b><p>✓ 최저가: 1,248,000원</p><p>✓ 평균가: 1,342,000원</p><p>✓ 가격 변동: -12%</p><small>샘플 미리보기 · 실제 상품 API 미연결</small></div></div>:right==="Documentation"?<div className="rightbody"><h3>Action Documentation</h3><p>상품 가격 검색 및 분석</p><b>Input</b><p>productName · marketplaces</p><b>Output</b><p>lowestPrice · averagePrice · sources</p><b>Lifecycle</b><p>Discover → Execute → Verify → Evidence</p></div>:<div className="rightbody"><h3>Analytics</h3><h2>—</h2><p>실행 횟수 / 성공률</p><small>배포 후 실행 데이터 표시</small></div>}<div className="deploy"><b>Deploy</b><span className={release?"green":"status"}>● {release?"Release draft 생성":"Ready to prepare"}</span><hr/><p>Version　1.0.0</p><p>Release Notes</p><small>Action 스키마 및 검증 구조 샘플</small><button onClick={()=>{setRelease(true);setConsoleText("Release Package draft 생성됨 · 실제 Hub 게시 미연결");}}>🚀 Release Package 준비하기 →</button><small className="disclaimer">실제 Hub 게시 및 실행 Runtime은 미연결</small></div></aside></div></main>
}
