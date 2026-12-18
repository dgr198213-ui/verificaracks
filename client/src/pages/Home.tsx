import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileText,
  Factory,
  History,
  LayoutDashboard,
  Menu,
  PackageSearch,
  PanelLeftClose,
  ShieldCheck,
  TableProperties,
  X,
} from "lucide-react";
import { calculateApr, type AprInputs, type AprResult } from "@/lib/apr-engine";

const nav = [
  ["panel", "Panel de control", LayoutDashboard],
  ["catalogo", "Catálogo técnico", Factory],
  ["configurador", "Configurador / cálculo", ClipboardCheck],
  ["trazabilidad", "Trazabilidad", History],
] as const;

type View = (typeof nav)[number][0];

const manufacturers = [
  { name: "POLYPAL", family: "Convencional para palets", status: "En revisión", tone: "pending" },
  { name: "Estanterías Record", family: "Convencional para palets", status: "Pendiente", tone: "pending" },
  { name: "GSA · demostración", family: "Referencia de interfaz", status: "Demostración", tone: "demo" },
];

const families = [
  "Estanterías convencionales para palets",
  "Sistemas compactos (Drive-in / Drive-through)",
  "Sistemas dinámicos para palets",
  "Sistemas Push-back",
  "Sistemas Pallet Shuttle",
  "Estanterías cantilever",
  "Sistemas de picking",
];

const baseInput: AprInputs = {
  configurationName: "APR · vano de revisión",
  runBy: "Equipo técnico GSA",
  familyCode: "APR",
  manufacturerId: null,
  systemId: null,
  beamComponentId: null,
  beamSourceId: null,
  heightMm: 6000,
  levels: 3,
  verticalPitchMm: 1800,
  spanMm: 2700,
  frameDepthMm: 1100,
  bays: 1,
  palletsPerLevel: 2,
  palletMassKg: 800,
  distribution: "uniforme",
  centerOfGravityMm: null,
  beamProfile: "M520 · pendiente de evidencia",
  beamSource: "",
  beamDataVerified: false,
  beamThicknessMm: null,
  iyCm4: null,
  welCm3: null,
  avCm2: null,
  fyMpa: null,
  eMpa: 210000,
  gammaM0: null,
  deflectionDivisor: 200,
  uprightProfile: "MX 89 · referencia documental",
  bracing: "Pendiente",
  connector: "Bulón / clavija · pendiente",
  connectionResistanceKn: null,
  connectionSourceId: null,
  connectionSource: "",
  connectionDataVerified: false,
  basePlate: "Pendiente",
  anchors: "Pendiente",
  slab: "Pendiente",
  actions: "Carga vertical uniforme equivalente",
};

function Status({ children, tone = "neutral" }: { children: string; tone?: "verified" | "pending" | "calculated" | "demo" | "neutral" }) {
  return <span className={`status status-${tone}`}>{children}</span>;
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <div className="metric-card"><span className="eyebrow">{label}</span><strong>{value}</strong><span>{detail}</span></div>;
}

function Field({ label, value, type = "text", onChange, placeholder }: { label: string; value: string | number | null; type?: string; onChange: (v: string) => void; placeholder?: string }) {
  return <label className="field"><span>{label}</span><input type={type} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} /></label>;
}

