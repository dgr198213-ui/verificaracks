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
  Pencil,
  Plus,
  ShieldCheck,
  TableProperties,
  Trash2,
  X,
} from "lucide-react";
import { calculateApr, type AprInputs, type AprResult } from "@/lib/apr-engine";
import { calculateRackDesign, getRackClearances, getRackTolerances, type RackDesignInput, type RackDesignResult } from "@/lib/rack-engine";
import { trpc } from "@/lib/trpc";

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
      <div className="sidebar-foot"><div className="persist"><Database size={15} /><span><b>Persistencia activa</b><small>Catálogo y cálculos preparados para la base configurada.</small></span></div><p>Herramienta de apoyo técnico. No sustituye proyecto ni revisión de un técnico competente.</p></div>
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
  const [showManufacturerForm, setShowManufacturerForm] = useState(false);
  const [showComponentForm, setShowComponentForm] = useState(false);
  const [editingManufacturer, setEditingManufacturer] = useState<number | null>(null);
  const [editingComponent, setEditingComponent] = useState<number | null>(null);
  const [manufacturerName, setManufacturerName] = useState("");
  const [componentReference, setComponentReference] = useState("");
  const [componentManufacturerId, setComponentManufacturerId] = useState("");
  const catalog = trpc.catalog.list.useQuery();
  const utils = trpc.useUtils();
  const createManufacturer = trpc.catalog.createManufacturer.useMutation({ onSuccess: () => { void utils.catalog.list.invalidate(); setShowManufacturerForm(false); setManufacturerName(""); } });
  const updateManufacturer = trpc.catalog.updateManufacturer.useMutation({ onSuccess: () => { void utils.catalog.list.invalidate(); setEditingManufacturer(null); } });
  const deleteManufacturer = trpc.catalog.deleteManufacturer.useMutation({ onSuccess: () => void utils.catalog.list.invalidate() });
  const createComponent = trpc.catalog.createComponent.useMutation({ onSuccess: () => { void utils.catalog.list.invalidate(); setShowComponentForm(false); setComponentReference(""); } });
  const updateComponent = trpc.catalog.updateComponent.useMutation({ onSuccess: () => { void utils.catalog.list.invalidate(); setEditingComponent(null); } });
  const deleteComponent = trpc.catalog.deleteComponent.useMutation({ onSuccess: () => void utils.catalog.list.invalidate() });
  const data = catalog.data;
  const manufacturersRows = data?.manufacturers ?? [];
  const componentsRows = data?.components ?? [];
  const filteredManufacturers = manufacturersRows.filter((item) => `${item.brandName} ${item.country ?? ""}`.toLowerCase().includes(query.toLowerCase()));
  const filteredComponents = componentsRows.filter((item) => `${item.reference} ${item.componentType}`.toLowerCase().includes(query.toLowerCase()));
  const submitManufacturer = () => {
    if (!manufacturerName.trim()) return;
    if (editingManufacturer) updateManufacturer.mutate({ id: editingManufacturer, data: { brandName: manufacturerName, verificationStatus: "pendiente" } });
    else createManufacturer.mutate({ brandName: manufacturerName, verificationStatus: "pendiente", isDemo: 0 });
  };
  const submitComponent = () => {
    if (!componentReference.trim() || !componentManufacturerId) return;
    const payload = { manufacturerId: Number(componentManufacturerId), componentType: "larguero" as const, reference: componentReference, revision: "1.0", geometry: "{}", mechanicalProperties: "{}", verificationStatus: "pendiente" as const };
    if (editingComponent) updateComponent.mutate({ id: editingComponent, data: payload });
    else createComponent.mutate(payload);
  };
  return <><div className="page-header"><div><span className="eyebrow">BASE DE CONOCIMIENTO · DATOS PERSISTIDOS</span><h1>Catálogo técnico</h1><p>Fabricantes y componentes persistidos en la base configurada, con operaciones CRUD autenticadas y estados documentales.</p></div><div className="catalog-count"><Factory size={18} /><b>{manufacturersRows.length}</b><span>fabricantes en base de datos</span></div></div><div className="catalog-toolbar"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar fabricante, componente o referencia…" /><button className="button-primary" onClick={() => setShowManufacturerForm((value) => !value)}><Plus size={15} /> Nuevo fabricante</button><button className="button-secondary" onClick={() => setShowComponentForm((value) => !value)}><Plus size={15} /> Nuevo componente</button></div>{catalog.isLoading ? <div className="panel empty-result"><Database size={26} /><b>Cargando catálogo local…</b></div> : catalog.error ? <div className="notice notice-warning"><AlertTriangle size={18} /><div><b>No se ha podido leer la base de datos</b><p>{catalog.error.message}</p></div></div> : <div className="catalog-layout"><section className="panel"><div className="panel-head"><div><h2>Fabricantes y proveedores</h2><p>{manufacturersRows.length} registros reales · altas, edición y borrado protegidos.</p></div></div>{showManufacturerForm || editingManufacturer ? <div className="inline-form"><Field label="Nombre comercial" value={manufacturerName} onChange={setManufacturerName} placeholder="POLYPAL" /><button className="button-primary" onClick={submitManufacturer}>{editingManufacturer ? "Guardar cambios" : "Crear fabricante"}</button><button className="button-secondary" onClick={() => { setShowManufacturerForm(false); setEditingManufacturer(null); setManufacturerName(""); }}>Cancelar</button></div> : null}<div className="table-wrap"><table><thead><tr><th>Fabricante</th><th>País</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{filteredManufacturers.map((item) => <tr key={item.id}><td><b>{item.brandName}</b><small>{item.isDemo ? "Registro de demostración" : "Registro persistido"}</small></td><td>{item.country ?? "—"}</td><td><Status tone={item.verificationStatus === "verificado" ? "verified" : item.isDemo ? "demo" : "pending"}>{item.verificationStatus.toUpperCase()}</Status></td><td><div className="row-actions"><button className="icon-button" title="Editar" onClick={() => { setEditingManufacturer(item.id); setManufacturerName(item.brandName); }}><Pencil size={14} /></button><button className="icon-button danger" title="Eliminar" onClick={() => deleteManufacturer.mutate({ id: item.id })}><Trash2 size={14} /></button></div></td></tr>)}{filteredManufacturers.length === 0 ? <tr><td colSpan={4}>Todavía no hay fabricantes persistidos.</td></tr> : null}</tbody></table></div></section><aside className="panel family-panel"><div className="panel-head"><div><h2>Componentes estructurales</h2><p>{componentsRows.length} referencias persistidas.</p></div></div>{showComponentForm || editingComponent ? <div className="inline-form"><Field label="Referencia" value={componentReference} onChange={setComponentReference} placeholder="M520-2700" /><label className="field"><span>Fabricante</span><select value={componentManufacturerId} onChange={(e) => setComponentManufacturerId(e.target.value)}><option value="">Seleccionar…</option>{manufacturersRows.map((item) => <option key={item.id} value={item.id}>{item.brandName}</option>)}</select></label><button className="button-primary" onClick={submitComponent}>{editingComponent ? "Guardar" : "Crear componente"}</button><button className="button-secondary" onClick={() => { setShowComponentForm(false); setEditingComponent(null); setComponentReference(""); }}>Cancelar</button></div> : null}{filteredComponents.map((item) => <div className="family-row" key={item.id}><span>{item.id}</span><div><b>{item.reference}</b><small>{item.componentType} · rev. {item.revision}</small></div><div className="row-actions"><button className="icon-button" onClick={() => { setEditingComponent(item.id); setComponentReference(item.reference); setComponentManufacturerId(String(item.manufacturerId)); }}><Pencil size={13} /></button><button className="icon-button danger" onClick={() => deleteComponent.mutate({ id: item.id })}><Trash2 size={13} /></button></div></div>)}{filteredComponents.length === 0 ? <div className="empty-result"><TableProperties size={25} /><span>No hay componentes que coincidan.</span></div> : null}</aside></div>}</>;
}

