import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, IndianRupee, Users } from "lucide-react";
import { Aurora } from "./energy";

/** Typical tasks, to fill the sliders in one tap. The visitor can change every number. */
const PRESETS = [
  { label: "Phone enquiries", tasks: 120, minutes: 5 },
  { label: "Invoice entry", tasks: 60, minutes: 8 },
  { label: "Support tickets", tasks: 200, minutes: 6 },
  { label: "Lead follow-ups", tasks: 80, minutes: 4 },
];

const WORK_DAYS = 22;
const HOURS_PER_PERSON = 176; // 22 days x 8 hours

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-4">
        <span className="text-[15px] font-medium text-ink">{label}</span>
        <span className="font-display font-semibold text-lg text-ink tabular-nums">{format(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="calc-range mt-3 w-full"
        style={{ background: `linear-gradient(90deg, #f97316 ${pct}%, #e2e8f0 ${pct}%)` }}
      />
    </label>
  );
}

/** "How much could an agent save you?" Estimates hours and rupees from the visitor's own numbers. */
export function SavingsCalculator() {
  const [tasks, setTasks] = useState(120);
  const [minutes, setMinutes] = useState(5);
  const [rate, setRate] = useState(300);
  const [share, setShare] = useState(60);
  const [preset, setPreset] = useState(0);

  const r = useMemo(() => {
    const hours = (tasks * minutes * WORK_DAYS * (share / 100)) / 60;
    return { hours, month: hours * rate, year: hours * rate * 12, people: hours / HOURS_PER_PERSON };
  }, [tasks, minutes, rate, share]);

  const pick = (i: number) => {
    setPreset(i);
    setTasks(PRESETS[i].tasks);
    setMinutes(PRESETS[i].minutes);
  };

  return (
    <div className="grid overflow-hidden rounded-[32px] border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_24px_60px_-30px_rgba(15,23,42,0.25)] lg:grid-cols-[1.1fr_1fr]">
      <div className="p-7 md:p-10">
        <p className="text-[14px] font-medium text-slate-500">Start from a task</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS.map((p, i) => (
            <button
              key={p.label}
              type="button"
              onClick={() => pick(i)}
              aria-pressed={preset === i}
              className={`rounded-full border px-4 py-2 text-[14px] font-medium transition ${
                preset === i ? "border-ink bg-ink text-white" : "border-line bg-white text-slate-700 hover:border-slate-400"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-8 space-y-7">
          <Slider label="Tasks per day" value={tasks} min={10} max={1000} step={10} format={(v) => String(v)} onChange={(v) => { setTasks(v); setPreset(-1); }} />
          <Slider label="Minutes per task" value={minutes} min={1} max={30} format={(v) => `${v} min`} onChange={(v) => { setMinutes(v); setPreset(-1); }} />
          <Slider label="Cost of an hour of staff time" value={rate} min={100} max={2000} step={50} format={inr} onChange={setRate} />
          <Slider label="Share the agent handles end to end" value={share} min={20} max={90} step={5} format={(v) => `${v}%`} onChange={setShare} />
        </div>
      </div>

      <div className="relative overflow-hidden bg-[#060816] p-7 md:p-10 text-white">
        <Aurora dark />
        <div aria-hidden="true" className="absolute inset-0 hero-grid opacity-40" />
        <div className="relative flex h-full flex-col">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-orange-400">Every month, you get back</p>
          <p className="mt-4 font-display font-semibold text-[56px] md:text-[72px] leading-none tracking-[-0.04em] tabular-nums">
            {Math.round(r.hours).toLocaleString("en-IN")}
            <span className="ml-2 text-2xl md:text-3xl font-medium text-slate-400">hours</span>
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
              <dt className="flex items-center gap-2 text-[13px] text-slate-400">
                <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" /> Saved a month
              </dt>
              <dd className="mt-1 font-display font-semibold text-2xl tabular-nums">{inr(r.month)}</dd>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
              <dt className="flex items-center gap-2 text-[13px] text-slate-400">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Saved a year
              </dt>
              <dd className="mt-1 font-display font-semibold text-2xl tabular-nums">{inr(r.year)}</dd>
            </div>
            <div className="col-span-2 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
              <dt className="flex items-center gap-2 text-[13px] text-slate-400">
                <Users className="h-3.5 w-3.5" aria-hidden="true" /> Time freed up
              </dt>
              <dd className="mt-1 font-display font-semibold text-xl">
                About {r.people < 0.1 ? "a few hours a week" : `${r.people.toFixed(1)} full-time ${r.people >= 1.05 ? "people" : "person"}`}
              </dd>
            </div>
          </dl>

          <p className="mt-6 text-[13px] leading-relaxed text-slate-400">
            An estimate from your numbers, over {WORK_DAYS} working days. We work out the real figure with you on a free call.
          </p>
          <Link
            to="/consultation"
            className="group mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-orange-500 px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_10px_30px_rgba(249,115,22,0.35)] transition hover:bg-orange-600"
          >
            Get a real estimate <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
