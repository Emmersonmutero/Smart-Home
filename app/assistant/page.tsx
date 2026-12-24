"use client";
import { Mic, MicOff, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Shell } from "@/components/shell";
import { Card, Toggle } from "@/components/ui";
import { useHome } from "@/lib/client/home";
import { ask, recommendations, suggestions } from "@/lib/core/assistant";
import type { Command } from "@/lib/core/types";

interface Msg { me?: boolean; text: string; confirm?: Command[] }

function Assistant() {
  const { state, role, send, toast } = useHome();
  const [messages, setMessages] = useState<Msg[]>([{ text: "What would you like your home to do?" }]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [speak, setSpeak] = useState(false);
  const recognition = useRef<any>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages]);
  useEffect(() => () => recognition.current?.abort(), []);
  if (!state) return null;

  const say = (m: Msg) => {
    setMessages((list) => [...list, m]);
    if (speak && !m.me) window.speechSynthesis?.speak(new SpeechSynthesisUtterance(m.text));
  };
  const run = async (commands: Command[]) => {
    let failed = 0;
    for (const c of commands) if (!(await send(c))) failed++;
    if (failed) say({ text: `${failed} of ${commands.length} actions didn't go through.` });
  };
  const handle = (text: string) => {
    if (!text.trim()) return;
    say({ me: true, text });
    setInput("");
    const r = ask(text, state);
    say({ text: r.text, confirm: r.confirm ? r.commands : undefined });
    if (!r.confirm) void run(r.commands);
  };
  const listen = () => {
    if (listening) return recognition.current?.stop();
    const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
    if (!SR) return toast("Voice input isn't supported in this browser. Try Chrome, Edge or Safari.", "error");
    const rec = (recognition.current = new SR());
    rec.lang = "en-US";
    rec.onresult = (e: any) => handle(e.results[0][0].transcript);
    rec.onend = () => setListening(false);
    rec.onerror = () => toast("I couldn't hear that. Check microphone permission.", "error");
    rec.start();
    setListening(true);
  };
  const ideas = suggestions(state);
  const recs = role === "guest" ? [] : recommendations(state);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[2fr_1fr]">
      <Card title="Chat and voice" action={<label className="flex items-center gap-2 text-sm text-muted">Speak replies<Toggle label="Speak replies" on={speak} onChange={setSpeak} /></label>}>
        <div className="h-[50dvh] space-y-3 overflow-y-auto pr-1" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.me ? "justify-end" : ""}`}>
              <div className={`max-w-[85%] rounded-3xl px-4 py-2.5 text-sm ${m.me ? "bg-[#3f53cc] text-white" : "border border-line bg-ink/5"}`}>
                {m.text}
                {m.confirm && i === messages.length - 1 && <div className="mt-2 flex gap-2"><button className="btn btn-danger !py-1" onClick={() => { void run(m.confirm!); say({ text: "Sent." }); }}>Confirm</button><button className="btn !py-1" onClick={() => say({ text: "Cancelled." })}>Cancel</button></div>}
              </div>
            </div>
          ))}
          <div ref={end} />
        </div>
        <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); handle(input); }}>
          <button type="button" onClick={listen} aria-label={listening ? "Stop listening" : "Start voice control"} aria-pressed={listening} className={`btn !p-3 ${listening ? "btn-danger animate-pulse" : ""}`}>{listening ? <MicOff size={18} /> : <Mic size={18} />}</button>
          <input className="field" aria-label="Message" placeholder="Turn off the kitchen lights" value={input} onChange={(e) => setInput(e.target.value)} />
          <button className="btn btn-primary !p-3" aria-label="Send"><Send size={18} /></button>
        </form>
      </Card>
      <div className="min-w-0 space-y-5">
        <Card title="Suggestions">
          {!ideas.length && <p className="text-sm text-muted">Nothing needs attention.</p>}
          <ul className="space-y-3">{ideas.map((s) => <li key={s.text} className="text-sm"><p>{s.text}</p><button className="btn mt-1 !py-1" onClick={() => handle(s.prompt)}>{s.prompt}</button></li>)}</ul>
        </Card>
        {recs.length > 0 && (
          <Card title="Recommended automations">
            <ul className="space-y-4">{recs.map((a) => <li key={a.id} className="text-sm"><b>{a.name}</b><p className="text-muted">{a.description}</p><button className="btn mt-1 !py-1" onClick={async () => (await send({ type: "automation.save", automation: a })) && toast(`Added ${a.name}`)}>Add</button></li>)}</ul>
          </Card>
        )}
      </div>
    </div>
  );
}
export default function Page() { return <Shell title="Assistant"><Assistant /></Shell>; }