function Configurator() {
  const [input, setInput] = useState<AprInputs>(baseInput);
  const [result, setResult] = useState<AprResult | null>(null);
  const update = (key: keyof AprInputs, value: string) => setInput((current) => ({ ...current, [key]: ["heightMm", "spanMm", "palletsPerLevel", "palletMassKg", "iyCm4", "welCm3", "avCm2", "fyMpa", "gammaM0"].includes(key) ? (value === "" ? null : Number(value)) : value } as AprInputs));
  const summary = result?.summary;
  return <><div className="page-header"><div><span className="eyebrow">MOTOR APR PRELIMINAR · v0.2.0</span><h1>Configurador de instalación</h1><p>Introduce solo lo necesario. Si faltan propiedades o evidencia, el motor devuelve <b>NO EVALUABLE</b>.</p></div><Status tone="calculated">MÉTODO PRELIMINAR</Status></div><div className="config-grid"><section className="panel form-panel"><div className="step-title"><span>01</span><div><h2>Configuración y cargas</h2><p>Valores de geometría y carga de trabajo.</p></div></div><div className="form-grid"><Field label="Nombre de configuración" value={input.configurationName} onChange={(v) => update("configurationName", v)} /><Field label="Luz del larguero · mm" type="number" value={input.spanMm} onChange={(v) => update("spanMm", v)} /><Field label="Palés por nivel" type="number" value={input.palletsPerLevel} onChange={(v) => update("palletsPerLevel", v)} /><Field label="Masa bruta por palé · kg" type="number" value={input.palletMassKg} onChange={(v) => update("palletMassKg", v)} /><Field label="Niveles de carga" type="number" value={input.levels} onChange={(v) => update("levels", v)} /><Field label="Altura de instalación · mm" type="number" value={input.heightMm} onChange={(v) => update("heightMm", v)} /></div><div className="step-title second"><span>02</span><div><h2>Propiedades del larguero</h2><p>Sin evidencia, las comprobaciones resistentes no se emiten.</p></div></div><div className="form-grid"><Field label="Perfil / referencia" value={input.beamProfile} onChange={(v) => update("beamProfile", v)} /><Field label="Wel · cm³" type="number" value={input.welCm3} placeholder="Pendiente" onChange={(v) => update("welCm3", v)} /><Field label="Av · cm²" type="number" value={input.avCm2} placeholder="Pendiente" onChange={(v) => update("avCm2", v)} /><Field label="fy · MPa" type="number" value={input.fyMpa} placeholder="Pendiente" onChange={(v) => update("fyMpa", v)} /><Field label="Iy · cm⁴" type="number" value={input.iyCm4} placeholder="Pendiente" onChange={(v) => update("iyCm4", v)} /><Field label="γM0" type="number" value={input.gammaM0} placeholder="Pendiente" onChange={(v) => update("gammaM0", v)} /></div><div className="source-note"><AlertTriangle size={16} /><span>Fuente del larguero: <b>{input.beamSource || "pendiente de asociar documento, revisión y página"}</b></span></div><button className="button-primary calculate" onClick={() => setResult(calculateApr(input))}><ClipboardCheck size={16} /> Ejecutar comprobaciones</button></section><section className="panel result-panel"><div className="panel-head"><div><h2>Resultado técnico</h2><p>Se conserva el método y sus limitaciones.</p></div>{result ? <Status tone="calculated">CALCULADO</Status> : <Status>ESPERANDO DATOS</Status>}</div>{!result ? <div className="empty-result"><TableProperties size={30} /><b>Aún no hay una ejecución</b><span>Completa la configuración y ejecuta el motor para ver demandas, resistencias y datos faltantes.</span></div> : <><div className="result-banner"><div><span className="eyebrow">ESTADO GLOBAL</span><strong>{result.overallStatus}</strong></div><AlertTriangle size={22} /></div><div className="summary-grid"><Metric label="Carga por nivel" value={summary?.levelLoadKn == null ? "—" : `${summary.levelLoadKn.toFixed(2)} kN`} detail="n palés · m palé · g" /><Metric label="Momento máximo" value={summary?.maxMomentKnm == null ? "—" : `${summary.maxMomentKnm.toFixed(2)} kN·m`} detail="viga biapoyada equivalente" /><Metric label="Cortante máximo" value={summary?.maxShearKn == null ? "—" : `${summary.maxShearKn.toFixed(2)} kN`} detail="reacción en apoyo" /></div><div className="checks">{result.checks.map((check) => <div className="check-row" key={check.code}><div><b>{check.name}</b><small>{check.justification}</small></div><Status tone={check.status === "no_evaluable" ? "pending" : check.status === "cumple_preliminar" ? "verified" : "demo"}>{check.status === "no_evaluable" ? "NO EVALUABLE" : check.status === "cumple_preliminar" ? "CUMPLE PRELIMINAR" : "NO CUMPLE"}</Status></div>)}</div><div className="warning-list"><b>Limitaciones del resultado</b>{result.warnings.slice(0, 3).map((warning) => <p key={warning}><AlertTriangle size={13} />{warning}</p>)}</div></>}</section></div></>;
}