function AppShell({ view, setView, children }: { view: View; setView: (view: View) => void; children: React.ReactNode }) {
  const [mobile, setMobile] = useState(false);
  return <div className="app-shell">
    <aside className={`sidebar ${mobile ? "sidebar-open" : ""}`}>
      <div className="brand"><span className="brand-mark"><ShieldCheck size={20} /></span><span><b>VerificaRacks</b><small>CAPACIDAD CON EVIDENCIA</small></span><button className="icon-button mobile-only" onClick={() => setMobile(false)}><X size={18} /></button></div>
      <div className="nav-label">ESPACIO DE TRABAJO</div>
      <nav>{nav.map(([id, label, Icon]) => <button key={id} className={view === id ? "nav-item active" : "nav-item"} onClick={() => { setView(id); setMobile(false); }}><Icon size={17} />{label}</button>)}</nav>
      <div className="sidebar-foot"><div className="persist"><Database size={15} /><span><b>Persistencia preparada</b><small>Catálogo y cálculos listos para base de datos gestionada.</small></span></div><p>Herramienta de apoyo técnico. No sustituye proyecto ni revisión de un técnico competente.</p></div>
    </aside>
    {mobile && <button className="scrim" onClick={() => setMobile(false)} aria-label="Cerrar navegación" />}
    <section className="main-area"><header className="topbar"><button className="icon-button mobile-only" onClick={() => setMobile(true)}><Menu size={20} /></button><div><b>{nav.find(([id]) => id === view)?.[1]}</b><small>VERIFICARACKS / CATÁLOGO TÉCNICO</small></div><span className="connected"><span /> Entorno conectado</span></header><main>{children}</main></section>
  </div>;
}

function Dashboard({ setView }: { setView: (view: View) => void }) {
  return <><div className="page-header"><div><span className="eyebrow">CAPACIDAD CON EVIDENCIA</span><h1>Panel de control técnico</h1><p>Consulta capacidades declaradas, conserva su procedencia y ejecuta comprobaciones preliminares sin mezclar ambos planos.</p></div><button className="button-primary" onClick={() => setView("configurador")}><ClipboardCheck size={16} /> Nuevo cálculo APR</button></div>
    <div className="metrics"><Metric label="Fabricantes" value="2" detail="1 registro demostrativo visible" /><Metric label="Familias" value="11" detail="7 preparadas para catálogo" /><Metric label="Cargas vigentes" value="0" detail="Sin dato verificado todavía" /><Metric label="Cálculos guardados" value="0" detail="Listos para persistencia" /></div>
    <div className="notice notice-warning"><AlertTriangle size={18} /><div><b>La precisión empieza por la fuente</b><p>Los datos del PDF aportado se tratan como referencia de trabajo. Ninguna capacidad se considera validada hasta asociar fabricante, revisión, página y condiciones de aplicación.</p></div></div>
    <div className="dashboard-grid"><section className="panel"><div className="panel-head"><div><h2>Flujo de trabajo</h2><p>De la fuente primaria a una comprobación reproducible.</p></div></div><div className="workflow"><button onClick={() => setView("catalogo")}><PackageSearch /><span><b>Revisar catálogo</b><small>Fabricantes, familias y componentes</small></span><ArrowRight /></button><button onClick={() => setView("configurador")}><ClipboardCheck /><span><b>Configurar una instalación</b><small>APR preliminar para largueros</small></span><ArrowRight /></button><button onClick={() => setView("trazabilidad")}><FileText /><span><b>Consultar trazabilidad</b><small>Estados, fuentes y limitaciones</small></span><ArrowRight /></button></div></section><section className="panel scope"><div className="panel-head"><div><h2>Estados del dato</h2><p>Cada plano conserva su significado.</p></div></div><div className="legend"><div><Status tone="verified">VERIFICADO</Status><span>Comprobado con documentación y revisión.</span></div><div><Status tone="calculated">CALCULADO</Status><span>Resultado reproducible del motor indicado.</span></div><div><Status tone="pending">PENDIENTE</Status><span>Falta fuente o información crítica.</span></div></div></section></div>
  </>;
}

