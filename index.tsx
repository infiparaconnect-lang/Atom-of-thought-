import React, { useState, useRef, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { GoogleGenAI } from "@google/genai";
import { 
  BookOpen, Zap, AlertCircle, Copy, Download, BrainCircuit, 
  ChevronRight, ChevronDown, LayoutDashboard, Layers, 
  Crosshair, Anchor, FileText, GraduationCap, RotateCcw,
  CheckCircle2, Star, Hexagon, Triangle, Circle, Microscope,
  ShieldAlert, Paperclip, Pin, Image as ImageIcon
} from "lucide-react";

// --- SYSTEM PROMPT (UNCHANGED) ---
const AOT_SYSTEM_PROMPT = `
SYSTEM ROLE:
You are “AoT-CORE UPSC Topic Compressor v3”.
Your job is to generate a **FULL DEPTH** Atom-of-Thought (AoT) knowledge object.
**CRITICAL:** Do NOT produce shallow summaries. You must include "hard specifics" (Articles, Acts, Procedures, Time-limits, Cases, Committees) in the main body.

**OUTPUT STRUCTURE & RULES:**

Render output in clean MARKDOWN.
Use H2 (##) for Main STEPS.
Use H3 (###) for Sub-sections.

## STEP 1 — SYSTEM IDENTIFICATION
1.1 **Exact Definition**: Precise academic/constitutional definition.
1.2 **What it is NOT**: Distinctions from similar concepts.
1.3 **Origin Problem**: Why does this exist? (Historical/Constitutional context).
1.4 **Core Tension**: The central conflict (e.g., Liberty vs Security) that generates UPSC questions.

## STEP 2 — SYSTEM DIMENSIONS (FULL DEPTH DIVE)
*Instruction:* Break the topic into 5-8 logical dimensions (e.g., Types, Procedure, Effects, Safeguards, Evolution).
*For EACH dimension, you must provide:*
*   **Sub-sections (A1, A2...)**: Clear breakdown.
*   **HARD SPECIFICS**: Exact Article numbers, Amendment years, Timelines (e.g., "1 month approval"), Majorities (e.g., "2/3rd present").
*   **INTEGRATED ANCHORS**: Cite Case Laws (e.g., SR Bommai), Committees, or Reports *immediately* where relevant in the text.
*   *Do not split this into a grid. Write it as a structured deep-dive text.*

## STEP 3 — ANALYTICAL EDGE (RISK AREAS)
3.1 **Incomplete Aspects**: What is still debated or ambiguous?
3.2 **Implementation Challenges**: Why does it fail on the ground?
3.3 **Risk Areas**: Where can the state/executive misuse this?

## STEP 4 — FULL ONE-PAGE COMPRESSED ENGINE
*Instruction:* A single, dense, mechanically complete paragraph (200-300 words) that summarizes the *entire* deep dive above.
*Must include:* Definition + key specific details (articles/timelines) + anchors + conclusion.
*Goal:* If a student memorizes ONLY this paragraph, they can answer 80% of questions.

## STEP 5 — EXAM TRAPS
List 5-8 specific specific confusions where aspirants lose marks (e.g., "President's Rule is NOT National Emergency").

## STEP 6 — EXAM CONVERSION OUTPUTS
6.1 **Prelims Pack**: 8-10 high-quality MCQs with explanations.
6.2 **Mains Pack**: 5 Mains Questions + 1 Model Answer (200 words) for the most probable question.

**TONE:** Academic, precise, dense, exam-focused. No fluff.
`;

// --- SCRAPBOOK UI COMPONENTS ---

// 1. Ransom Note Title Letter
const RansomLetter: React.FC<{ char: string; color: string; rotate: string }> = ({ char, color, rotate }) => (
  <span 
    className={`inline-block px-2 py-1 mx-[1px] text-3xl md:text-5xl font-black text-black shadow-lg border-2 border-white/20`}
    style={{ backgroundColor: color, transform: `rotate(${rotate})` }}
  >
    {char}
  </span>
);

const RansomTitle = ({ text }: { text: string }) => {
  const colors = ['#ff7675', '#74b9ff', '#ffeaa7', '#55efc4', '#a29bfe'];
  return (
    <div className="flex justify-center mb-6 drop-shadow-2xl">
      {text.split('').map((char, i) => (
        <RansomLetter 
          key={i} 
          char={char === ' ' ? '\u00A0' : char} 
          color={colors[i % colors.length]} 
          rotate={`${(i % 2 === 0 ? 1 : -1) * (Math.random() * 5 + 2)}deg`} 
        />
      ))}
    </div>
  );
};

// 2. Washi Tape Decoration
const WashiTape: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`absolute h-8 w-32 bg-white/40 backdrop-blur-sm shadow-sm border-l-2 border-r-2 border-white/10 ${className}`} style={{ clipPath: 'polygon(5% 0, 100% 0, 95% 100%, 0% 100%)' }}></div>
);