const rackDefaultInput: RackDesignInput = {
  palletMassKg: 1000, palletsPerBay: 3, spanMm: 2700, loadLevels: 4,
  firstLevelHeightMm: 1500, levelSpacingMm: 1400, deflectionDivisor: 200,
  steelFyMpa: 355, steelEMpa: 210000, beamIyCm4: 185, beamWeffCm3: 32.5,
  uprightAeffMm2: 680, uprightIyCm4: 92.4, uprightWeffCm3: 16.8,
  connectorStiffnessKnMPerRad: 115, gammaPermanent: 1.3, gammaVariable: 1.4,
  gammaMaterial: 1.1, beamMomentReduction: 0.85, bucklingChi: 0.72,
  criticalLoadFactor: 5.2, globalImperfectionRad: 0.0033,
};

const rackNumericFields: Array<[keyof RackDesignInput, string, string]> = [
  ["palletMassKg", "Peso por paleta", "kg"], ["palletsPerBay", "Paletas por alveolo", "unid."],
  ["spanMm", "Vano libre del larguero", "mm"], ["loadLevels", "Niveles de carga", "niveles"],
  ["firstLevelHeightMm", "Altura primer nivel", "mm"], ["levelSpacingMm", "Altura entre niveles", "mm"],
  ["deflectionDivisor", "Límite de flecha", "L/x"], ["steelFyMpa", "Límite elástico fy", "MPa"],
  ["steelEMpa", "Módulo de elasticidad E", "MPa"], ["beamIyCm4", "Inercia del larguero Iy", "cm⁴"],
  ["beamWeffCm3", "Módulo resistente larguero", "cm³"], ["uprightAeffMm2", "Área efectiva puntal", "mm²"],
  ["uprightIyCm4", "Inercia del puntal Iy", "cm⁴"], ["uprightWeffCm3", "Módulo resistente puntal", "cm³"],
  ["connectorStiffnessKnMPerRad", "Rigidez del conector", "kN·m/rad"], ["gammaPermanent", "γ permanente", "-"],
  ["gammaVariable", "γ variable", "-"], ["gammaMaterial", "γ material", "-"],
  ["beamMomentReduction", "Reducción momento", "-"], ["bucklingChi", "Coeficiente χ pandeo", "-"],
  ["criticalLoadFactor", "Factor Vcr", "-"], ["globalImperfectionRad", "Imperfección φ", "rad"],
];

