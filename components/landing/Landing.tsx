"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowRight,
  Check,
  Plus,
  Minus,
} from "lucide-react";
import { pages, type Page, type Lang } from "./pages";
import { recorder, type Signal } from "./signal";
import Review from "./Review";
import "./landing.css";

type Props = { en: boolean; signal: Signal };
const calendar = "https://cal.com/irina-velez-uwatgh/15min";
function Decision({ en, signal }: Props) {
  const [delta, setDelta] = useState(0);
  const amount = (n: number) => n.toLocaleString(en ? "en-US" : "es-CO");
  const lead = en ? "Management" : "Dirección";
  const buyer = en ? "Purchasing" : "Compras";
  function shift(n: number) {
    setDelta(n);
    signal("decision");
  }
  return (
    <div className="folio">
      <div className="sheet">
        <div className="meta between">
          <span>{en ? "Purchasing policy" : "Política de compras"}</span>
          <span>§ 04</span>
        </div>
        <p className="label">
          <i />
          {en ? "Before" : "Antes"}
        </p>
        <p className="clause old">
          {en
            ? "Management signs for purchases over "
            : "Dirección firma las compras superiores a "}
          COP&nbsp;{amount(5000000)}.
        </p>
        <p className="label">
          <i />
          {en ? "Now" : "Ahora"}
        </p>
        <p className="clause">
          {en ? (
            <>
              Management signs for purchases <mark>equal to or</mark> over{" "}
            </>
          ) : (
            <>
              Dirección firma las compras <mark>iguales o</mark> superiores
              a{" "}
            </>
          )}
          COP&nbsp;{amount(5000000)}.
        </p>
        <div className="receipt">
          <div className="between">
            <p className="meta">{en ? "Try an amount" : "Prueba un monto"}</p>
            <span className="meta">COP</span>
          </div>
          <div className="between amount">
            <button
              aria-label={en ? "One peso less" : "Restar un peso"}
              disabled={delta === -1}
              onClick={() => shift(delta - 1)}
            >
              <Minus size={17} />
            </button>
            <strong aria-live="polite">{amount(5000000 + delta)}</strong>
            <button
              aria-label={en ? "One peso more" : "Sumar un peso"}
              disabled={delta === 1}
              onClick={() => shift(delta + 1)}
            >
              <Plus size={17} />
            </button>
          </div>
          <div className="verdict" aria-live="polite">
            <span>
              {en ? "Before" : "Antes"} · {delta > 0 ? lead : buyer}
            </span>
            <ArrowRight size={16} />
            <b>
              {en ? "Now" : "Ahora"} · {delta >= 0 ? lead : buyer}
            </b>
          </div>
        </div>
      </div>
      <p className="caption">
        {en
          ? "Illustration · Purchasing signs below the threshold."
          : "Caso ficticio · Por debajo del límite firma Compras."}
      </p>
    </div>
  );
}
function Estimate({ en, signal }: Props) {
  const [count, setCount] = useState("80"),
    [minutes, setMinutes] = useState("45");
  const valid = [count, minutes].every(
    (s) => /^\d+$/.test(s) && +s >= 1 && +s <= 100000,
  );
  const result = ((+count * +minutes) / 60).toLocaleString(
    en ? "en-US" : "es-CO",
    { maximumFractionDigits: 2 },
  );
  return (
    <div className="estimate">
      <p className="meta">
        {en ? "Your starting point" : "Tu punto de partida"}
      </p>
      {[count, minutes].map((n, i) => (
        <label key={i}>
          {i
            ? en
              ? "Minutes per review"
              : "Minutos por revisión"
            : en
              ? "Reviews a month"
              : "Revisiones al mes"}
          <input
            type="number"
            step={1}
            min={1}
            max={100000}
            value={n}
            onBlur={() => signal("estimate")}
            onChange={(e) => (i ? setMinutes : setCount)(e.target.value)}
          />
        </label>
      ))}
      <output aria-live="polite">
        {valid ? (
          <>
            <b>{result}</b> {en ? "hours a month" : "horas al mes"}
          </>
        ) : en ? (
          "Enter whole numbers between 1 and 100,000."
        ) : (
          "Ingresa números enteros de 1 a 100.000."
        )}
      </output>
      <p>
        {en
          ? "Example inputs. This is time spent today. Measure it again in the pilot to find the actual difference."
          : "Cifras de ejemplo. Es el tiempo que dedicas hoy. Vuelve a medirlo en el piloto para saber cuánto cambió."}
      </p>
    </div>
  );
}
export default function Landing({ page, lang }: { page: Page; lang: Lang }) {
  const en = lang === "en",
    lab = page === "changes",
    pilot = page === "pilot";
  const signal = useMemo(() => recorder(page, lang), [page, lang]);
  useEffect(() => {
    signal("view");
    document.documentElement.lang = lang;
  }, [lang, signal]);
  const call =
    calendar + "?utm_source=deltanova&utm_medium=website&utm_campaign=" + page;
  const list =
    "https://frontierinsiders.com/lista?lang=" +
    lang +
    "&utm_source=deltanova&utm_medium=referral&utm_campaign=fi_practical&utm_content=" +
    page;
  const email = "irina@deltanova.io";
  const message = en
    ? "Hi Irina, the review that takes the most time on my team is "
    : "Hola Irina, la revisión que más tiempo le toma a mi equipo es ";
  const mail =
    "mailto:" +
    email +
    "?subject=" +
    encodeURIComponent(en ? "Pilot for my team" : "Piloto para mi equipo") +
    "&body=" +
    encodeURIComponent(message);
  return (
    <main lang={lang} className={"dn " + page}>
      <header className="wrap between nav">
        <a
          className="brand"
          href={lab ? list : pages.home[lang][0]}
          onClick={() => {
            if (lab) signal("frontier");
          }}
        >
          {lab ? (
            <span className="insiders">
              Frontier <em>Insiders</em>
            </span>
          ) : (
            <>
              <svg viewBox="0 0 40 36" width="34" height="31" aria-hidden>
                <path
                  fill="currentColor"
                  d="M1 34 18 2l10 19-10 5-1-11-5 14Z"
                />
                <path fill="#d95320" d="M22 7 39 28 19 30 30 22Z" />
              </svg>
              deltanova
            </>
          )}
        </a>
        <nav>
          <a
            className="desk"
            href={pilot ? pages.changes[lang][0] : pages.pilot[lang][0]}
          >
            {pilot
              ? en
                ? "Compare documents"
                : "Comparar documentos"
              : en
                ? "The pilot"
                : "El piloto"}
          </a>
          <a
            href={pages[page][en ? "es" : "en"][0]}
            hrefLang={en ? "es" : "en"}
            className="switch"
          >
            {en ? "ES" : "EN"}
          </a>
          <a
            className="toplink"
            href={call}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => signal("calendar")}
          >
            {en ? "Talk to Irina" : "Hablar con Irina"}{" "}
            <ArrowUpRight size={17} />
          </a>
        </nav>
      </header>
      {lab ? (
        <section className="wrap intro">
          <p className="kicker">
            {en
              ? "Field guide 01  /  Document review"
              : "Guía práctica 01  /  Revisión documental"}
          </p>
          <h1>
            {en ? "What changed" : "¿Qué cambió"}{" "}
            <em>{en ? "in the new version?" : "en la nueva versión?"}</em>
          </h1>
          <p className="lede">
            {en
              ? "The amount stayed the same. Three extra words changed who signs. Check the example or compare two texts of your own."
              : "El monto sigue igual. Dos palabras cambian quién firma la compra. Revisa el ejemplo o compara tus propios textos."}
          </p>
        </section>
      ) : (
        <section className="wrap hero">
          <div className="pitch">
            <p className="kicker">
              {pilot
                ? en
                  ? "Paid pilot  /  Operations"
                  : "Piloto pago  /  Operaciones"
                : en
                  ? "AI for operations teams"
                  : "IA para equipos de operaciones"}
            </p>
            <h1>
              {pilot ? (
                en ? (
                  <>
                    Which review <em>takes hours?</em>
                  </>
                ) : (
                  <>
                    ¿Qué revisión <em>te toma horas?</em>
                  </>
                )
              ) : en ? (
                <>
                  Three words change <em>who signs.</em>
                </>
              ) : (
                <>
                  Dos palabras cambian <em>quién firma.</em>
                </>
              )}
            </h1>
            <p className="lede">
              {pilot
                ? en
                  ? "Pick one recurring decision. We build a prototype with your team and measure review time, corrections and the exceptions that still need a person."
                  : "Elige una decisión que se repite. Construimos un prototipo con tu equipo y medimos tiempo de revisión, correcciones y excepciones que requieren criterio humano."
                : en
                  ? "Who signs a COP 5,000,000 purchase order? Add or subtract a peso. At Deltanova, we build AI prototypes to help your team catch exceptions like this one."
                  : "¿Quién aprueba una compra de cinco millones exactos? Suma o resta un peso. En Deltanova creamos prototipos con IA para que tu equipo detecte excepciones como esta."}
            </p>
            <div className="actions">
              {pilot ? (
                <a
                  className="primary"
                  href={call}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => signal("calendar")}
                >
                  {en ? "Discuss my case" : "Hablar de mi caso"}{" "}
                  <ArrowUpRight />
                </a>
              ) : (
                <a className="primary" href="#comparar">
                  {en ? "Compare my documents" : "Comparar mis documentos"}{" "}
                  <ArrowDown />
                </a>
              )}
              <a
                className="textlink"
                href={pilot ? pages.changes[lang][0] : "#piloto"}
              >
                {pilot
                  ? en
                    ? "Try the example"
                    : "Probar el ejemplo"
                  : en
                    ? "How we work"
                    : "Cómo trabajamos"}{" "}
                <ArrowRight size={16} />
              </a>
            </div>
          </div>
          {pilot ? (
            <Estimate en={en} signal={signal} />
          ) : (
            <Decision en={en} signal={signal} />
          )}
        </section>
      )}
      {!pilot && <Review en={en} lab={lab} signal={signal} />}
      <section id="piloto" className="sell">
        <div className="wrap offer">
          <div>
            <p className="kicker">
              {lab ? "Frontier Insiders · Deltanova" : "Deltanova"}
            </p>
            <h2>
              {en ? (
                <>
                  Bring us one <em>real decision.</em>
                </>
              ) : (
                <>
                  Trae una decisión <em>de tu operación.</em>
                </>
              )}
            </h2>
            <p className="lede">
              {en
                ? "In 15 minutes with Irina Vélez, identify the review that takes hours and decide if a paid pilot makes sense. Describe the process without sharing confidential files."
                : "En 15 minutos con Irina Vélez, identifica la revisión que toma horas y decide si vale la pena hacer un piloto pago. Basta con describir el proceso, sin compartir archivos confidenciales."}
            </p>
            <div className="actions">
              <a
                className="primary"
                href={call}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => signal("calendar")}
              >
                {en ? "Book 15 minutes" : "Agendar 15 minutos"} <ArrowUpRight />
              </a>
              <a
                className="textlink"
                href={mail}
                onClick={() => signal("email")}
              >
                {email}
              </a>
            </div>
          </div>
          <div className="scope">
            <h3>{en ? "What the pilot includes" : "Qué incluye el piloto"}</h3>
            {(en
              ? [
                  [
                    "A baseline",
                    "Choose a set of closed cases. Count minutes, corrections and missed exceptions.",
                  ],
                  [
                    "A working prototype",
                    "AI prepares a decision with evidence. Your reviewer can correct it, approve it or stop it.",
                  ],
                  [
                    "A comparison",
                    "Test on fresh cases and compare results with today’s process before deciding whether to roll it out.",
                  ],
                ]
              : [
                  [
                    "Un punto de partida",
                    "Elegimos casos cerrados y contamos minutos, correcciones y excepciones que pasaron inadvertidas.",
                  ],
                  [
                    "Un prototipo que puedes probar",
                    "La IA prepara una decisión con sus fuentes. Tu equipo puede corregirla, aprobarla o detenerla.",
                  ],
                  [
                    "Una prueba con casos nuevos",
                    "Comparamos los resultados con el proceso actual antes de decidir si lo llevamos a producción.",
                  ],
                ]
            ).map(([title, body]) => (
              <div key={title}>
                <Check size={18} />
                <p>
                  <b>{title}</b>
                  {body}
                </p>
              </div>
            ))}
            <p className="terms">
              {en
                ? "Deltanova defines scope and price with you before work starts."
                : "Deltanova acuerda contigo el alcance y el precio antes de empezar."}
            </p>
          </div>
        </div>
      </section>
      <footer className="wrap between">
        <a href={pages.home[lang][0]}>Deltanova S.A.S.</a>
        <a href={list} onClick={() => signal("frontier")}>
          Frontier Insiders <ArrowUpRight size={14} />
        </a>
        <Link href="/privacy">{en ? "Privacy" : "Privacidad"}</Link>
      </footer>
    </main>
  );
}