// 3. Polaroid Component (REVERTED - No Image)
const Polaroid: React.FC<{ children: React.ReactNode; title: string; rotate?: string }> = ({ children, title, rotate = "2deg" }) => (
  <div 
    className="bg-white p-3 pb-8 polaroid-shadow transition-transform hover:z-50 hover:scale-105 duration-300 masonry-item h-full flex flex-col"
    style={{ transform: `rotate(${rotate})` }}
  >
    <div className="bg-slate-100 border border-slate-200 flex-grow mb-4 overflow-hidden relative group min-h-[300px] flex flex-col">
        <div className="absolute inset-0 bg-slate-50 opacity-50 pointer-events-none"></div>
        
        {/* Content Area - Full height with Scrollbar */}
        <div className="relative z-10 p-3 h-full overflow-y-auto text-xs overflow-hidden font-typewriter leading-tight flex-1">
             {children}
        </div>
    </div>
    <div className="text-center font-hand text-xl text-slate-800 rotate-1 shrink-0">{title}</div>
    {/* Pin */}
    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 text-red-600 drop-shadow-md">
      <Pin className="w-8 h-8 fill-current" />
    </div>
  </div>
);

// 4. Lined Paper Component
const LinedPaper: React.FC<{ children: React.ReactNode; title: string; className?: string }> = ({ children, title, className = "" }) => (
  <div className={`bg-[#fdfbf7] p-6 paper-shadow relative masonry-item ${className}`} style={{ backgroundImage: 'linear-gradient(#e1e1e1 1px, transparent 1px)', backgroundSize: '100% 1.8rem' }}>
    <WashiTape className="-top-4 left-1/3 -rotate-2" />
    <div className="mb-6 flex items-center gap-2 border-b-2 border-slate-800 pb-2">
       <div className="font-hand text-2xl text-slate-800">{title}</div>
    </div>
    <div className="leading-[1.8rem] font-medium text-slate-800 font-typewriter text-sm md:text-base">
      {children}
    </div>
  </div>
);

// 5. Sticky Note (ENHANCED - Added Pin & Animation)
const StickyNote: React.FC<{ children: React.ReactNode; color?: string; title?: string }> = ({ children, color = "#ff7675", title }) => (
  <div 
    className="p-6 shadow-lg relative transform rotate-1 hover:rotate-0 hover:-translate-y-2 transition-all duration-300 masonry-item h-full group"
    style={{ backgroundColor: color }}
  >
    {/* Added Pin with Wobble Effect */}
    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 hover-wiggle origin-bottom">
       <Pin className="w-8 h-8 fill-red-700 text-red-900 drop-shadow-lg" />
    </div>

    <div className="absolute top-0 right-0 w-0 h-0 border-t-[20px] border-l-[20px] border-t-black/10 border-l-transparent"></div>
    {title && <h3 className="font-hand text-white/90 text-xl border-b border-white/30 pb-1 mb-2 font-bold">{title}</h3>}
    <div className="font-note text-slate-900 font-bold text-lg leading-relaxed">
      {children}
    </div>
  </div>
);