function RackCalculator() {
  const [input, setInput] = useState<RackDesignInput>(rackDefaultInput);
  const [result, setResult] = useState<RackDesignResult | null>(null);
  const [toleranceClass, setToleranceClass] = useState<"400" | "300">("400");
  const [heightBand, setHeightBand] = useState<"hasta_6m" | "6_a_9m" | "mas_9m">("hasta_6m");
  const updateRack = (key: keyof RackDesignInput, value: string) => setInput(current => ({ ...current, [key]: value === "" ? 0 : Number(value) }));
  const tolerances = getRackTolerances(toleranceClass);
  const clearances = getRackClearances(heightBand);
  return <><div className="page-header"><div><span className="eyebrow">MOTOR DE ESTANTERÍAS · {"UNE-EN 15512 / UNE-EN 15620"}</span><h1>Calculadora de diseño preliminar</h1><p>Motor implementado a partir de <b>motor_calculo_estanterias.xlsx</b>. Las entradas del Excel son editables y sus fórmulas quedan identificadas.</p></div><Status tone="calculated">{result?.version ?? "v1.0.0"}</Status></div><div className="config-grid"><section className="panel form-panel"><div className="step-title"><span>01</span><div><h2>Entradas del modelo</h2><p>Propiedades geométricas, materiales y coeficientes.</p></div></div><div className="form-grid">{rackNumericFields.map(([key, label, unit]) => <Field key={key} label={`${label} · ${unit}`} type="number" value={input[key]} onChange={(v) => updateRack(key, v)} />)}</div><div className="step-title second"><span>02</span><div><h2>Tolerancias y holguras</h2><p>Consulta de tablas incorporadas del libro.</p></div></div><div className="form-grid"><label className="field"><span>Clase de montaje</span><select value={toleranceClass} onChange={e => setToleranceClass(e.target.value as "400" | "300")}><option value="400">Clase 400 · convencional</option><option value="300">Clase 300 · pasillo estrecho</option></select></label><label className="field"><span>Banda de altura</span><select value={heightBand} onChange={e => setHeightBand(e.target.value as typeof heightBand)}><option value="hasta_6m">Hasta 6 m</option><option value="6_a_9m">6 m a 9 m</option><option value="mas_9m">Más de 9 m</option></select></label></div><button className="button-primary calculate" onClick={() => setResult(calculateRackDesign(input))}><ClipboardCheck size={16} /> Ejecutar motor del Excel</button></section><section className="panel result-panel"><div className="panel-head"><div><h2>Resultado estructural</h2><p>Resultados reproducibles del modelo suministrado.</p></div>{result ? <Status tone={result.overallStatus.startsWith("ESTRUCTURA") ? "verified" : "pending"}>{result.overallStatus}</Status> : <Status>ESPERANDO DATOS</Status>}</div>{!result ? <div className="empty-result"><TableProperties size={30} /><b>Aún no hay una ejecución</b><span>Ejecuta el motor para ver cargas, ratios, capacidades y estabilidad.</span></div> : <><div className="summary-grid"><Metric label="Carga máx. alveolo" value={`${result.capacities.maxBayLoadKg.toFixed(0)} kg`} detail={`${result.actions.characteristicBayLoadKn.toFixed(2)} kN característica`} /><Metric label="Carga máx. módulo" value={`${result.capacities.maxModuleLoadKg.toFixed(0)} kg`} detail={`${result.actions.accumulatedFrameLoadKn.toFixed(2)} kN ULS`} /><Metric label="Ratio puntal" value={result.upright.interactionRatio.toFixed(3)} detail="axil + flexión" /></div><div className="checks">{result.checks.map(item => <div className="check-row" key={item.code}><div><b>{item.name}</b><small>{item.demand == null ? "—" : item.demand.toFixed(3)} / {item.limit == null ? "—" : item.limit.toFixed(3)} {item.unit} · {item.criterion}</small></div><Status tone={item.status === "cumple_preliminar" ? "verified" : "pending"}>{item.status === "cumple_preliminar" ? "CUMPLE PRELIMINAR" : "NO CUMPLE"}</Status></div>)}</div><div className="summary-grid"><Metric label="MSd / MRd" value={`${result.beam.designMomentKnm.toFixed(2)} / ${result.capacities.beamMomentResistanceKnm.toFixed(2)} kN·m`} detail="Flexión de larguero" /><Metric label="Flecha" value={`${result.beam.deflectionMm.toFixed(2)} / ${result.beam.deflectionLimitMm.toFixed(2)} mm`} detail="Calculada / límite" /><Metric label="Segundo orden β" value={result.stability.beta.toFixed(3)} detail="Límite 1,33" /></div><div className="notice notice-warning"><AlertTriangle size={16} /><div><b>Tolerancias seleccionadas</b><p>ΔA ±{tolerances.deltaAmm} mm · verticalidad X/Z {tolerances.verticalityX} · pasillo ±{tolerances.deltaEmm} mm · holguras X1/X2 {clearances.x1x2Mm} mm, Y1/Y2 {clearances.y1y2Mm} mm, Y3 {clearances.y3Mm} mm, Z1/Z2 {clearances.z1z2Mm} mm.</p></div></div><div className="warning-list"><b>Limitaciones</b>{result.warnings.map(warning => <p key={warning}><AlertTriangle size={13} />{warning}</p>)}</div></>}</section></div></>;
}

