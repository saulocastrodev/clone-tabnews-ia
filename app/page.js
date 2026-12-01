"use client";

import { useEffect, useRef, useState } from "react";

const TITLE = "Nossa Família";
const DEFAULTS = ["Papai", "Mamãe", "Filha · 12 anos", "Bebê · 1 ano"];
const EMOJIS = ["✨", "⭐", "💖", "🌟"];
const STORAGE_KEY = "familia-nomes";

function spawn(stage, className, text, vars, style, lifetime) {
  const el = document.createElement("span");
  el.className = className;
  el.textContent = text;
  Object.assign(el.style, style);
  for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
  stage.appendChild(el);
  setTimeout(() => el.remove(), lifetime);
}

function sparkle(stage, member) {
  const s = stage.getBoundingClientRect();
  const r = member.getBoundingClientRect();
  const cx = r.left - s.left + r.width / 2;
  const cy = r.top - s.top + r.height * 0.4;
  for (let i = 0; i < 14; i++) {
    const ang = (Math.PI * 2 * i) / 14;
    const dist = 60 + Math.random() * 50;
    spawn(
      stage,
      "particle",
      EMOJIS[i % EMOJIS.length],
      { "--dx": Math.cos(ang) * dist + "px", "--dy": Math.sin(ang) * dist + "px" },
      { left: cx + "px", top: cy + "px" },
      1000,
    );
  }
}

function hearts(stage, later) {
  for (let i = 0; i < 24; i++) {
    later(() => {
      spawn(
        stage,
        "heart",
        ["❤️", "💕", "💗", "💖"][i % 4],
        {
          "--size": 16 + Math.random() * 22 + "px",
          "--dur": 2.5 + Math.random() * 2 + "s",
          "--sway": (Math.random() - 0.5) * 120 + "px",
        },
        { left: 15 + Math.random() * 70 + "%" },
        5000,
      );
    }, i * 180);
  }
}