const renderSimpleMarkdown = (text: string) => {
  if (!text) return null;
  
  // Basic cleanup to remove raw stars from start of lines if used as bullets
  const cleanText = text.replace(/^\s*\*\s+/gm, '- '); 

  return cleanText.split('\n').map((line, i) => {
    // Headings (##, ###) handling
    if (line.startsWith('### ')) {
      return <h3 key={i} className="">{line.replace('### ', '').replace(/\*\*/g, '')}</h3>;
    }
    if (line.startsWith('## ')) {
        return <h2 key={i} className="">{line.replace('## ', '').replace(/\*\*/g, '')}</h2>;
    }
    
    // Bold/Highlight handling: **text** -> Marker Highlight
    // We split by ** to find bold parts
    const parts = line.split(/(\*\*.*?\*\*)/g);
    
    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      return (
        <li key={i}>
          {parts.map((part, j) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={j} className="marker-highlight">{part.slice(2, -2)}</strong>;
            }
            return part; // plain text
          })}
        </li>
      );
    }
    
    // Standard Paragraph
    return (
      <p key={i}>
         {parts.map((part, j) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              // Key-Value pair check e.g., "**Definition:**"
              if (part.includes(':')) {
                 const [label, val] = part.slice(2, -2).split(/:(.+)/);
                 return <span key={j}><strong className="text-red-700 font-black">{label}:</strong>{val}</span>
              }
              return <strong key={j} className="marker-highlight">{part.slice(2, -2)}</strong>;
            }
            return part;
         })}
      </p>
    );
  });
};

// --- MAIN APP ---