function Traceability() {
  return <><div className="page-header"><div><span className="eyebrow">AUDITORÍA TÉCNICA</span><h1>Trazabilidad y método</h1><p>La aplicación no convierte un dato incompleto en una capacidad válida.</p></div></div><div className="trace-grid"><section className="panel"><div className="panel-head"><div><h2>Cadena de evidencia</h2><p>Campos mínimos antes de marcar un dato como verificado.</p></div></div>{[["01", "Fuente primaria", "Fabricante, ensayo o norma identificada"], ["02", "Contexto de aplicación", "Configuración, unidad y condiciones visibles"], ["03", "Revisión", "Edición, página y fecha de consulta"], ["04", "Comprobación", "Revisión técnica y estado VERIFICADO"]].map(([number, title, text]) => <div className="trace-row" key={number}><span>{number}</span><div><b>{title}</b><small>{text}</small></div><CheckCircle2 size={17} /></div>)}</section><section className="panel method-card"><ShieldCheck size={25} /><h2>APR_PRELIMINAR</h2><p>El motor reutilizado del proyecto base calcula elementos aislados de larguero con hipótesis explícitas. No emite capacidad global del bastidor, montantes, anclajes ni losa.</p><div className="formula">MEd = w · L² / 8<br />VRd = Av · fy / (√3 · γM0 · 10)<br />δ = 5 · w · L⁴ / (384 · E · I)</div><Status tone="pending">REVISIÓN COMPETENTE NECESARIA</Status></section></div></>;
}

function LocalLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const utils = trpc.useUtils();
  const login = trpc.auth.localLogin.useMutation({
    onSuccess: () => { setPassword(""); setError(""); void utils.auth.me.invalidate(); },
    onError: (mutationError) => setError(mutationError.message),
  });
  return <div className="app-shell"><section className="main-area"><main><div className="page-header"><div><span className="eyebrow">INSTALACIÓN LOCAL DE OFICINA</span><h1>Acceso a VerificaRacks Pro</h1><p>Introduce la contraseña configurada para esta instalación y continúa al catálogo técnico local.</p></div></div><section className="panel" style={{ maxWidth: 520 }}><form className="inline-form" onSubmit={(event) => { event.preventDefault(); login.mutate({ password }); }}><Field label="Contraseña de oficina" value={password} type="password" onChange={setPassword} placeholder="Contraseña configurada en el equipo" /><button className="button-primary" type="submit" disabled={login.isPending}>{login.isPending ? "Entrando…" : "Entrar"}</button>{error ? <div className="notice notice-warning"><AlertTriangle size={16} /><span>{error}</span></div> : null}</form></section></main></section></div>;
}

export default function Home() {
  const [view, setView] = useState<View>("panel");
  const session = trpc.auth.me.useQuery();
  if (window.__MANUS_CONFIG__?.localAuthEnabled && !session.data) return <LocalLogin />;
  const content = useMemo(() => view === "panel" ? <Dashboard setView={setView} /> : view === "catalogo" ? <Catalog /> : view === "configurador" ? <RackCalculator /> : <Traceability />, [view]);
  return <AppShell view={view} setView={setView}>{content}</AppShell>;
}
