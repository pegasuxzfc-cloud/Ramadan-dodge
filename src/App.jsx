import { useState, useEffect, useRef, useCallback } from "react";

// ─────────────────────────────────────────────
//  CONSTANTS
// ─────────────────────────────────────────────
const GW = 480, GH = 640, GROUND_Y = 540, PW = 48, PH = 76, PSPEED = 7;
const INIT_SPEED = 3.2, INIT_INTERVAL = 1100;
const FOOD = ["🍌","🌮","💧","🍕","🍎","🥤","🍇","🥪","🍩","🍊","🧁","🍔","🌯","🧃","🍫"];
const rand = (a, b) => Math.random() * (b - a) + a;
const STARS = Array.from({ length: 70 }, () => ({
  x: rand(0, GW), y: rand(0, GH * 0.62), r: rand(0.4, 2), blink: rand(0.2, 1.4),
}));

// ─────────────────────────────────────────────
//  AUDIO — single instance, fully controlled
// ─────────────────────────────────────────────
const audio = new Audio("/ramadan.mp3");
audio.loop = true;
audio.volume = 0.55;

function audioPlay()  { audio.play().catch(() => {}); }
function audioPause() { audio.pause(); }
function audioStop()  { audio.pause(); audio.currentTime = 0; }

// ─────────────────────────────────────────────
//  BACKGROUND — static parts never re-render
// ─────────────────────────────────────────────
function StaticBg() {
  return (
    <svg width={GW} height={GH} style={{ position:"absolute", top:0, left:0, pointerEvents:"none" }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#020b1a"/>
          <stop offset="55%"  stopColor="#0a1a40"/>
          <stop offset="100%" stopColor="#152060"/>
        </linearGradient>
        <linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#1a3a1a"/>
          <stop offset="100%" stopColor="#0b1f0b"/>
        </linearGradient>
        <filter id="gl"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="sg"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width={GW} height={GH} fill="url(#sky)"/>
      {/* building wings */}
      <rect x={0}   y={365} width={125} height={175} fill="#070f20"/>
      <rect x={355} y={365} width={125} height={175} fill="#070f20"/>
      {[14,46,78].map((x,i)=><g key={i}><rect x={x} y={385} width={22} height={34} rx={11} fill="#c9930a" opacity={0.75}/><rect x={x+5} y={388} width={12} height={28} rx={6} fill="#ffd54f" opacity={0.2}/></g>)}
      {[364,396,428].map((x,i)=><g key={i}><rect x={x} y={385} width={22} height={34} rx={11} fill="#c9930a" opacity={0.75}/><rect x={x+5} y={388} width={12} height={28} rx={6} fill="#ffd54f" opacity={0.2}/></g>)}
      {[24,66].map((x,i)=><rect key={i} x={x} y={438} width={20} height={28} rx={10} fill="#c9930a" opacity={0.45}/>)}
      {[374,416].map((x,i)=><rect key={i} x={x} y={438} width={20} height={28} rx={10} fill="#c9930a" opacity={0.45}/>)}
      {/* main block */}
      <rect x={96} y={298} width={288} height={242} fill="#080f22"/>
      <rect x={86} y={284} width={308} height={22}  fill="#060c1c"/>
      {[86,110,134,158,182,206,230,254,278,302,326,350].map((x,i)=><rect key={i} x={x} y={267} width={18} height={21} fill="#060c1c"/>)}
      {[114,164,214,264,314].map((x,i)=><g key={i}><rect x={x} y={384} width={30} height={50} rx={15} fill="#c9930a" opacity={0.85}/><rect x={x+7} y={388} width={16} height={42} rx={8} fill="#ffd54f" opacity={0.28}/></g>)}
      {[124,188,250,314].map((x,i)=><rect key={i} x={x} y={326} width={26} height={38} rx={13} fill="#c9930a" opacity={0.55}/>)}
      {/* tower */}
      <rect x={188} y={206} width={104} height={106} fill="#060c1c"/>
      <rect x={180} y={196} width={120} height={18}  fill="#050a18"/>
      <rect x={216} y={252} width={48}  height={60}  rx={24} fill="#c9930a" opacity={0.92}/>
      <rect x={225} y={257} width={30}  height={52}  rx={15} fill="#ffd54f" opacity={0.22}/>
      <polygon points="180,196 300,196 240,148" fill="#050a18"/>
      <g transform="translate(240,142)" filter="url(#gl)">
        <circle cx={0} cy={0}  r={11}  fill="#FFD700"/>
        <circle cx={5} cy={-4} r={8}   fill="#050a18"/>
        <circle cx={12} cy={-16} r={3.5} fill="#FFD700"/>
      </g>
      {[104,132,160,300,328,356].map((x,i)=><rect key={i} x={x} y={306} width={9} height={128} fill="#060c1c"/>)}
      <rect x={66} y={522} width={348} height={12} fill="#060c1c"/>
      <rect x={46} y={530} width={388} height={8}  fill="#050a18"/>
      {/* lamps */}
      {[36,444].map((x,i)=><g key={i}><line x1={x} y1={418} x2={x} y2={534} stroke="#0e1e38" strokeWidth={3.5}/><circle cx={x} cy={413} r={9} fill="#ffd54f" opacity={0.95} filter="url(#gl)"/></g>)}
      {/* ground */}
      <rect x={0}   y={GROUND_Y} width={GW}  height={GH-GROUND_Y} fill="url(#gnd)"/>
      <rect x={188} y={GROUND_Y} width={104} height={GH-GROUND_Y} fill="#b8860b" opacity={0.08}/>
      {/* lanterns */}
      <path d={`M0,${GROUND_Y-76} Q${GW/2},${GROUND_Y-118} ${GW},${GROUND_Y-76}`} stroke="#c9930a" strokeWidth={1} fill="none" opacity={0.35}/>
      {[36,96,156,216,276,336,396,444].map((x,i)=>{
        const ly=GROUND_Y-76+Math.sin((x/GW)*Math.PI)*(-42)+22;
        return(<g key={i}><rect x={x-7} y={ly} width={14} height={20} rx={5} fill={i%2===0?"#e53935":"#FFD700"} opacity={0.88}/><ellipse cx={x} cy={ly+20} rx={7} ry={4.5} fill={i%2===0?"#ff6b35":"#ffe082"} opacity={0.35}/></g>);
      })}
    </svg>
  );
}

// animated parts — stars + moon — separate so StaticBg never re-renders
function AnimBg({ t }) {
  const mp = Math.sin(t * 0.0003) * 3;
  return (
    <svg width={GW} height={GH} style={{ position:"absolute", top:0, left:0, pointerEvents:"none" }}>
      <defs>
        <filter id="sg2"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      {STARS.map((s,i)=>(
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="white"
          opacity={0.4+0.6*Math.abs(Math.sin(t*s.blink*0.001+i*0.7))}/>
      ))}
      {Math.sin(t*0.00041)>0.97&&<line x1={100+((t*0.06)%300)} y1={60} x2={145+((t*0.06)%300)} y2={82} stroke="white" strokeWidth={1.5} opacity={0.7}/>}
      <circle cx={390} cy={68+mp} r={50} fill="#fffde0" opacity={0.12} filter="url(#sg2)"/>
      <circle cx={390} cy={68+mp} r={34} fill="#fff9c4"/>
      <circle cx={407} cy={59+mp} r={28} fill="#0a1a40"/>
      <circle cx={378} cy={75+mp} r={4}   fill="#f0e68c" opacity={0.28}/>
      <circle cx={395} cy={80+mp} r={2.5} fill="#f0e68c" opacity={0.22}/>
    </svg>
  );
}

// ─────────────────────────────────────────────
//  TALAT SPRITE
// ─────────────────────────────────────────────
function Talat({ x, y, hit, frame, still }) {
  const f   = still ? 0 : frame;
  const leg = Math.sin(f * 0.25) * 8;
  const arm = Math.sin(f * 0.25) * 6;
  const bob = Math.abs(Math.sin(f * 0.25)) * 3;
  return (
    <g transform={`translate(${x},${y + bob})`}>
      <ellipse cx={24} cy={PH+4} rx={16} ry={5} fill="rgba(0,0,0,0.28)"/>
      <g transform={`rotate(${leg},24,60)`}><rect x={14} y={58} width={8} height={22} rx={4} fill="#12122a"/></g>
      <g transform={`rotate(${-leg},24,60)`}><rect x={26} y={58} width={8} height={22} rx={4} fill="#12122a"/></g>
      <ellipse cx={18} cy={80} rx={7} ry={4} fill="#1a1a2e"/>
      <ellipse cx={30} cy={80} rx={7} ry={4} fill="#1a1a2e"/>
      <path d="M8,28 Q5,46 5,64 Q10,74 24,75 Q38,74 43,64 Q43,46 40,28 Z" fill="#16163a"/>
      <path d="M14,30 Q11,52 13,72" stroke="#22226a" strokeWidth={1.5} fill="none" opacity={0.55}/>
      <path d="M24,29 Q24,54 25,73" stroke="#22226a" strokeWidth={1.5} fill="none" opacity={0.55}/>
      <path d="M34,30 Q37,52 35,72" stroke="#22226a" strokeWidth={1.5} fill="none" opacity={0.55}/>
      <path d="M5,64 Q24,70 43,64" stroke="#c9930a" strokeWidth={1.6} fill="none"/>
      <g transform={`rotate(${arm},10,34)`}>
        <path d="M10,34 Q3,46 4,56" stroke="#16163a" strokeWidth={9} strokeLinecap="round" fill="none"/>
        <ellipse cx={4} cy={58} rx={5.5} ry={4.5} fill="#c8845a"/>
        <rect x={1} y={54} width={7} height={3} rx={1.5} fill="#c9930a"/>
      </g>
      <g transform={`rotate(${-arm},38,34)`}>
        <path d="M38,34 Q45,46 44,56" stroke="#16163a" strokeWidth={9} strokeLinecap="round" fill="none"/>
        <ellipse cx={44} cy={58} rx={5.5} ry={4.5} fill="#c8845a"/>
        <rect x={40} y={54} width={7} height={3} rx={1.5} fill="#c9930a"/>
        <g transform="translate(2,6)">
          <path d="M0,0 Q7,0 7,7 Q7,12 3.5,12 Q0,12 0,7 Z" fill="#8B6914" stroke="#6B4F0E" strokeWidth={0.5}/>
          <path d="M0,2 Q3.5,-2 7,2" stroke="#6B4F0E" strokeWidth={1} fill="none"/>
        </g>
      </g>
      <ellipse cx={24} cy={18} rx={17} ry={18} fill="#16163a"/>
      <ellipse cx={24} cy={16} rx={15} ry={15} fill="#20205a"/>
      <rect x={11} y={14} width={26} height={17} rx={4} fill="#16163a"/>
      <ellipse cx={24} cy={12} rx={11} ry={8} fill="#c8845a"/>
      <ellipse cx={22} cy={9}  rx={6}  ry={4} fill="#d8986a" opacity={0.5}/>
      <ellipse cx={19} cy={17} rx={4.5} ry={3.5} fill="white"/>
      <ellipse cx={29} cy={17} rx={4.5} ry={3.5} fill="white"/>
      <circle cx={19} cy={17} r={2.8} fill="#4a2008"/>
      <circle cx={29} cy={17} r={2.8} fill="#4a2008"/>
      <circle cx={19} cy={17} r={1.6} fill="#0d0500"/>
      <circle cx={29} cy={17} r={1.6} fill="#0d0500"/>
      <circle cx={20} cy={15.5} r={1} fill="white"/>
      <circle cx={30} cy={15.5} r={1} fill="white"/>
      <path d="M14.5,14 Q19,11.5 23.5,14" stroke="#0d0500" strokeWidth={1.3} fill="none"/>
      <path d="M24.5,14 Q29,11.5 33.5,14" stroke="#0d0500" strokeWidth={1.3} fill="none"/>
      <path d="M15,12 Q19,10 23,11.5"  stroke="#3a1800" strokeWidth={1.7} strokeLinecap="round" fill="none"/>
      <path d="M25,11.5 Q29,10 33,12"  stroke="#3a1800" strokeWidth={1.7} strokeLinecap="round" fill="none"/>
      <rect x={11} y={21} width={26} height={13} rx={3} fill="#16163a"/>
      <path d="M9,16 Q6,30 8,42 Q16,46 22,44"  stroke="#16163a" strokeWidth={3} fill="none"/>
      <path d="M39,16 Q42,30 40,42 Q32,46 26,44" stroke="#16163a" strokeWidth={3} fill="none"/>
      {hit && <text x={24} y={-10} textAnchor="middle" fontSize={18}>💥</text>}
    </g>
  );
}

// ─────────────────────────────────────────────
//  MAIN GAME
// ─────────────────────────────────────────────
export default function RamadanDodge() {
  // ── UI state (drives renders) ──
  const [gs,         setGs]         = useState("idle"); // idle|playing|paused|dead
  const [, setRenderTick] = useState(0);       // forces repaint each RAF frame
  const [score,      setScore]      = useState(0);
  const [lives,      setLives]      = useState(3);
  const [bestScore,  setBestScore]  = useState(0);
  const [hit,        setHit]        = useState(false);
  const [shake,      setShake]      = useState(false);
  const [muted,      setMuted]      = useState(false);
  const [levelUp,    setLevelUp]    = useState(false);
  const [lastFood,   setLastFood]   = useState("");
  const [leftHeld,   setLeftHeld]   = useState(false);
  const [rightHeld,  setRightHeld]  = useState(false);
  const [bgT,        setBgT]        = useState(0);  // background animation time

  // ── Game state in refs (no re-render needed) ──
  const pxRef       = useRef(GW / 2 - PW / 2);
  const itemsRef    = useRef([]);
  const particles   = useRef([]);
  const scoreRef    = useRef(0);
  const livesRef    = useRef(3);
  const speedRef    = useRef(INIT_SPEED);
  const frameRef    = useRef(0);
  const levelRef    = useRef(1);
  const gsRef       = useRef("idle");
  const keys        = useRef({});
  const leftRef     = useRef(false);
  const rightRef    = useRef(false);
  const touchRef    = useRef(null);
  const rafRef      = useRef(null);
  const lastTimeRef = useRef(null);
  const spawnTimer  = useRef(0);
  const hitTimers   = useRef([]);

  // ── Keyboard ──
  useEffect(() => {
    const down = e => {
      keys.current[e.key] = true;
      if (e.key === " " || e.key === "Escape") {
        e.preventDefault();
        if (gsRef.current === "playing") doPause();
        else if (gsRef.current === "paused") doResume();
      }
    };
    const up = e => { keys.current[e.key] = false; };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup",   up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup",   up);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Background animation — completely separate 30fps ticker ──
  useEffect(() => {
    let id;
    let last = 0;
    const tick = ts => {
      if (ts - last > 33) { // ~30fps
        last = ts;
        setBgT(t => t + 33);
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);

  // ─────────────────────────────────────────────
  //  GAME LOOP — requestAnimationFrame, delta-time
  // ─────────────────────────────────────────────
  const startLoop = useCallback(() => {
    lastTimeRef.current = null;

    const loop = ts => {
      if (gsRef.current !== "playing") { rafRef.current = null; return; }

      // Delta time — cap at 50ms to prevent spiral of death on tab switch
      const dt = lastTimeRef.current === null ? 16 : Math.min(ts - lastTimeRef.current, 50);
      lastTimeRef.current = ts;

      // ── Move player ──
      let nx = pxRef.current;
      if (keys.current["ArrowLeft"]  || keys.current["a"] || leftRef.current)  nx -= PSPEED * (dt / 16);
      if (keys.current["ArrowRight"] || keys.current["d"] || rightRef.current) nx += PSPEED * (dt / 16);
      pxRef.current = Math.max(0, Math.min(GW - PW, nx));

      // ── Move items + collision ──
      const step = speedRef.current * (dt / 16);
      let gotHit = false, hitX = 0, hitY = 0;
      const py = GROUND_Y - PH;

      itemsRef.current = itemsRef.current
        .map(it => ({
          ...it,
          y: it.y + step,
          x: Math.max(-10, Math.min(GW - 20, it.x + it.wobble * (dt / 16))),
          rot: it.rot + it.spin * (dt / 16),
        }))
        .filter(it => {
          if (it.y > GROUND_Y + 30) return false;
          const cx = it.x + 20, cy = it.y + 20;
          if (!gotHit && cx > pxRef.current + 8 && cx < pxRef.current + PW - 8
              && cy > py + 12 && cy < py + PH) {
            gotHit = true; hitX = it.x; hitY = it.y;
            return false;
          }
          return true;
        });

      if (gotHit) {
        const nl = livesRef.current - 1;
        livesRef.current = nl;
        // spawn particles
        particles.current = Array.from({ length: 10 }, (_, i) => ({
          id: Date.now() + i, x: hitX + rand(-24, 24), y: hitY + rand(-24, 24), hue: rand(10, 50),
        }));
        hitTimers.current.forEach(clearTimeout);
        const t1 = setTimeout(() => { setHit(false);   }, 350);
        const t2 = setTimeout(() => { setShake(false);  }, 420);
        const t3 = setTimeout(() => { particles.current = []; setRenderTick(n => n+1); }, 750);
        hitTimers.current = [t1, t2, t3];
        setHit(true); setShake(true); setLives(nl);
        if (nl <= 0) {
          setBestScore(b => Math.max(b, Math.floor(scoreRef.current)));
          gsRef.current = "dead";
          setGs("dead");
          audioPause();
          return; // stop loop
        }
      }

      // ── Spawn ──
      spawnTimer.current += dt;
      const interval = Math.max(450, INIT_INTERVAL - Math.floor(scoreRef.current / 200) * 75);
      if (spawnTimer.current >= interval) {
        spawnTimer.current = 0;
        const emoji = FOOD[Math.floor(Math.random() * FOOD.length)];
        setLastFood(emoji);
        itemsRef.current.push({
          id: Date.now() + Math.random(),
          x: rand(24, GW - 60), y: -50, emoji,
          wobble: rand(-1.3, 1.3), rot: rand(-25, 25), spin: rand(-3, 3),
          scale: rand(0.85, 1.25),
        });
      }

      // ── Score ──
      scoreRef.current += dt / 16;
      const rounded = Math.floor(scoreRef.current / 10) * 10;
      if (rounded !== score) setScore(rounded);

      // ── Level up ──
      const newLevel = Math.floor(scoreRef.current / 300) + 1;
      if (newLevel > levelRef.current) {
        levelRef.current = newLevel;
        speedRef.current = INIT_SPEED + (newLevel - 1) * 0.45;
        setLevelUp(true);
        setTimeout(() => setLevelUp(false), 2000);
      }

      // ── Frame counter for walk animation ──
      frameRef.current++;

      // ── Trigger render ──
      setRenderTick(n => n + 1);

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
  }, []);

  // ─────────────────────────────────────────────
  //  ACTIONS
  // ─────────────────────────────────────────────
  const startGame = useCallback(() => {
    stopLoop();
    hitTimers.current.forEach(clearTimeout);
    pxRef.current     = GW / 2 - PW / 2;
    itemsRef.current  = [];
    particles.current = [];
    scoreRef.current  = 0;
    livesRef.current  = 3;
    speedRef.current  = INIT_SPEED;
    frameRef.current  = 0;
    levelRef.current  = 1;
    spawnTimer.current = 0;
    gsRef.current     = "playing";
    setGs("playing"); setScore(0); setLives(3); setHit(false);
    setShake(false); setLevelUp(false); setLastFood("");
    audioStop(); audioPlay();
    startLoop();
  }, [startLoop, stopLoop]);

  const doPause = useCallback(() => {
    stopLoop();
    gsRef.current = "paused";
    setGs("paused");
    audioPause();
  }, [stopLoop]);

  const doResume = useCallback(() => {
    gsRef.current = "playing";
    setGs("playing");
    audioPlay();
    startLoop();
  }, [startLoop]);

  const goMenu = useCallback(() => {
    stopLoop();
    gsRef.current = "idle";
    setGs("idle");
    audioStop();
  }, [stopLoop]);

  const toggleMute = useCallback(() => {
    setMuted(m => {
      audio.muted = !m;
      return !m;
    });
  }, []);

  // Touch
  const onTouchStart = e => { touchRef.current = e.touches[0].clientX; };
  const onTouchMove  = e => {
    if (touchRef.current === null) return;
    const dx = e.touches[0].clientX - touchRef.current;
    touchRef.current = e.touches[0].clientX;
    pxRef.current = Math.max(0, Math.min(GW - PW, pxRef.current + dx * 1.7));
  };

  // Cleanup on unmount
  useEffect(() => () => {
    stopLoop();
    hitTimers.current.forEach(clearTimeout);
    audioStop();
  }, [stopLoop]);

  // Derived
  const isPlaying = gs === "playing";
  const isPaused  = gs === "paused";
  const isDead    = gs === "dead";
  const isIdle    = gs === "idle";
  const level     = Math.floor(score / 300) + 1;

  // ─────────────────────────────────────────────
  //  RENDER
  // ─────────────────────────────────────────────
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Tajawal:wght@400;700&display=swap');
        *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
        @keyframes particleFly{0%{transform:translate(0,0) scale(1.2);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(0);opacity:0}}
        @keyframes scorePop{0%{transform:translateY(0) scale(1);opacity:1}100%{transform:translateY(-55px) scale(1.5);opacity:0}}
        @keyframes shake{0%,100%{transform:translateX(0)}18%{transform:translateX(-9px) rotate(-1deg)}36%{transform:translateX(9px) rotate(1deg)}54%{transform:translateX(-6px)}72%{transform:translateX(6px)}}
        @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
        @keyframes floatIn{from{opacity:0;transform:scale(0.85) translateY(22px)}to{opacity:1;transform:scale(1) translateY(0)}}
        @keyframes heartbeat{0%,100%{transform:scale(1)}14%{transform:scale(1.35)}28%{transform:scale(1)}42%{transform:scale(1.35)}70%{transform:scale(1)}}
        @keyframes glitter{0%,100%{text-shadow:0 0 8px #FFD700,0 0 22px #FFD700}50%{text-shadow:0 0 18px #FFD700,0 0 45px #c9930a}}
        @keyframes levelPop{0%{opacity:0;transform:translateY(20px) scale(0.8)}20%{opacity:1;transform:translateY(0) scale(1.15)}80%{opacity:1;transform:scale(1)}100%{opacity:0;transform:translateY(-20px)}}
        .btn-gold{background:linear-gradient(135deg,#FFD700,#e8a800,#c9930a);color:#0d1f4a;border:none;padding:13px 38px;border-radius:50px;font-size:18px;font-weight:bold;font-family:'Fredoka One',cursive;cursor:pointer;letter-spacing:1px;box-shadow:0 4px 28px rgba(255,215,0,0.45);transition:transform .15s,box-shadow .15s;display:inline-flex;align-items:center;gap:8px;}
        .btn-gold:hover{transform:scale(1.06);box-shadow:0 8px 38px rgba(255,215,0,0.65)}
        .btn-gold:active{transform:scale(0.96)}
        .btn-outline{background:rgba(255,255,255,0.06);color:rgba(255,215,0,0.85);border:1.5px solid rgba(255,215,0,0.35);padding:11px 26px;border-radius:50px;font-size:16px;font-weight:bold;font-family:'Fredoka One',cursive;cursor:pointer;transition:all .15s;display:inline-flex;align-items:center;gap:8px;backdrop-filter:blur(6px);}
        .btn-outline:hover{background:rgba(255,215,0,0.12);border-color:rgba(255,215,0,0.6)}
        .btn-outline:active{transform:scale(0.96)}
        .ctrl-btn{width:76px;height:76px;border-radius:22px;background:rgba(255,215,0,0.10);border:2px solid rgba(255,215,0,0.3);font-size:28px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .12s,transform .12s;color:white;backdrop-filter:blur(6px);user-select:none;-webkit-user-select:none;box-shadow:0 4px 16px rgba(0,0,0,0.3);}
        .ctrl-btn:active,.ctrl-btn.held{background:rgba(255,215,0,0.28);transform:scale(0.91);}
        .pill{background:rgba(3,9,24,0.85);backdrop-filter:blur(10px);border:1.5px solid rgba(255,215,0,0.18);border-radius:14px;padding:6px 14px;font-family:'Fredoka One',cursive;}
        .icon-btn{background:rgba(3,9,24,0.85);border:1.5px solid rgba(255,215,0,0.2);border-radius:12px;padding:8px 12px;font-size:19px;cursor:pointer;backdrop-filter:blur(10px);transition:all .14s;color:white;display:flex;align-items:center;justify-content:center;line-height:1;}
        .icon-btn:hover{background:rgba(255,215,0,0.14);border-color:rgba(255,215,0,0.45);}
        .icon-btn:active{transform:scale(0.91);}
        .icon-btn.red{border-color:rgba(255,80,80,0.35);}
        .icon-btn.red:hover{background:rgba(200,30,30,0.2);}
        .icon-btn.active{background:rgba(255,215,0,0.2);border-color:rgba(255,215,0,0.55);}
      `}</style>

      <div style={{
        display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
        minHeight:"100vh",
        background:"radial-gradient(ellipse at 50% 0%,#0c1a40 0%,#010810 65%)",
        fontFamily:"'Fredoka One',cursive",
        userSelect:"none", padding:"10px 0",
      }}>

        {/* Title */}
        <div style={{ marginBottom:10, fontSize:18, color:"#FFD700", letterSpacing:3, animation:"glitter 2.5s infinite", textAlign:"center" }}>
          🌙 RAMADAN DODGE: TALAT EDITION 🌙
        </div>

        {/* ═══ CANVAS ═══ */}
        <div
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          style={{
            position:"relative", width:GW, height:GH,
            overflow:"hidden", borderRadius:22,
            border:"2px solid rgba(255,215,0,0.35)",
            boxShadow:"0 0 70px rgba(255,215,0,0.12),0 0 140px rgba(201,147,10,0.06),inset 0 0 50px rgba(0,0,0,0.55)",
            animation: shake ? "shake 0.42s ease" : "none",
          }}
        >
          {/* Layers — static never re-renders, anim at 30fps */}
          <StaticBg/>
          <AnimBg t={bgT}/>

          {/* Falling food — read from ref */}
          {itemsRef.current.map(it => (
            <div key={it.id} style={{
              position:"absolute", left:it.x, top:it.y,
              fontSize: 34 * it.scale,
              transform:`rotate(${it.rot}deg)`,
              filter:"drop-shadow(0 4px 10px rgba(0,0,0,0.55))",
              pointerEvents:"none",
            }}>{it.emoji}</div>
          ))}

          {/* Particles */}
          {particles.current.map(p => (
            <div key={p.id} style={{
              position:"absolute", left:p.x, top:p.y,
              width:11, height:11, borderRadius:"50%",
              background:`hsl(${p.hue},100%,62%)`,
              "--dx":`${rand(-45,45)}px`, "--dy":`${rand(-60,-10)}px`,
              animation:"particleFly 0.65s ease-out forwards",
              pointerEvents:"none", zIndex:25,
            }}/>
          ))}

          {/* Player */}
          {(isPlaying || isPaused) && (
            <svg style={{
              position:"absolute", left:pxRef.current, top:GROUND_Y - PH,
              filter: hit ? "brightness(2.5) saturate(0)" : "none",
              transition:"filter 0.1s", overflow:"visible",
            }} width={PW+20} height={PH+20}>
              <Talat x={0} y={0} hit={hit} frame={frameRef.current} still={isPaused}/>
            </svg>
          )}

          {/* HUD */}
          {(isPlaying || isPaused) && (
            <div style={{
              position:"absolute", top:12, left:0, width:"100%",
              display:"flex", justifyContent:"space-between", alignItems:"flex-start",
              padding:"0 12px", zIndex:15, boxSizing:"border-box", gap:6,
            }}>
              <div className="pill" style={{color:"#fff", minWidth:70}}>
                <div style={{color:"#555",fontSize:10}}>SCORE</div>
                <div style={{color:"#FFD700",fontSize:22,lineHeight:1.1}}>{score}</div>
              </div>
              <div className="pill" style={{textAlign:"center",flex:1,maxWidth:180}}>
                <div style={{fontSize:10,color:"#555",marginBottom:1}}>LVL {level}</div>
                <div style={{display:"flex",justifyContent:"center",gap:2}}>
                  {[0,1,2].map(i => (
                    <span key={i} style={{
                      fontSize:18, display:"inline-block",
                      filter: i < lives ? "none" : "grayscale(1) opacity(0.2)",
                      animation: i < lives && lives === 1 ? "heartbeat 1s infinite" : "none",
                    }}>❤️</span>
                  ))}
                </div>
              </div>
              <div style={{display:"flex",gap:5,alignItems:"center"}}>
                <button className={`icon-btn${isPaused?" active":""}`} onClick={isPaused ? doResume : doPause} title="Pause (Space)">
                  {isPaused ? "▶" : "⏸"}
                </button>
                <button className="icon-btn red" onClick={startGame} title="Restart">🔄</button>
                <button className={`icon-btn${muted?" active":""}`} onClick={toggleMute} title="Mute">
                  {muted ? "🔇" : "🔊"}
                </button>
                <div className="pill" style={{color:"#fff",textAlign:"right",minWidth:58}}>
                  <div style={{color:"#555",fontSize:10}}>BEST</div>
                  <div style={{color:"#c9930a",fontSize:20,lineHeight:1.1}}>{bestScore}</div>
                </div>
              </div>
            </div>
          )}

          {/* Haram label */}
          {isPlaying && lastFood && (
            <div style={{
              position:"absolute", top:86, left:"50%", transform:"translateX(-50%)",
              background:"rgba(170,12,12,0.9)", color:"white",
              borderRadius:20, padding:"3px 16px", fontSize:13,
              fontFamily:"'Tajawal',sans-serif",
              border:"1px solid rgba(255,80,80,0.3)", zIndex:14, whiteSpace:"nowrap",
            }}>🚫 Haram! {lastFood}</div>
          )}

          {/* Level-up banner */}
          {levelUp && (
            <div style={{
              position:"absolute", top:"36%", left:"50%", transform:"translateX(-50%)",
              zIndex:28, animation:"levelPop 2s ease forwards",
              textAlign:"center", pointerEvents:"none",
            }}>
              <div style={{fontSize:12,color:"rgba(255,215,0,0.7)",letterSpacing:4}}>LEVEL UP!</div>
              <div style={{fontSize:40,color:"#FFD700",textShadow:"0 0 30px rgba(255,215,0,0.8)"}}>⭐ LVL {level}</div>
              <div style={{fontSize:12,color:"rgba(255,200,100,0.7)",fontFamily:"'Tajawal',sans-serif"}}>Getting spicier 🌶️</div>
            </div>
          )}

          {/* ── PAUSE OVERLAY ── */}
          {isPaused && (
            <div style={{
              position:"absolute", inset:0,
              background:"rgba(2,8,20,0.9)",
              display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
              zIndex:26, backdropFilter:"blur(8px)", animation:"floatIn 0.3s ease",
            }}>
              <div style={{fontSize:58,marginBottom:10,animation:"pulse 2s infinite"}}>⏸️</div>
              <div style={{fontSize:32,color:"#FFD700",marginBottom:6,letterSpacing:2,textShadow:"0 0 24px rgba(255,215,0,0.55)"}}>Paused</div>
              <div style={{color:"rgba(180,180,220,0.6)",fontSize:13,marginBottom:32,fontFamily:"'Tajawal',sans-serif"}}>Space / Esc to resume</div>
              <div style={{display:"flex",gap:14,flexWrap:"wrap",justifyContent:"center"}}>
                <button className="btn-gold"    onClick={doResume}>▶ Resume</button>
                <button className="btn-outline" onClick={startGame}>🔄 Restart</button>
              </div>
            </div>
          )}

          {/* ── IDLE SCREEN ── */}
          {isIdle && (
            <div style={{
              position:"absolute", inset:0,
              background:"linear-gradient(180deg,rgba(2,10,28,0.96) 0%,rgba(10,24,66,0.93) 100%)",
              display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
              zIndex:20, animation:"floatIn 0.6s ease", backdropFilter:"blur(3px)",
            }}>
              <div style={{fontSize:66,marginBottom:4,animation:"pulse 2.2s infinite"}}>🌙</div>
              <div style={{fontSize:36,color:"#FFD700",marginBottom:3,letterSpacing:2,textShadow:"0 0 35px rgba(255,215,0,0.65)"}}>Ramadan Dodge</div>
              <div style={{fontSize:13,color:"rgba(255,215,0,0.75)",letterSpacing:5,marginBottom:18}}>TALAT EDITION</div>
              <div style={{marginBottom:18,animation:"pulse 3.5s infinite"}}>
                <svg width={80} height={110} overflow="visible">
                  <Talat x={4} y={4} hit={false} frame={bgT/16}/>
                </svg>
              </div>
              <div style={{fontSize:14,color:"rgba(200,205,255,0.88)",marginBottom:6,textAlign:"center",maxWidth:310,fontFamily:"'Tajawal',sans-serif",lineHeight:1.65}}>
                Help <b style={{color:"#FFD700"}}>Talat</b> survive Ramadan at<br/>
                <b style={{color:"#FFD700"}}>Fergusson College, Pune! 🎓</b>
              </div>
              <div style={{fontSize:13,color:"rgba(170,175,220,0.65)",marginBottom:24,textAlign:"center",maxWidth:290,fontFamily:"'Tajawal',sans-serif"}}>
                Dodge falling food & water — it's all haram during roza! 🚫
              </div>
              <div style={{color:"rgba(200,200,255,0.4)",fontSize:11,marginBottom:22,fontFamily:"'Tajawal',sans-serif"}}>
                ← → keys &nbsp;•&nbsp; swipe &nbsp;•&nbsp; on-screen buttons
              </div>
              <button className="btn-gold" onClick={startGame}>🤲 Bismillah, Start!</button>
            </div>
          )}

          {/* ── DEAD SCREEN ── */}
          {isDead && (
            <div style={{
              position:"absolute", inset:0,
              background:"linear-gradient(180deg,rgba(55,0,0,0.94) 0%,rgba(8,4,18,0.96) 100%)",
              display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
              zIndex:20, animation:"floatIn 0.5s ease",
            }}>
              <div style={{fontSize:58,marginBottom:6}}>😭</div>
              <div style={{fontSize:28,color:"#FF4444",marginBottom:6,textShadow:"0 0 22px rgba(255,60,60,0.65)"}}>Talat broke the fast!</div>
              <div style={{color:"rgba(200,200,220,0.65)",fontSize:13,marginBottom:20,fontFamily:"'Tajawal',sans-serif",textAlign:"center",maxWidth:270}}>
                The biryani smell near FC canteen was too much... 😔
              </div>
              <div style={{display:"flex",gap:0,marginBottom:22,background:"rgba(255,255,255,0.05)",border:"1.5px solid rgba(255,215,0,0.15)",borderRadius:18,overflow:"hidden"}}>
                {[["SCORE",score,"#FFD700"],["BEST",bestScore,"#c9930a"],["LVL",level,"#c9930a"]].map(([label,val,col],i)=>(
                  <div key={i} style={{padding:"16px 26px",textAlign:"center",borderRight: i<2?"1.5px solid rgba(255,255,255,0.08)":"none"}}>
                    <div style={{color:"#555",fontSize:11,fontFamily:"'Tajawal',sans-serif",letterSpacing:1}}>{label}</div>
                    <div style={{color:col,fontSize:36,lineHeight:1.1}}>{val}</div>
                  </div>
                ))}
              </div>
              {score > 0 && score >= bestScore && (
                <div style={{color:"#FFD700",fontSize:15,marginBottom:18,letterSpacing:2,animation:"glitter 1.5s infinite"}}>🏆 NEW HIGH SCORE! 🏆</div>
              )}
              <div style={{display:"flex",gap:14,flexWrap:"wrap",justifyContent:"center"}}>
                <button className="btn-gold"    onClick={startGame}>🔄 Try Again</button>
                <button className="btn-outline" onClick={goMenu}>🏠 Menu</button>
              </div>
            </div>
          )}
        </div>

        {/* ═══ CONTROLS ROW ═══ */}
        <div style={{display:"flex",alignItems:"center",gap:12,marginTop:14}}>
          <button
            className={`ctrl-btn${leftHeld?" held":""}`}
            onPointerDown={()=>{ leftRef.current=true;  setLeftHeld(true);  }}
            onPointerUp={()=>{   leftRef.current=false; setLeftHeld(false); }}
            onPointerLeave={()=>{ leftRef.current=false; setLeftHeld(false); }}
          >◀</button>

          <div style={{display:"flex",flexDirection:"column",gap:8,alignItems:"center",minWidth:68}}>
            {(isPlaying||isPaused) && <>
              <button className={`ctrl-btn${isPaused?" held":""}`}
                style={{width:62,height:62,fontSize:22,borderRadius:16}}
                onClick={isPaused?doResume:doPause}>
                {isPaused?"▶":"⏸"}
              </button>
              <button className="ctrl-btn"
                style={{width:62,height:62,fontSize:20,borderRadius:16,borderColor:"rgba(255,80,80,0.38)"}}
                onClick={startGame}>🔄</button>
            </>}
            {isIdle && <button className="btn-gold" style={{padding:"10px 18px",fontSize:14}} onClick={startGame}>🤲 Start</button>}
            {isDead && <button className="btn-gold" style={{padding:"10px 18px",fontSize:14}} onClick={startGame}>🔄 Retry</button>}
          </div>

          <button
            className={`ctrl-btn${rightHeld?" held":""}`}
            onPointerDown={()=>{ rightRef.current=true;  setRightHeld(true);  }}
            onPointerUp={()=>{   rightRef.current=false; setRightHeld(false); }}
            onPointerLeave={()=>{ rightRef.current=false; setRightHeld(false); }}
          >▶</button>
        </div>

        <div style={{color:"rgba(255,215,0,0.2)",fontSize:11,marginTop:10,fontFamily:"'Tajawal',sans-serif",letterSpacing:1}}>
          Made with ❤️ for Talat @ Fergusson College, Pune
        </div>
      </div>
    </>
  );
}