function Catalog() {
  const [query, setQuery] = useState("");
  const filtered = manufacturers.filter((item) => `${item.name} ${item.family}`.toLowerCase().includes(query.toLowerCase()));
  return <><div className="page-header"><div><span className="eyebrow">BASE DE CONOCIMIENTO</span><h1>Catálogo técnico</h1><p>La aplicación separa fabricantes, familias y documentos antes de permitir un cálculo.</p></div><div className="catalog-count"><Factory size={18} /><b>2</b><span>fabricantes en revisión</span></div></div><div className="catalog-toolbar"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar fabricante, familia o referencia…" /> <button className="button-secondary"><BookOpen size={15} /> Biblioteca documental</button></div><div className="catalog-layout"><section className="panel"><div className="panel-head"><div><h2>Fabricantes y proveedores</h2><p>Los estados de verificación son explícitos.</p></div></div><div className="table-wrap"><table><thead><tr><th>Fabricante</th><th>Familia principal</th><th>Estado</th><th>Alcance</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.name}><td><b>{item.name}</b><small>Registro técnico interno</small></td><td>{item.family}</td><td><Status tone={item.tone === "demo" ? "demo" : "pending"}>{item.status}</Status></td><td>{item.tone === "demo" ? "No usar para diseño" : "Sin tabla de carga asociada"}</td></tr>)}</tbody></table></div></section><aside className="panel family-panel"><div className="panel-head"><div><h2>Familias contempladas</h2><p>Sin motor específico, modo documental.</p></div></div>{families.map((family, index) => <div className="family-row" key={family}><span>{String(index + 1).padStart(2, "0")}</span><b>{family}</b><Status tone={index === 0 ? "calculated" : "neutral"}>{index === 0 ? "APR" : "DOCUMENTAL"}</Status></div>)}</aside></div></>;
}

function Configurator() {
  const [input, setInput] = useState<AprInputs>(baseInput);
  const [result, setResult] = useState<AprResult | null>(null);
  const update = (key: keyof AprInputs, value: string) => setInput((current) => ({ ...current, [key]: ["heightMm", "spanMm", "palletsPerLevel", "palletMassKg", "iyCm4", "welCm3", "avCm2", "fyMpa", "gammaM0"].includes(key) ? (value === "" ? null : Number(value)) : value } as AprInputs));
  const summary = result?.summary;
  return <><div className="page-header"><div><span className="eyebrow">MOTOR APR PRELIMINAR · v0.2.0</span><h1>Configurador de instalación</h1><p>Introduce solo lo necesario. Si faltan propiedades o evidencia, el motor devuelve <b>NO EVALUABLE</b>.</p></div><Status tone="calculated">MÉTODO PRELIMINAR</Status></div><div className="config-grid"><section className="panel form-panel"><div className="step-title"><span>01</span><div><h2>Configuración y cargas</h2><p>Valores de geometría y carga de trabajo.</p></div></div><div className="form-grid"><Field label="Nombre de configuración" value={input.configurationName} onChange={(v) => update("configurationName", v)} /><Field label="Luz del larguero · mm" type="number" value={input.spanMm} onChange={(v) => update("spanMm", v)} /><Field label="Palés por nivel" type="number" value={input.palletsPerLevel} onChange={(v) => update("palletsPerLevel", v)} /><Field label="Masa bruta por palé · kg" type="number" value={input.palletMassKg} onChange={(v) => update("palletMassKg", v)} /><Field label="Niveles de carga" type="number" value={input.levels} onChange={(v) => update("levels", v)} /><Field label="Altura de instalación · mm" type="number" value={input.heightMm} onChange={(v) => update("heightMm", v)} /></div><div className="step-title second"><span>02</span><div><h2>Propiedades del larguero</h2><p>Sin evidencia, las comprobaciones resistentes no se emiten.</p></div></div><div className="form-grid"><Field label="Perfil / referencia" value={input.beamProfile} onChange={(v) => update("beamProfile", v)} /><Field label="Wel · cm³" type="number" value={input.welCm3} placeholder="Pendiente" onChange={(v) => update("welCm3", v)} /><Field label="Av · cm²" type="number" value={input.avCm2} placeholder="Pendiente" onChange={(v) => update("avCm2", v)} /><Field label="fy · MPa" type="number" value={input.fyMpa} placeholder="Pendiente" onChange={(v) => update("fyMpa", v)} /><Field label="Iy · cm⁴" type="number" value={input.iyCm4} placeholder="Pendiente" onChange={(v) => update("iyCm4", v)} /><Field label="γM0" type="number" value={input.gammaM0} placeholder="Pendiente" onChange={(v) => update("gammaM0", v)} /></div><div className="source-note"><AlertTriangle size={16} /><span>Fuente del larguero: <b>{input.beamSource || "pendiente de asociar documento, revisión y página"}</b></span></div><button className="button-primary calculate" onClick={() => setResult(calculateApr(input))}><ClipboardCheck size={16} /> Ejecutar comprobaciones</button></section><section className="panel result-panel"><div className="panel-head"><div><h2>Resultado técnico</h2><p>Se conserva el método y sus limitaciones.</p></div>{result ? <Status tone="calculated">CALCULADO</Status> : <Status>ESPERANDO DATOS</Status>}</div>{!result ? <div className="empty-result"><TableProperties size={30} /><b>Aún no hay una ejecución</b><span>Completa la configuración y ejecuta el motor para ver demandas, resistencias y datos faltantes.</span></div> : <><div className="result-banner"><div><span className="eyebrow">ESTADO GLOBAL</span><strong>{result.overallStatus}</strong></div><AlertTriangle size={22} /></div><div className="summary-grid"><Metric label="Carga por nivel" value={summary?.levelLoadKn == null ? "—" : `${summary.levelLoadKn.toFixed(2)} kN`} detail="n palés · m palé · g" /><Metric label="Momento máximo" value={summary?.maxMomentKnm == null ? "—" : `${summary.maxMomentKnm.toFixed(2)} kN·m`} detail="viga biapoyada equivalente" /><Metric label="Cortante máximo" value={summary?.maxShearKn == null ? "—" : `${summary.maxShearKn.toFixed(2)} kN`} detail="reacción en apoyo" /></div><div className="checks">{result.checks.map((check) => <div className="check-row" key={check.code}><div><b>{check.name}</b><small>{check.justification}</small></div><Status tone={check.status === "no_evaluable" ? "pending" : check.status === "cumple_preliminar" ? "verified" : "demo"}>{check.status === "no_evaluable" ? "NO EVALUABLE" : check.status === "cumple_preliminar" ? "CUMPLE PRELIMINAR" : "NO CUMPLE"}</Status></div>)}</div><div className="warning-list"><b>Limitaciones del resultado</b>{result.warnings.slice(0, 3).map((warning) => <p key={warning}><AlertTriangle size={13} />{warning}</p>)}</div></>}</section></div></>;
}