export default function Home() {
  const stageRef = useRef(null);
  const memberRefs = useRef([]);
  const [names, setNames] = useState(["", "", "", ""]);
  const [step, setStep] = useState(0); // quantos membros já entraram (5 = final)
  const [run, setRun] = useState(0);

  // Nomes personalizados (salvos só neste navegador)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(saved)) setNames(DEFAULTS.map((_, i) => saved[i] || ""));
    } catch {}
  }, []);

  function changeName(i, value) {
    const next = names.map((n, j) => (j === i ? value : n));
    setNames(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  // Sequência de entrada; roda de novo a cada clique no botão
  useEffect(() => {
    const stage = stageRef.current;
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));

    setStep(0);
    DEFAULTS.forEach((_, i) =>
      later(() => {
        setStep(i + 1);
        later(() => sparkle(stage, memberRefs.current[i]), 550);
      }, 400 + i * 1100),
    );
    later(() => {
      setStep(5);
      hearts(stage, later);
    }, 400 + DEFAULTS.length * 1100);

    return () => {
      timers.forEach(clearTimeout);
      stage.querySelectorAll(".particle, .heart").forEach((n) => n.remove());
    };
  }, [run]);

  const member = (i) => ({
    className: step > i ? "member in" : "member",
    ref: (el) => (memberRefs.current[i] = el),
  });
  const label = (i) => (
    <text className={step > i ? "label in" : "label"} y="40">
      {names[i].trim() || DEFAULTS[i]}
    </text>
  );

  return (
    <main className={step > 4 ? "show" : undefined}>
      <h1 aria-label={TITLE}>
        {[...TITLE].map((c, i) => (
          <span key={i} style={{ animationDelay: `${i * 0.07}s` }}>
            {c === " " ? " " : c}
          </span>
        ))}
      </h1>
      <p className="subtitle">Papai, mamãe, a filhona e a bebê 💕</p>

      <div className="stage" ref={stageRef}>
        <svg viewBox="0 0 800 480" role="img" aria-label="Animação da família: pai, mãe, filha de 12 anos e bebê de mãos dadas">
          {/* Céu */}
          <circle className="sun" cx="690" cy="80" r="44" />
          <g className="cloud"><ellipse cx="100" cy="80" rx="50" ry="20" /><ellipse cx="130" cy="68" rx="34" ry="22" /><ellipse cx="72" cy="72" rx="26" ry="16" /></g>
          <g className="cloud c2"><ellipse cx="300" cy="130" rx="40" ry="16" /><ellipse cx="322" cy="120" rx="26" ry="18" /></g>

          {/* Chão */}
          <ellipse className="grass-dark" cx="400" cy="470" rx="520" ry="80" />
          <ellipse className="grass" cx="400" cy="480" rx="480" ry="70" />

          {/* ===== PAPAI ===== */}
          <g transform="translate(230,420)">
            <g {...member(0)}>
              <g className="idle">
                <ellipse cx="0" cy="0" rx="50" ry="8" fill="rgba(0,0,0,.15)" />
                {/* pernas */}
                <rect x="-24" y="-95" width="20" height="95" rx="6" fill="#2c3e66" />
                <rect x="4" y="-95" width="20" height="95" rx="6" fill="#2c3e66" />
                <ellipse cx="-15" cy="-2" rx="15" ry="7" fill="#3a2a1e" />
                <ellipse cx="15" cy="-2" rx="15" ry="7" fill="#3a2a1e" />
                {/* braço segurando a mão da mamãe */}
                <line x1="28" y1="-182" x2="62" y2="-114" stroke="#3b82c4" strokeWidth="17" strokeLinecap="round" />
                <circle cx="65" cy="-112" r="10" fill="#e8b48a" />
                {/* tronco */}
                <rect x="-36" y="-200" width="72" height="112" rx="20" fill="#3b82c4" />
                <path d="M-12,-200 L0,-180 L12,-200" fill="#fff" opacity=".85" />
                {/* braço acenando */}
                <g className="wave">
                  <line x1="-28" y1="-186" x2="-68" y2="-248" stroke="#3b82c4" strokeWidth="17" strokeLinecap="round" />
                  <circle cx="-71" cy="-254" r="11" fill="#e8b48a" />
                </g>
                {/* cabeça */}
                <rect x="-9" y="-212" width="18" height="16" fill="#e8b48a" />
                <circle cx="0" cy="-236" r="30" fill="#e8b48a" />
                <path d="M-31,-238 Q-30,-272 0,-272 Q30,-272 31,-238 Q22,-256 0,-256 Q-22,-256 -31,-238Z" fill="#3a2a1e" />
                <path d="M-22,-226 Q-20,-204 0,-202 Q20,-204 22,-226 Q16,-212 0,-212 Q-16,-212 -22,-226Z" fill="#3a2a1e" opacity=".85" />
                <g className="blink"><circle cx="-10" cy="-238" r="3.5" fill="#222" /><circle cx="10" cy="-238" r="3.5" fill="#222" /></g>
                <path d="M-9,-222 Q0,-215 9,-222" stroke="#5a2a1a" strokeWidth="3" fill="none" strokeLinecap="round" />
              </g>
            </g>
            {label(0)}
          </g>

          {/* ===== MAMÃE ===== */}
          <g transform="translate(360,420)">
            <g {...member(1)}>
              <g className="idle">
                <ellipse cx="0" cy="0" rx="46" ry="8" fill="rgba(0,0,0,.15)" />
                {/* cabelo atrás */}
                <rect x="-34" y="-240" width="68" height="78" rx="28" fill="#6b3e26" />
                {/* pernas */}
                <rect x="-17" y="-72" width="13" height="72" rx="5" fill="#d9a477" />
                <rect x="4" y="-72" width="13" height="72" rx="5" fill="#d9a477" />
                <ellipse cx="-12" cy="-2" rx="12" ry="6" fill="#b8325a" />
                <ellipse cx="12" cy="-2" rx="12" ry="6" fill="#b8325a" />
                {/* braços */}
                <line x1="-24" y1="-176" x2="-62" y2="-114" stroke="#d9a477" strokeWidth="11" strokeLinecap="round" />
                <line x1="24" y1="-176" x2="62" y2="-114" stroke="#d9a477" strokeWidth="11" strokeLinecap="round" />
                {/* vestido */}
                <path d="M-28,-186 L28,-186 L52,-66 L-52,-66 Z" fill="#e0607e" stroke="#e0607e" strokeWidth="10" strokeLinejoin="round" />
                <circle cx="-14" cy="-120" r="4" fill="#fff" opacity=".6" />
                <circle cx="12" cy="-100" r="4" fill="#fff" opacity=".6" />
                <circle cx="-4" cy="-150" r="4" fill="#fff" opacity=".6" />
                <circle cx="26" cy="-80" r="4" fill="#fff" opacity=".6" />
                <circle cx="-30" cy="-84" r="4" fill="#fff" opacity=".6" />
                {/* cabeça */}
                <rect x="-7" y="-198" width="14" height="14" fill="#d9a477" />
                <circle cx="0" cy="-218" r="27" fill="#d9a477" />
                <path d="M-29,-214 Q-30,-250 0,-250 Q30,-250 29,-214 Q20,-238 4,-232 Q-14,-244 -29,-214Z" fill="#6b3e26" />
                <g className="blink"><circle cx="-9" cy="-218" r="3.2" fill="#222" /><circle cx="9" cy="-218" r="3.2" fill="#222" /></g>
                <circle cx="-16" cy="-207" r="5" fill="#ff8fa3" opacity=".5" />
                <circle cx="16" cy="-207" r="5" fill="#ff8fa3" opacity=".5" />
                <path d="M-8,-204 Q0,-197 8,-204" stroke="#a8324f" strokeWidth="3" fill="none" strokeLinecap="round" />
              </g>
            </g>
            {label(1)}
          </g>

          {/* ===== FILHA (12 anos) ===== */}
          <g transform="translate(475,420)">
            <g {...member(2)}>
              <g className="idle">
                <ellipse cx="0" cy="0" rx="40" ry="7" fill="rgba(0,0,0,.15)" />
                {/* rabo de cavalo */}
                <g className="pony"><ellipse cx="34" cy="-178" rx="12" ry="26" fill="#4a2e1c" /></g>
                {/* pernas */}
                <rect x="-18" y="-64" width="15" height="64" rx="5" fill="#5b4b8a" />
                <rect x="3" y="-64" width="15" height="64" rx="5" fill="#5b4b8a" />
                <ellipse cx="-11" cy="-2" rx="12" ry="6" fill="#fff" />
                <ellipse cx="11" cy="-2" rx="12" ry="6" fill="#fff" />
                {/* braços */}
                <line x1="-20" y1="-140" x2="-48" y2="-114" stroke="#f5b841" strokeWidth="12" strokeLinecap="round" />
                <circle cx="-52" cy="-112" r="8" fill="#e8b48a" />
                <line x1="20" y1="-140" x2="52" y2="-84" stroke="#f5b841" strokeWidth="12" strokeLinecap="round" />
                <circle cx="55" cy="-80" r="8" fill="#e8b48a" />
                {/* camiseta */}
                <rect x="-26" y="-152" width="52" height="94" rx="16" fill="#f5b841" />
                <path d="M-8,-118 l8,-8 l8,8 l-8,12z" fill="#e0607e" />
                {/* cabeça */}
                <rect x="-6" y="-162" width="12" height="12" fill="#e8b48a" />
                <circle cx="0" cy="-180" r="24" fill="#e8b48a" />
                <path d="M-25,-178 Q-26,-208 0,-208 Q26,-208 25,-178 Q18,-196 0,-194 Q-16,-196 -25,-178Z" fill="#4a2e1c" />
                <circle cx="22" cy="-196" r="5" fill="#e0607e" />
                <g className="blink"><circle cx="-8" cy="-180" r="3" fill="#222" /><circle cx="8" cy="-180" r="3" fill="#222" /></g>
                <circle cx="-14" cy="-170" r="4" fill="#ff8fa3" opacity=".5" />
                <circle cx="14" cy="-170" r="4" fill="#ff8fa3" opacity=".5" />
                <path d="M-8,-169 Q0,-160 8,-169" stroke="#a8324f" strokeWidth="3" fill="none" strokeLinecap="round" />
              </g>
            </g>
            {label(2)}
          </g>

          {/* ===== BEBÊ (1–2 anos) ===== */}
          <g transform="translate(575,420)">
            <g {...member(3)}>
              <g className="bounce">
                <ellipse cx="0" cy="0" rx="28" ry="6" fill="rgba(0,0,0,.15)" />
                {/* perninhas */}
                <rect x="-15" y="-30" width="13" height="30" rx="6" fill="#f0c49a" />
                <rect x="2" y="-30" width="13" height="30" rx="6" fill="#f0c49a" />
                <ellipse cx="-9" cy="-2" rx="10" ry="5" fill="#ff9fb8" />
                <ellipse cx="9" cy="-2" rx="10" ry="5" fill="#ff9fb8" />
                {/* bracinho segurando a irmã */}
                <line x1="-16" y1="-64" x2="-42" y2="-80" stroke="#7fd1ae" strokeWidth="11" strokeLinecap="round" />
                <circle cx="-45" cy="-80" r="7" fill="#f0c49a" />
                {/* macacãozinho */}
                <rect x="-23" y="-78" width="46" height="56" rx="20" fill="#7fd1ae" />
                <circle cx="0" cy="-50" r="7" fill="#fff" opacity=".7" />
                {/* bracinho acenando */}
                <g className="wave-baby">
                  <line x1="16" y1="-66" x2="36" y2="-92" stroke="#7fd1ae" strokeWidth="11" strokeLinecap="round" />
                  <circle cx="38" cy="-96" r="7" fill="#f0c49a" />
                </g>
                {/* cabeça grande de bebê */}
                <circle cx="0" cy="-102" r="25" fill="#f0c49a" />
                <path d="M-4,-126 q4,-12 10,-4 q-6,-2 -6,6" fill="#6b3e26" />
                <path d="M8,-127 l12,-8 l0,14 z M8,-127 l-12,-8 l0,14 z" fill="#ff6f91" />
                <circle cx="8" cy="-127" r="3.5" fill="#ff3f6c" />
                <g className="blink"><circle cx="-8" cy="-102" r="3.5" fill="#222" /><circle cx="8" cy="-102" r="3.5" fill="#222" /></g>
                <circle cx="-15" cy="-92" r="5" fill="#ff8fa3" opacity=".6" />
                <circle cx="15" cy="-92" r="5" fill="#ff8fa3" opacity=".6" />
                <ellipse cx="0" cy="-89" rx="5" ry="4" fill="#a8324f" />
              </g>
            </g>
            {label(3)}
          </g>
        </svg>
      </div>

      <div className="panel">
        {["Papai", "Mamãe", "Filha", "Bebê"].map((name, i) => (
          <label key={name}>
            {name}
            <input value={names[i]} placeholder={DEFAULTS[i]} onChange={(e) => changeName(i, e.target.value)} />
          </label>
        ))}
        <button onClick={() => setRun((r) => r + 1)}>✨ Gerar a família de novo</button>
      </div>
    </main>
  );
}