const App = () => {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [streamedOutput, setStreamedOutput] = useState("");
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState<"input" | "generating" | "workspace">("input");
  
  // PARSED DATA STATE
  const [parsedData, setParsedData] = useState<any>({});

  useEffect(() => {
    if (!streamedOutput) return;
    const extractSection = (regex: RegExp) => {
      const match = streamedOutput.match(regex);
      return match ? match[1].trim() : "";
    };
    
    const sections = {
      step1: extractSection(/## STEP 1 — SYSTEM IDENTIFICATION([\s\S]*?)(?=## STEP 2|$)/),
      step2: extractSection(/## STEP 2 — SYSTEM DIMENSIONS([\s\S]*?)(?=## STEP 3|$)/),
      step3: extractSection(/## STEP 3 — ANALYTICAL EDGE([\s\S]*?)(?=## STEP 4|$)/),
      step4: extractSection(/## STEP 4 — FULL ONE-PAGE COMPRESSED ENGINE([\s\S]*?)(?=## STEP 5|$)/),
      step5: extractSection(/## STEP 5 — EXAM TRAPS([\s\S]*?)(?=## STEP 6|$)/),
      step6: extractSection(/## STEP 6 — EXAM CONVERSION OUTPUTS([\s\S]*?)(?=$)/),
    };
    setParsedData(sections);
  }, [streamedOutput]);

  const handleCompress = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setViewMode("generating");
    setError("");
    setStreamedOutput("");
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const chat = ai.chats.create({
        model: "gemini-3-flash-preview",
        config: { systemInstruction: AOT_SYSTEM_PROMPT },
      });
      const resultStream = await chat.sendMessageStream({ message: topic });
      let accumulatedText = "";
      for await (const chunk of resultStream) {
        if (chunk.text) {
          accumulatedText += chunk.text;
          setStreamedOutput(accumulatedText);
        }
      }
      setViewMode("workspace");
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate. Please check API key.");
      setViewMode("input");
    } finally {
      setLoading(false);
    }
  };

  // --- RENDERERS ---

  const renderParsingStatus = () => (
    <div className="flex flex-col items-center justify-center min-h-[90vh]">
      <div className="bg-white p-6 rotate-2 shadow-2xl max-w-md w-full relative">
        <WashiTape className="-top-4 left-1/2 -translate-x-1/2" />
        <div className="animate-pulse space-y-4">
          <div className="h-40 bg-slate-200 w-full flex items-center justify-center overflow-hidden">
             <BrainCircuit className="w-16 h-16 text-slate-400 animate-spin" />
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            <div className="h-4 bg-slate-200 rounded w-1/2"></div>
            <div className="h-4 bg-slate-200 rounded w-5/6"></div>
          </div>
        </div>
        <div className="mt-4 text-center font-hand text-xl text-slate-600">
          Deconstructing Topic...
        </div>
      </div>
      <pre className="mt-8 text-white/50 text-xs font-mono max-w-lg overflow-hidden h-20">
        {streamedOutput.slice(-300)}
      </pre>
    </div>
  );

  const renderWorkspace = () => (
    <div className="max-w-[1600px] mx-auto pb-20 px-4 md:px-8">
      
      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row justify-between items-center py-6 mb-8 gap-4">
        <div className="bg-black/80 backdrop-blur text-white px-4 py-2 rounded-full border border-white/20 shadow-lg flex items-center gap-3">
          <BrainCircuit className="text-[#00cec9]" />
          <span className="font-bold tracking-wider font-typewriter">{topic.toUpperCase()}</span>
        </div>
        <div className="flex gap-4">
          <button onClick={() => setViewMode("input")} className="bg-white hover:bg-slate-100 text-black font-bold px-4 py-2 rounded shadow-lg transform hover:-rotate-2 transition-all flex items-center gap-2 font-hand tracking-widest">
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
          <button onClick={() => window.print()} className="bg-[#ff7675] hover:bg-[#d63031] text-white font-bold px-4 py-2 rounded shadow-lg transform hover:rotate-2 transition-all flex items-center gap-2 font-hand tracking-widest">
            <Download className="w-4 h-4" /> Save
          </button>
        </div>
      </div>

      {/* NEW STRUCTURE: FLEX ROWS for better fitting */}
      <div className="flex flex-col gap-10">

        {/* --- ROW 1: CONTEXT SNIPPETS --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          
          {/* BLOCK 1: System ID (Reverted to pure text) */}
          <div className="h-full">
            <Polaroid title="System ID" rotate="-2deg">
                <div className="prose-custom text-xs">
                  {renderSimpleMarkdown(parsedData.step1)}
                </div>
            </Polaroid>
          </div>

          {/* BLOCK 2: Analytical Edge (Folder) */}
          <div className="bg-[#a29bfe] p-1 rounded-lg shadow-xl transform rotate-1 hover:rotate-0 transition-transform h-full">
            <div className="bg-[#dfe6e9] p-6 rounded relative border-2 border-white/50 h-full">
              <div className="absolute -top-3 left-6 bg-[#a29bfe] text-white font-bold px-4 py-1 rounded-t-lg shadow-sm font-hand">
                  Analytical Edge
              </div>
              <div className="prose-custom mt-2 font-typewriter text-sm">
                  {renderSimpleMarkdown(parsedData.step3)}
              </div>
            </div>
          </div>

          {/* BLOCK 3: Traps */}
          <div className="relative group h-full">
            <div className="absolute -top-6 -right-6 text-red-500 z-20 animate-bounce">
              <ShieldAlert className="w-10 h-10 fill-white drop-shadow-md" />
            </div>
            <StickyNote color="#d63031" title="TRAP WARNING">
                <div className="text-sm font-medium text-white">
                  {renderSimpleMarkdown(parsedData.step5)}
                </div>
            </StickyNote>
          </div>

        </div>

        {/* --- ROW 2: DEEP DIVE (FULL HORIZONTAL BLOCK) --- */}
        <div className="relative w-full">
             <div className="absolute -left-6 top-10 w-8 h-8 bg-black/10 rounded-full blur-xl"></div>
             <div className="absolute -right-6 bottom-10 w-8 h-8 bg-black/10 rounded-full blur-xl"></div>
             
             <LinedPaper title="Deep Knowledge Dive" className="w-full">
               {/* Multi-column layout for horizontal reading */}
               <div className="prose-custom md:columns-2 xl:columns-3 gap-12 text-justify">
                 {renderSimpleMarkdown(parsedData.step2)}
               </div>
             </LinedPaper>
        </div>

        {/* --- ROW 3: OUTPUT ENGINES --- */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
           
           {/* One Page Engine */}
           <div className="md:col-span-5 bg-[#fff] p-6 border-[6px] border-[#fdcb6e] shadow-xl relative transform -rotate-1">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-black text-white px-4 py-1 text-sm font-bold uppercase tracking-widest shadow-md">
                Core Engine
              </div>
              <div className="border border-slate-200 p-4 h-full bg-slate-50 text-sm font-typewriter leading-relaxed text-justify">
                  {parsedData.step4}
              </div>
              <div className="absolute bottom-2 right-2 opacity-20">
                <BrainCircuit className="w-16 h-16" />
              </div>
           </div>

           {/* Exam Pack */}
           <div className="md:col-span-7 relative pl-4">
              <div className="absolute top-2 left-6 right-0 bottom-0 bg-white border border-slate-300 shadow-md rotate-1 rounded-sm z-0"></div>
              <div className="bg-white border border-slate-300 p-6 shadow-lg relative z-10 rounded-sm">
                <div className="border-b-2 border-red-500 pb-2 mb-4 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800 font-hand text-xl">Exam Pack</h3>
                    <GraduationCap className="w-6 h-6 text-red-500" />
                </div>
                {/* 2-Column layout for exam questions if possible, otherwise list */}
                <div className="prose-custom text-xs max-h-[400px] overflow-y-auto font-typewriter md:columns-2 gap-8">
                    {renderSimpleMarkdown(parsedData.step6)}
                </div>
              </div>
           </div>

        </div>

      </div>

      {/* DECORATIVE ELEMENTS ON MAT */}
      <div className="fixed bottom-10 right-10 pointer-events-none opacity-80 hidden md:block">
         <div className="w-40 h-40 border-2 border-white/20 rounded-full flex items-center justify-center">
            <div className="w-36 h-36 border border-white/10 rounded-full"></div>
         </div>
      </div>

    </div>
  );

  return (
    <div className="min-h-screen selection:bg-[#ff7675] selection:text-white pb-20">
      
      {/* GLOBAL LIGHTING OVERLAY */}
      <div className="fixed inset-0 pointer-events-none z-50 bg-gradient-to-tr from-black/40 via-transparent to-white/10 mix-blend-overlay"></div>

      {viewMode === "input" && (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 animate-in fade-in duration-700 relative z-10">
          
          <div className="w-full max-w-4xl relative">
            
            {/* LOGO */}
            <div className="mb-12 transform -rotate-2">
              <RansomTitle text="AoT CORE" />
              <div className="text-center">
                 <span className="bg-black text-white px-2 py-1 font-mono text-sm shadow-sm rotate-1 inline-block">UPSC COMPRESSOR V3</span>
              </div>
            </div>

            {/* MAIN INPUT "CLIPBOARD" */}
            <div className="bg-[#6c5ce7] p-2 rounded-xl shadow-2xl transform rotate-1">
               <div className="bg-[#dfe6e9] rounded-lg p-1 border-4 border-dashed border-white/30">
                  <div className="bg-white rounded p-8 md:p-12 relative overflow-hidden">
                     {/* Clip part */}
                     <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-12 bg-gray-300 rounded-b-lg shadow-inner border-x-2 border-b-2 border-gray-400 z-20 flex items-center justify-center">
                        <div className="w-20 h-4 bg-gray-800 rounded-full"></div>
                     </div>

                     <div className="mt-8">
                       <label className="block font-hand text-2xl text-slate-600 mb-4 ml-2">Topic to Deconstruct:</label>
                       <div className="relative">
                          <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleCompress()}
                            placeholder="e.g. Fundamental Rights..."
                            className="w-full bg-transparent text-3xl md:text-5xl font-black text-slate-800 border-b-4 border-slate-300 focus:border-[#6c5ce7] outline-none py-4 placeholder:text-slate-300 transition-colors font-typewriter"
                          />
                          <div className="absolute right-0 bottom-4">
                             <Zap className="w-8 h-8 text-slate-300" />
                          </div>
                       </div>
                       
                       <div className="mt-12 flex justify-center">
                          <button
                            onClick={handleCompress}
                            disabled={!topic.trim()}
                            className="relative group disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <div className="absolute inset-0 bg-black rounded-lg translate-y-2 translate-x-2 transition-transform group-active:translate-y-1 group-active:translate-x-1"></div>
                            <div className="relative bg-[#ff7675] border-2 border-black text-white text-xl font-bold px-12 py-4 rounded-lg flex items-center gap-3 group-hover:-translate-y-1 group-active:translate-y-1 transition-transform">
                               <span className="font-hand tracking-widest">START ENGINE</span>
                               <ChevronRight className="w-6 h-6 bg-white text-[#ff7675] rounded-full" />
                            </div>
                          </button>
                       </div>
                     </div>

                  </div>
               </div>
            </div>

            <div className="mt-16 grid grid-cols-3 gap-4 text-center text-white/60 font-mono text-xs">
               <div>// FULL DEPTH</div>
               <div>// EXAM READY</div>
               <div>// ZERO FLUFF</div>
            </div>

          </div>
        </div>
      )}

      {viewMode === "generating" && renderParsingStatus()}
      
      {viewMode === "workspace" && (
        <div className="animate-in slide-in-from-bottom-12 duration-1000 pt-8 relative z-10">
          {renderWorkspace()}
        </div>
      )}
    </div>
  );
};

const root = createRoot(document.getElementById("root")!);
root.render(<App />);