function Traceability() {
  return <><div className="page-header"><div><span className="eyebrow">AUDITORÍA TÉCNICA</span><h1>Trazabilidad y método</h1><p>La aplicación no convierte un dato incompleto en una capacidad válida.</p></div></div><div className="trace-grid"><section className="panel"><div className="panel-head"><div><h2>Cadena de evidencia</h2><p>Campos mínimos antes de marcar un dato como verificado.</p></div></div>{[["01", "Fuente primaria", "Fabricante, ensayo o norma identificada"], ["02", "Contexto de aplicación", "Configuración, unidad y condiciones visibles"], ["03", "Revisión", "Edición, página y fecha de consulta"], ["04", "Comprobación", "Revisión técnica y estado VERIFICADO"]].map(([number, title, text]) => <div className="trace-row" key={number}><span>{number}</span><div><b>{title}</b><small>{text}</small></div><CheckCircle2 size={17} /></div>)}</section><section className="panel method-card"><ShieldCheck size={25} /><h2>APR_PRELIMINAR</h2><p>El motor reutilizado del proyecto base calcula elementos aislados de larguero con hipótesis explícitas. No emite capacidad global del bastidor, montantes, anclajes ni losa.</p><div className="formula">MEd = w · L² / 8<br />VRd = Av · fy / (√3 · γM0 · 10)<br />δ = 5 · w · L⁴ / (384 · E · I)</div><Status tone="pending">REVISIÓN COMPETENTE NECESARIA</Status></section></div></>;
}

export default function Home() {
  const [view, setView] = useState<View>("panel");
  const content = useMemo(() => view === "panel" ? <Dashboard setView={setView} /> : view === "catalogo" ? <Catalog /> : view === "configurador" ? <Configurator /> : <Traceability />, [view]);
  return <AppShell view={view} setView={setView}>{content}</AppShell>;
}
