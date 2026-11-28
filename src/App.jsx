import React, { Suspense, useMemo, useRef, useState } from 'react';
import {
  Activity, ArrowRight, ArrowUpRight, BadgeCheck, Bell, BookOpen, CalendarDays, Check,
  CheckCheck, CircleHelp, Clock3, Copy, GraduationCap, LayoutDashboard, Mail, Menu,
  LoaderCircle, MessageCircle, MoreHorizontal, Plus, Search, Settings2, ShieldCheck, Sparkles,
  Target, Trash2, Users, WandSparkles
} from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Center, Float, Html, OrbitControls, useGLTF, useProgress } from '@react-three/drei';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import { Badge } from './components/ui/badge';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle
} from './components/ui/dialog';
import { Input } from './components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Textarea } from './components/ui/textarea';

const STORAGE_KEY = 'impulso-ia-crm-v1';
const stages = [
  { id: 'nuevo', label: 'Nuevo', color: '#818cf8' },
  { id: 'contactado', label: 'Contactado', color: '#a78bfa' },
  { id: 'calificado', label: 'Calificado', color: '#f5ad59' },
  { id: 'inscrito', label: 'Inscrito', color: '#34d399' },
  { id: 'perdido', label: 'No interesado', color: '#fb7185' }
];
const channels = ['WhatsApp', 'Correo electrónico', 'Llamada'];
const views = [
  { id: 'dashboard', label: 'Resumen', icon: LayoutDashboard },
  { id: 'contacts', label: 'Contactos', icon: Users },
  { id: 'tasks', label: 'Seguimientos', icon: CheckCheck },
  { id: 'courses', label: 'Cursos', icon: GraduationCap },
  { id: 'templates', label: 'Plantillas', icon: MessageCircle }
];

function localDateOffset(days = 0) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function localDateKey(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function createInitialData() {
  return {
    contacts: [
      { id: 'c-ana', name: 'Ana García', email: 'ana.garcia@email.mx', phone: '55 1234 5678', company: 'Estudio Nube', interest: 'IA Generativa para negocios', stage: 'calificado', source: 'Sitio web', consent: true, channel: 'WhatsApp', consentDate: localDateOffset(-12), createdAt: localDateOffset(-19) },
      { id: 'c-marco', name: 'Marco Ruiz', email: 'marco.ruiz@email.mx', phone: '33 4567 8901', company: 'Independiente', interest: 'Automatización con IA', stage: 'contactado', source: 'Recomendación', consent: true, channel: 'Correo electrónico', consentDate: localDateOffset(-5), createdAt: localDateOffset(-9) },
      { id: 'c-sofia', name: 'Sofía Hernández', email: 'sofia.h@email.mx', phone: '81 9876 5432', company: 'Grupo Norte', interest: 'Fundamentos de IA', stage: 'nuevo', source: 'Instagram', consent: false, channel: 'WhatsApp', consentDate: '', createdAt: localDateOffset(-2) },
      { id: 'c-diego', name: 'Diego López', email: 'dlopez@email.mx', phone: '55 8765 4321', company: 'Punto Creativo', interest: 'IA Generativa para negocios', stage: 'inscrito', source: 'Evento', consent: true, channel: 'Llamada', consentDate: localDateOffset(-22), createdAt: localDateOffset(-35) },
      { id: 'c-valeria', name: 'Valeria Torres', email: 'valeria.t@email.mx', phone: '22 2345 6789', company: 'Freelance', interest: 'Automatización con IA', stage: 'contactado', source: 'Sitio web', consent: true, channel: 'WhatsApp', consentDate: localDateOffset(-3), createdAt: localDateOffset(-7) }
    ],
    tasks: [
      { id: 't-ana', title: 'Compartir temario y resolver dudas', contactId: 'c-ana', dueDate: localDateOffset(0), description: 'Preguntar por objetivos del equipo y enviar el temario actualizado.', status: 'pending' },
      { id: 't-marco', title: 'Confirmar horario de llamada', contactId: 'c-marco', dueDate: localDateOffset(1), description: 'Ofrecer dos opciones de horario para una llamada breve.', status: 'pending' },
      { id: 't-valeria', title: 'Enviar información del próximo grupo', contactId: 'c-valeria', dueDate: localDateOffset(-1), description: 'Compartir fechas y modalidades disponibles.', status: 'pending' },
      { id: 't-diego', title: 'Dar seguimiento a su experiencia', contactId: 'c-diego', dueDate: localDateOffset(-3), description: 'Solicitar comentarios del curso y ofrecer recursos complementarios.', status: 'done' }
    ],
    courses: [
      { id: 'course-gen', title: 'IA Generativa para negocios', level: 'Principiante', duration: '6 semanas', modality: 'En línea', price: 'MXN $4,800', description: 'Usa asistentes de IA para mejorar procesos, crear contenido y tomar mejores decisiones.' },
      { id: 'course-auto', title: 'Automatización con IA', level: 'Intermedio', duration: '8 semanas', modality: 'En línea', price: 'MXN $6,200', description: 'Diseña flujos de trabajo inteligentes con herramientas accesibles y casos prácticos.' },
      { id: 'course-base', title: 'Fundamentos de Inteligencia Artificial', level: 'Sin experiencia previa', duration: '4 semanas', modality: 'Híbrido · CDMX', price: 'MXN $3,500', description: 'Comprende los conceptos clave de IA y aprende a identificar oportunidades de uso.' }
    ],
    templates: [
      { id: 'tpl-welcome', title: 'Primer contacto', channel: 'WhatsApp', body: 'Hola {{nombre}}, gracias por tu interés en {{curso}}. ¿Qué te gustaría lograr con este curso? Con gusto te comparto la información que necesitas.', purpose: 'Bienvenida' },
      { id: 'tpl-info', title: 'Compartir información', channel: 'Correo electrónico', body: 'Hola {{nombre}}, te comparto el temario y las próximas fechas de {{curso}}. Si tienes alguna pregunta sobre el contenido o la modalidad, estoy para ayudarte.', purpose: 'Información' },
      { id: 'tpl-followup', title: 'Seguimiento amable', channel: 'WhatsApp', body: 'Hola {{nombre}}, ¿pudiste revisar la información de {{curso}}? Si ya no es el momento adecuado, no te preocupes; solo dime y actualizo tus preferencias.', purpose: 'Seguimiento' }
    ],
    activities: [
      { id: 'a1', contactId: 'c-ana', text: 'Agregada a la etapa Calificado', type: 'stage', createdAt: new Date(Date.now() - 3 * 3600000).toISOString() },
      { id: 'a2', contactId: 'c-marco', text: 'Se registró preferencia por correo electrónico', type: 'consent', createdAt: new Date(Date.now() - 22 * 3600000).toISOString() },
      { id: 'a3', contactId: 'c-diego', text: 'Se registró como inscrito en IA Generativa para negocios', type: 'stage', createdAt: new Date(Date.now() - 2 * 86400000).toISOString() }
    ]
  };
}

function validateData(data) {
  const sections = ['contacts', 'tasks', 'courses', 'templates', 'activities'];
  if (!data || sections.some((section) => !Array.isArray(data[section]))) {
    throw new Error('Los datos guardados no tienen el formato esperado.');
  }
  return data;
}

function readData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return validateData(JSON.parse(saved));
  const data = createInitialData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

function loadInitialState() {
  try {
    return { data: readData(), error: '' };
  } catch (error) {
    return { data: null, error: error.message };
  }
}

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase() || 'IA';
}

function formatDate(value, options = { day: 'numeric', month: 'short' }) {
  if (!value) return 'Sin fecha';
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.getTime())) return 'Fecha no válida';
  return new Intl.DateTimeFormat('es-MX', options).format(date);
}

function formatActivityDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Fecha no válida';
  return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(date);
}

function stageFor(id) {
  return stages.find((stage) => stage.id === id) || stages[0];
}

function StageBadge({ stage }) {
  const variant = { inscrito: 'success', calificado: 'warning', perdido: 'destructive', nuevo: 'secondary' }[stage] || 'default';
  return <Badge variant={variant}><span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />{stageFor(stage).label}</Badge>;
}

function Avatar({ name, size = 'md' }) {
  const palette = [
    'from-violet-100 to-indigo-100 text-indigo-700', 'from-emerald-100 to-teal-100 text-teal-700',
    'from-amber-100 to-orange-100 text-orange-700', 'from-sky-100 to-cyan-100 text-sky-700',
    'from-pink-100 to-rose-100 text-rose-700'
  ];
  const key = [...name].reduce((value, char) => value + char.charCodeAt(0), 0);
  return <span className={`grid shrink-0 place-items-center rounded-2xl bg-gradient-to-br font-bold ${size === 'lg' ? 'h-12 w-12 text-sm' : 'h-10 w-10 text-xs'} ${palette[key % palette.length]}`}>{initials(name)}</span>;
}

function App() {
  const [initialState] = useState(loadInitialState);
  const [data, setData] = useState(initialState.data);
  const [loadError, setLoadError] = useState(initialState.error);
  const [page, setPage] = useState('dashboard');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('todos');
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3200);
  };

  const commit = (next, message = 'Cambios guardados localmente.') => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setData(next);
      setLoadError('');
      notify(message);
      return true;
    } catch (error) {
      notify(`No se pudieron guardar los cambios: ${error.message}`, 'error');
      return false;
    }
  };

  const addActivity = (contactId, text, type = 'note', source = data) => [
    { id: createId(), contactId, text, type, createdAt: new Date().toISOString() },
    ...source.activities
  ];

  const pendingTasks = useMemo(() => (data?.tasks || []).filter((task) => task.status === 'pending'), [data]);
  const filteredContacts = useMemo(() => {
    if (!data) return [];
    const needle = search.trim().toLocaleLowerCase('es-MX');
    return data.contacts.filter((contact) => {
      const matchesSearch = !needle || [contact.name, contact.email, contact.phone, contact.company, contact.interest]
        .some((value) => String(value || '').toLocaleLowerCase('es-MX').includes(needle));
      return matchesSearch && (stageFilter === 'todos' || contact.stage === stageFilter);
    });
  }, [data, search, stageFilter]);

  const choosePage = (nextPage) => {
    setPage(nextPage);
    setSidebarOpen(false);
  };

  const openNew = (type, item = null) => setDialog({ type, item });

  const saveForm = (type, values, item) => {
    if (!data) return;
    if (type === 'contact') {
      if (!values.name.trim()) {
        notify('El nombre del contacto es obligatorio.', 'error');
        return false;
      }
      if (!values.email.trim() && !values.phone.trim()) {
        notify('Agrega un correo o teléfono para registrar una vía de contacto.', 'error');
        return false;
      }
      const existing = item && data.contacts.find((contact) => contact.id === item.id);
      const contact = {
        ...(existing || { id: createId(), createdAt: localDateOffset() }),
        ...values,
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        company: values.company.trim(),
        interest: values.interest.trim(),
        source: values.source.trim(),
        channel: values.channel === 'none' ? '' : values.channel,
        consent: Boolean(values.consent),
        consentDate: values.consent ? values.consentDate : ''
      };
      let activities = data.activities;
      if (existing && existing.stage !== contact.stage) activities = addActivity(contact.id, `Etapa actualizada a ${stageFor(contact.stage).label}`, 'stage', { ...data, activities });
      if (existing && (existing.consent !== contact.consent || existing.channel !== contact.channel || existing.consentDate !== contact.consentDate)) {
        const detail = contact.consent
          ? `Preferencia actualizada: consentimiento para ${contact.channel || 'canal no especificado'}${contact.consentDate ? ` desde ${formatDate(contact.consentDate)}` : ''}`
          : 'Consentimiento retirado o no confirmado; no contactar hasta confirmar nuevamente.';
        activities = [{ id: createId(), contactId: contact.id, text: detail, type: 'consent', createdAt: new Date().toISOString() }, ...activities];
      }
      const contacts = existing ? data.contacts.map((row) => row.id === contact.id ? contact : row) : [contact, ...data.contacts];
      const saved = commit({ ...data, contacts, activities }, existing ? 'Contacto actualizado.' : 'Contacto agregado.');
      if (saved && !existing) notify('Contacto agregado. Confirma sus preferencias antes de contactarle.');
      return saved;
    }
    if (type === 'task') {
      if (!values.title.trim()) {
        notify('El nombre del seguimiento es obligatorio.', 'error');
        return false;
      }
      const task = { id: createId(), title: values.title.trim(), contactId: values.contactId === 'none' ? '' : values.contactId, dueDate: values.dueDate, description: values.description.trim(), status: 'pending' };
      const activities = task.contactId ? addActivity(task.contactId, `Seguimiento programado: ${task.title}`, 'task') : data.activities;
      return commit({ ...data, tasks: [task, ...data.tasks], activities }, 'Seguimiento creado.');
    }
    if (type === 'course') {
      if (!values.title.trim()) {
        notify('El nombre del curso es obligatorio.', 'error');
        return false;
      }
      const course = { ...values, title: values.title.trim(), description: values.description.trim() };
      const courses = item ? data.courses.map((row) => row.id === item.id ? { ...item, ...course } : row) : [{ ...course, id: createId() }, ...data.courses];
      return commit({ ...data, courses }, item ? 'Curso actualizado.' : 'Curso agregado.');
    }
    if (type === 'template') {
      if (!values.title.trim() || !values.body.trim()) {
        notify('El nombre y el mensaje de la plantilla son obligatorios.', 'error');
        return false;
      }
      const template = { ...values, title: values.title.trim(), purpose: values.purpose.trim(), body: values.body.trim() };
      const templates = item ? data.templates.map((row) => row.id === item.id ? { ...item, ...template } : row) : [{ ...template, id: createId() }, ...data.templates];
      return commit({ ...data, templates }, item ? 'Plantilla actualizada.' : 'Plantilla guardada.');
    }
    return false;
  };

  const changeStage = (contact, stage) => {
    if (stage === contact.stage) return;
    const updated = { ...contact, stage };
    const activities = addActivity(contact.id, `Etapa actualizada a ${stageFor(stage).label}`, 'stage');
    commit({ ...data, contacts: data.contacts.map((row) => row.id === contact.id ? updated : row), activities }, 'Etapa comercial actualizada.');
  };

  const saveNote = (contactId, text) => {
    const activities = addActivity(contactId, text.trim(), 'note');
    return commit({ ...data, activities }, 'Nota agregada al historial.');
  };

  const completeTask = (task) => {
    const updatedTasks = data.tasks.map((row) => row.id === task.id ? { ...row, status: 'done' } : row);
    const activities = task.contactId ? addActivity(task.contactId, `Seguimiento completado: ${task.title}`, 'task') : data.activities;
    commit({ ...data, tasks: updatedTasks, activities }, 'Seguimiento marcado como completado.');
  };

  const deleteRecord = (type, item) => {
    const labels = { contact: item.name, task: item.title, course: item.title, template: item.title };
    if (!window.confirm(`¿Eliminar "${labels[type]}"? Esta acción no se puede deshacer.`)) return;
    let next = data;
    if (type === 'contact') {
      next = {
        ...data,
        contacts: data.contacts.filter((row) => row.id !== item.id),
        activities: data.activities.filter((row) => row.contactId !== item.id),
        tasks: data.tasks.map((task) => task.contactId === item.id ? { ...task, contactId: '' } : task)
      };
    }
    if (type === 'task') next = { ...data, tasks: data.tasks.filter((row) => row.id !== item.id) };
    if (type === 'course') next = { ...data, courses: data.courses.filter((row) => row.id !== item.id) };
    if (type === 'template') next = { ...data, templates: data.templates.filter((row) => row.id !== item.id) };
    if (commit(next, 'Registro eliminado.')) setDialog(null);
  };

  const copyTemplate = async (template) => {
    try {
      await navigator.clipboard.writeText(template.body);
      notify('Texto copiado. Personalízalo antes de enviar.');
    } catch (error) {
      notify('No se pudo acceder al portapapeles. Selecciona el texto y cópialo manualmente.', 'error');
    }
  };

  if (!data) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 p-6">
        <Card className="max-w-lg p-7">
          <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-rose-100 text-rose-600"><ShieldCheck /></div>
          <h1 className="text-xl font-bold">No se pudo abrir el CRM</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{loadError || 'No se pudieron leer los datos locales.'}</p>
          <p className="mt-3 text-xs text-muted-foreground">Los datos guardados no se modificaron.</p>
        </Card>
      </main>
    );
  }

  const title = views.find((item) => item.id === page)?.label || 'Resumen';
  const contactDetail = dialog?.type === 'detail' ? data.contacts.find((contact) => contact.id === dialog.contactId) : null;

  return (
    <div className="min-h-screen bg-[#f5f6fa] text-slate-900">
      {sidebarOpen && <button aria-label="Cerrar navegación" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col bg-sidebar px-4 pb-4 pt-6 text-sidebar-foreground transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <a className="flex items-center gap-3 px-3 text-white no-underline" href="#" onClick={(event) => { event.preventDefault(); choosePage('dashboard'); }}>
          <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-gradient-to-br from-violet-400 via-violet-500 to-indigo-600 text-lg font-black shadow-glow">i</span>
          <span><strong className="block text-lg font-extrabold tracking-[-.06em]">impulso<span className="text-violet-400">.</span></strong><small className="mt-0.5 block text-[9px] font-bold tracking-[.22em] text-slate-400">CRM DE FORMACIÓN</small></span>
        </a>
        <div className="mt-11 px-3 text-[10px] font-bold tracking-[.17em] text-slate-500">ESPACIO DE TRABAJO</div>
        <nav className="mt-3 flex flex-col gap-1" aria-label="Navegación principal">
          {views.slice(0, 3).map((item) => <SidebarLink key={item.id} item={item} page={page} count={item.id === 'contacts' ? data.contacts.length : item.id === 'tasks' ? pendingTasks.length : null} onClick={() => choosePage(item.id)} />)}
          <div className="my-4 h-px bg-white/[.08]" />
          <div className="px-3 pb-2 text-[10px] font-bold tracking-[.17em] text-slate-500">RECURSOS</div>
          {views.slice(3).map((item) => <SidebarLink key={item.id} item={item} page={page} onClick={() => choosePage(item.id)} />)}
        </nav>
        <div className="mt-auto">
          <div className="rounded-2xl border border-white/[.08] bg-gradient-to-br from-white/[.08] to-white/[.025] p-4">
            <div className="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-violet-400/15 text-violet-300"><ShieldCheck size={18} /></div>
            <p className="text-xs font-semibold text-white">Tu CRM, bajo tu control</p>
            <p className="mt-1.5 text-[10px] leading-5 text-slate-400">Datos locales. Contacto responsable y siempre manual.</p>
          </div>
          <div className="mt-4 flex items-center gap-3 border-t border-white/[.08] px-2 pt-4">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-400 to-indigo-600 text-[11px] font-bold">IA</span>
            <span className="min-w-0 flex-1"><strong className="block truncate text-xs">Equipo comercial</strong><small className="text-[10px] text-slate-400">Administración</small></span>
            <MoreHorizontal size={17} className="text-slate-500" />
          </div>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[260px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Abrir navegación"><Menu /></Button>
            <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex"><span>Impulso IA</span><span className="text-slate-300">/</span><strong className="font-semibold text-slate-800">{title}</strong></div>
            <div className="sm:hidden"><p className="text-[10px] text-slate-400">Impulso IA</p><p className="font-semibold">{title}</p></div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700 sm:flex"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" /></span> Guardado local</div>
            <Button variant="ghost" size="icon" className="relative hidden sm:inline-flex" aria-label="Notificaciones"><Bell size={17} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-violet-500 ring-2 ring-white" /></Button>
            <Button onClick={() => openNew('contact')} className="h-10 px-3 text-xs sm:px-4 sm:text-sm"><Plus size={16} /><span className="hidden sm:inline">Nuevo contacto</span><span className="sm:hidden">Contacto</span></Button>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-4 pb-8 pt-7 sm:px-7 lg:px-10 lg:pt-9">
          {page === 'dashboard' && <Dashboard data={data} pendingTasks={pendingTasks} onNavigate={choosePage} onNewTask={() => openNew('task')} />}
          {page === 'contacts' && <ContactsPage contacts={filteredContacts} allContacts={data.contacts} query={search} setQuery={setSearch} stageFilter={stageFilter} setStageFilter={setStageFilter} onNew={() => openNew('contact')} onView={(contact) => setDialog({ type: 'detail', contactId: contact.id })} onEdit={(contact) => openNew('contact', contact)} onTask={(contact) => openNew('task', { contactId: contact.id })} onStage={changeStage} />}
          {page === 'tasks' && <TasksPage tasks={data.tasks} contacts={data.contacts} onNew={() => openNew('task')} onComplete={completeTask} onDelete={(task) => deleteRecord('task', task)} />}
          {page === 'courses' && <CoursesPage courses={data.courses} onNew={() => openNew('course')} onEdit={(course) => openNew('course', course)} onDelete={(course) => deleteRecord('course', course)} />}
          {page === 'templates' && <TemplatesPage templates={data.templates} onNew={() => openNew('template')} onEdit={(template) => openNew('template', template)} onDelete={(template) => deleteRecord('template', template)} onCopy={copyTemplate} />}
        </main>
        <footer className="mx-auto flex max-w-[1500px] items-center justify-between border-t border-slate-200/70 px-4 py-4 text-[10px] text-slate-400 sm:px-7 lg:px-10"><span>Impulso IA <span className="mx-1.5">·</span> Gestión responsable de prospectos</span><span className="hidden sm:block">Hecho para conversaciones que importan.</span></footer>
      </div>

      {dialog?.type === 'contact' && <FormDialog key={`contact-${dialog.item?.id || 'new'}`} type="contact" item={dialog.item} courses={data.courses} contacts={data.contacts} onOpenChange={(open) => !open && setDialog(null)} onSave={(values) => { if (saveForm('contact', values, dialog.item)) setDialog(null); }} />}
      {dialog?.type === 'task' && <FormDialog key={`task-${dialog.item?.contactId || 'new'}`} type="task" item={dialog.item} courses={data.courses} contacts={data.contacts} onOpenChange={(open) => !open && setDialog(null)} onSave={(values) => { if (saveForm('task', values)) setDialog(null); }} />}
      {dialog?.type === 'course' && <FormDialog key={`course-${dialog.item?.id || 'new'}`} type="course" item={dialog.item} contacts={data.contacts} courses={data.courses} onOpenChange={(open) => !open && setDialog(null)} onSave={(values) => { if (saveForm('course', values, dialog.item)) setDialog(null); }} />}
      {dialog?.type === 'template' && <FormDialog key={`template-${dialog.item?.id || 'new'}`} type="template" item={dialog.item} contacts={data.contacts} courses={data.courses} onOpenChange={(open) => !open && setDialog(null)} onSave={(values) => { if (saveForm('template', values, dialog.item)) setDialog(null); }} />}
      {dialog?.type === 'detail' && contactDetail && <ContactDialog contact={contactDetail} activities={data.activities.filter((item) => item.contactId === contactDetail.id)} onOpenChange={(open) => !open && setDialog(null)} onEdit={() => openNew('contact', contactDetail)} onDelete={() => deleteRecord('contact', contactDetail)} onTask={() => openNew('task', { contactId: contactDetail.id })} onSaveNote={saveNote} />}
      {toast && <div role="status" className={`fixed bottom-5 right-5 z-[100] flex max-w-sm animate-fade-up items-center gap-3 rounded-2xl px-4 py-3 text-sm text-white shadow-float ${toast.type === 'error' ? 'bg-rose-600' : 'bg-slate-900'}`}><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/15">{toast.type === 'error' ? <CircleHelp size={15} /> : <Check size={15} />}</span>{toast.message}</div>}
    </div>
  );
}

function SidebarLink({ item, page, count, onClick }) {
  const Icon = item.icon;
  const active = page === item.id;
  return (
    <button onClick={onClick} className={`group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[13px] font-medium transition-all duration-200 ${active ? 'bg-gradient-to-r from-violet-500/25 to-indigo-500/10 text-white shadow-inner' : 'text-slate-400 hover:bg-white/[.06] hover:text-white'}`}>
      <Icon size={17} strokeWidth={active ? 2.2 : 1.8} className={active ? 'text-violet-300' : 'text-slate-500 group-hover:text-violet-300'} />
      <span className="flex-1">{item.label}</span>
      {count != null && <span className={`rounded-full px-2 py-0.5 text-[10px] ${active ? 'bg-violet-400/20 text-violet-200' : 'bg-white/[.07] text-slate-500'}`}>{count}</span>}
      {active && <span className="h-1.5 w-1.5 rounded-full bg-violet-300 shadow-[0_0_10px_2px_rgba(167,139,250,.7)]" />}
    </button>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-7 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
      <div className="animate-fade-up">
        <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.18em] text-violet-600"><Sparkles size={13} />{eyebrow}</div>
        <h1 className="text-2xl font-extrabold tracking-[-.045em] text-slate-900 sm:text-[30px]">{title}</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );
}

function MetricCard({ label, value, note, icon: Icon, tone }) {
  const tones = {
    violet: 'bg-violet-50 text-violet-600 ring-violet-100',
    mint: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    amber: 'bg-amber-50 text-amber-600 ring-amber-100',
    blue: 'bg-sky-50 text-sky-600 ring-sky-100'
  };
  return (
    <Card className="group relative overflow-hidden border-white/80 bg-white/90 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-float">
      <div className={`absolute -right-7 -top-8 h-24 w-24 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-70 ${tone === 'violet' ? 'bg-violet-200' : tone === 'mint' ? 'bg-emerald-200' : tone === 'amber' ? 'bg-amber-200' : 'bg-sky-200'}`} />
      <div className="relative flex items-start justify-between">
        <div><p className="text-xs font-semibold text-slate-500">{label}</p><p className="mt-4 text-[30px] font-extrabold tracking-[-.06em] text-slate-900">{value}</p></div>
        <span className={`grid h-11 w-11 place-items-center rounded-2xl ring-1 ring-inset ${tones[tone]}`}><Icon size={19} /></span>
      </div>
      <div className="relative mt-3 flex items-center gap-1.5 text-[10px] text-slate-400">{note}</div>
    </Card>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return <div className="rounded-xl border border-slate-100 bg-white px-3 py-2 shadow-float"><p className="text-[10px] text-slate-400">{label}</p><p className="mt-0.5 text-sm font-bold text-slate-800">{payload[0].value} <span className="text-[10px] font-medium text-slate-400">registros</span></p></div>;
}

function SceneHero({ onNavigate }) {
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches);
  const progress = useProgress();

  React.useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const update = (event) => setIsMobile(event.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return (
    <section className="relative mb-7 grid min-h-[250px] overflow-hidden rounded-[28px] bg-[#17182f] shadow-[0_24px_70px_-38px_rgba(54,41,134,.75)] lg:grid-cols-[1.08fr_.92fr]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_46%,rgba(128,101,255,.32),transparent_42%),linear-gradient(112deg,rgba(24,25,48,.98),rgba(40,34,88,.94)_58%,rgba(69,53,145,.88))]" />
      <div className="relative z-10 flex flex-col items-start justify-center px-6 py-7 sm:px-9 sm:py-9">
        <Badge className="border border-violet-200/15 bg-white/[.08] text-violet-100"><Sparkles size={12} />Impulsa el aprendizaje</Badge>
        <h2 className="mt-4 max-w-md text-2xl font-extrabold leading-tight tracking-[-.045em] text-white sm:text-[30px]">La inteligencia artificial abre nuevas posibilidades.</h2>
        <p className="mt-2 max-w-md text-xs leading-5 text-violet-100/70 sm:text-sm">Descubre el interés de cada persona y acompáñala con una conversación relevante.</p>
        <Button variant="secondary" className="mt-5 h-10 border-white/15 bg-white text-violet-700 hover:bg-violet-50" onClick={() => onNavigate('courses')}>Explorar cursos <ArrowRight size={14} /></Button>
      </div>
      <div className="relative min-h-[190px] overflow-hidden lg:min-h-[260px]">
        <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,transparent_12%,rgba(23,24,47,.05)_50%,rgba(23,24,47,.5)_100%)]" />
        <Canvas
          aria-label="Modelo tridimensional interactivo"
          camera={{ position: [0, 0, 4.5], fov: 40 }}
          dpr={isMobile ? 1 : [1, 1.65]}
          gl={{ alpha: true, antialias: !isMobile, powerPreference: 'low-power' }}
          shadows={!isMobile}
          className="!absolute inset-0"
        >
          <ambientLight intensity={isMobile ? 1.25 : 0.9} />
          <directionalLight position={[4, 5, 4]} intensity={2.2} color="#ffffff" />
          <pointLight position={[-3, 0, 2]} intensity={2.2} color="#9b7dff" />
          <pointLight position={[2, -2, -2]} intensity={1.5} color="#65d6ff" />
          <SceneErrorBoundary>
            <Suspense fallback={<Html center><LoaderCircle className="animate-spin text-violet-200" size={28} /></Html>}>
              <FloatingModel />
            </Suspense>
          </SceneErrorBoundary>
          <mesh rotation={[Math.PI / 2.2, 0.2, -0.15]} position={[0, -0.08, -0.45]}>
            <torusGeometry args={[1.35, 0.006, 8, 120]} />
            <meshBasicMaterial color="#c7b9ff" transparent opacity={0.45} />
          </mesh>
          <mesh rotation={[Math.PI / 2.6, -0.45, 0.3]} position={[0, -0.08, -0.5]}>
            <torusGeometry args={[1.62, 0.004, 6, 120]} />
            <meshBasicMaterial color="#77ddff" transparent opacity={0.3} />
          </mesh>
          <OrbitControls
            makeDefault
            enablePan={false}
            enableZoom={!isMobile}
            minDistance={3.5}
            maxDistance={6}
            autoRotate
            autoRotateSpeed={0.42}
            rotateSpeed={isMobile ? 0.55 : 0.8}
          />
        </Canvas>
        {progress.active && <div role="status" className="absolute bottom-4 right-4 z-10 flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/45 px-3 py-2 text-[10px] font-medium text-white/85 backdrop-blur"><LoaderCircle size={13} className="animate-spin text-violet-200" />Cargando modelo {Math.round(progress.progress)}%</div>}
        <div className="pointer-events-none absolute bottom-4 left-4 z-10 hidden items-center gap-1.5 rounded-full border border-white/10 bg-slate-950/35 px-3 py-2 text-[9px] text-white/60 backdrop-blur sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-violet-300" />Arrastra para explorar</div>
      </div>
    </section>
  );
}

function FloatingModel() {
  const { scene } = useGLTF('/model.glb');
  const model = useRef();
  useFrame((_, delta) => {
    if (model.current) model.current.rotation.y += delta * 0.16;
  });

  return <Float speed={1.15} rotationIntensity={0.08} floatIntensity={0.18} floatingRange={[-0.08, 0.08]}>
    <group ref={model}>
      <Center><primitive object={scene} scale={1.55} /></Center>
    </group>
  </Float>;
}

function ProceduralModel() {
  return <Float speed={1.1} rotationIntensity={0.08} floatIntensity={0.15}>
    <mesh>
      <icosahedronGeometry args={[0.95, 1]} />
      <meshPhysicalMaterial color="#9580ff" metalness={0.35} roughness={0.22} clearcoat={1} clearcoatRoughness={0.18} />
    </mesh>
  </Float>;
}

class SceneErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <ProceduralModel /> : this.props.children;
  }
}

function Dashboard({ data, pendingTasks, onNavigate, onNewTask }) {
  const [focus, setFocus] = useState('7 días');
  const today = localDateOffset();
  const activeLeads = data.contacts.filter((contact) => !['inscrito', 'perdido'].includes(contact.stage)).length;
  const consented = data.contacts.filter((contact) => contact.consent).length;
  const todayTasks = pendingTasks.filter((task) => task.dueDate <= today);
  const pipeline = stages.map((stage) => ({ ...stage, leads: data.contacts.filter((contact) => contact.stage === stage.id).length }));
  const dayCount = focus === '30 días' ? 30 : 7;
  const dailyActivity = useMemo(() => {
    const days = Array.from({ length: dayCount }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (dayCount - 1 - index));
      const key = localDateOffset(-(dayCount - 1 - index));
      const label = dayCount === 30 ? new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' }).format(date) : new Intl.DateTimeFormat('es-MX', { weekday: 'short' }).format(date).replace('.', '');
      return { key, label, activity: data.activities.filter((item) => localDateKey(item.createdAt) === key).length };
    });
    return days;
  }, [data.activities, dayCount]);
  const dueTasks = pendingTasks.slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 4);
  const hours = new Date().getHours();
  const greeting = hours < 12 ? 'Buenos días' : hours < 19 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <div className="space-y-7">
      <PageHeading eyebrow="Tu espacio comercial" title={`${greeting}, equipo`} description="Cada conversación abre una nueva posibilidad de aprendizaje." action={<div className="hidden items-center gap-2 rounded-xl border border-white bg-white/70 px-3 py-2 text-xs font-medium text-slate-500 shadow-sm md:flex"><CalendarDays size={14} className="text-violet-500" />{new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</div>} />
      <SceneHero onNavigate={onNavigate} />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Contactos totales" value={data.contacts.length} note="Personas en tu CRM" icon={Users} tone="violet" />
        <MetricCard label="En seguimiento" value={activeLeads} note="Prospectos en proceso" icon={Target} tone="mint" />
        <MetricCard label="Tareas pendientes" value={pendingTasks.length} note={`${todayTasks.length} vencidas o para hoy`} icon={Clock3} tone="amber" />
        <MetricCard label="Consentimiento" value={`${data.contacts.length ? Math.round(consented / data.contacts.length * 100) : 0}%`} note={`${consented} de ${data.contacts.length} contactos`} icon={ShieldCheck} tone="blue" />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.35fr_.85fr]">
        <Card className="overflow-hidden border-white/80 bg-white/90">
          <CardHeader className="flex-row items-start justify-between space-y-0 pb-2">
            <div><CardTitle className="flex items-center gap-2 text-sm"><span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-50 text-violet-600"><Activity size={16} /></span>Ritmo de actividad</CardTitle><CardDescription className="mt-2 pl-10">Notas y actualizaciones registradas</CardDescription></div>
            <Select value={focus} onValueChange={setFocus}>
              <SelectTrigger className="h-8 w-[110px] rounded-lg border-slate-200 text-[10px]"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="7 días">Últimos 7 días</SelectItem><SelectItem value="30 días">Últimos 30 días</SelectItem></SelectContent>
            </Select>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-[225px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyActivity} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs><linearGradient id="activity-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8b78f6" stopOpacity={0.29} /><stop offset="95%" stopColor="#8b78f6" stopOpacity={0.01} /></linearGradient></defs>
                  <CartesianGrid vertical={false} stroke="#edf0f6" strokeDasharray="4 5" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#9aa3b5', fontSize: 10 }} dy={10} interval={focus === '30 días' ? 4 : 0} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#aab2c0', fontSize: 9 }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="activity" stroke="#7660ec" strokeWidth={3} fill="url(#activity-fill)" activeDot={{ r: 5, stroke: '#fff', strokeWidth: 3 }} animationDuration={1250} animationEasing="ease-out" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-4"><span className="flex items-center gap-2 text-[10px] text-slate-400"><span className="h-2 w-2 rounded-full bg-violet-500" />Actividad por día</span><span className="text-[10px] text-slate-400">Datos reales de tu historial</span></div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-white/80 bg-white/90">
          <CardHeader className="pb-0">
            <div className="flex items-center justify-between"><CardTitle className="flex items-center gap-2 text-sm"><span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-50 text-sky-600"><Target size={16} /></span>Pipeline comercial</CardTitle><Button variant="ghost" size="sm" onClick={() => onNavigate('contacts')} className="text-[10px] text-violet-600">Ver contactos <ArrowRight size={13} /></Button></div>
            <CardDescription className="pl-10">Contactos por etapa</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-[195px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipeline} margin={{ top: 6, right: 0, left: -25, bottom: 0 }} barCategoryGap="28%">
                  <CartesianGrid vertical={false} stroke="#edf0f6" strokeDasharray="4 5" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#929caf', fontSize: 9 }} interval={0} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#aab2c0', fontSize: 9 }} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f7f6ff' }} />
                  <Bar dataKey="leads" radius={[7, 7, 2, 2]} maxBarSize={33} animationDuration={1150}>
                    {pipeline.map((stage) => <Cell key={stage.id} fill={stage.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-wrap gap-2 border-t border-slate-100 pt-4">{pipeline.slice(0, 4).map((item) => <span key={item.id} className="inline-flex items-center gap-1.5 text-[9px] text-slate-500"><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: item.color }} />{item.label} <b className="text-slate-800">{item.leads}</b></span>)}</div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.35fr_.85fr]">
        <Card className="overflow-hidden border-white/80 bg-white/90">
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
            <div><CardTitle className="text-sm">Seguimientos próximos</CardTitle><CardDescription className="mt-1.5">Un buen momento para retomar la conversación</CardDescription></div>
            <Button variant="soft" size="sm" onClick={onNewTask}><Plus size={14} />Nueva tarea</Button>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="divide-y divide-slate-100">{dueTasks.length ? dueTasks.map((task, index) => {
              const contact = data.contacts.find((item) => item.id === task.contactId);
              const overdue = task.dueDate < today;
              return <div key={task.id} className="flex items-center gap-3 py-3.5" style={{ animationDelay: `${index * 70}ms` }}>
                <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${overdue ? 'bg-rose-50 text-rose-500' : 'bg-violet-50 text-violet-500'}`}><CalendarDays size={16} /></div>
                <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-800">{task.title}</p><p className="mt-1 truncate text-[10px] text-slate-400">{contact?.name || 'Sin contacto asociado'}</p></div>
                <Badge variant={overdue ? 'destructive' : 'outline'}>{overdue ? 'Venció ' : ''}{formatDate(task.dueDate)}</Badge>
              </div>;
            }) : <EmptyState icon={CheckCheck} title="Todo al día" description="No tienes seguimientos pendientes." />}</div>
            <Button variant="ghost" className="mt-2 w-full text-xs text-violet-600" onClick={() => onNavigate('tasks')}>Ver todos los seguimientos <ArrowRight size={14} /></Button>
          </CardContent>
        </Card>
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-[#4f3bc1] via-[#654fe0] to-[#8270f3] text-white shadow-glow">
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border border-white/10 bg-white/[.04]" />
          <div className="pointer-events-none absolute -bottom-16 right-16 h-48 w-48 rounded-full border border-white/10" />
          <CardHeader className="relative">
            <Badge className="w-fit border-white/15 bg-white/10 text-violet-50"><WandSparkles size={12} />Impulso de la semana</Badge>
            <CardTitle className="mt-3 max-w-xs text-xl leading-7 text-white">Las relaciones crecen con pequeños pasos.</CardTitle>
            <CardDescription className="mt-1 text-violet-100/80">Tu próximo seguimiento puede marcar una gran diferencia.</CardDescription>
          </CardHeader>
          <CardContent className="relative">
            <div className="mb-5 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.08] p-3.5 backdrop-blur">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/15"><MessageCircle size={17} /></div><div><p className="text-xs font-semibold text-white">{todayTasks.length} tarea{todayTasks.length === 1 ? '' : 's'} para hoy</p><p className="mt-1 text-[10px] text-violet-100/75">A tu ritmo, de forma personal.</p></div>
            </div>
            <Button variant="secondary" className="w-full border-white/15 bg-white text-violet-700 hover:bg-violet-50" onClick={() => onNavigate('tasks')}>Organizar mis seguimientos <ArrowRight size={14} /></Button>
          </CardContent>
        </Card>
      </section>

      <Card className="overflow-hidden border-white/80 bg-white/90">
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-3"><div><CardTitle className="text-sm">Actividad reciente</CardTitle><CardDescription className="mt-1.5">Las conversaciones importantes, siempre a la vista</CardDescription></div><Button variant="ghost" size="sm" className="text-[10px] text-violet-600" onClick={() => onNavigate('contacts')}>Ir a contactos <ArrowRight size={13} /></Button></CardHeader>
        <CardContent className="pt-0"><ActivityList activities={data.activities.slice(0, 4)} contacts={data.contacts} /></CardContent>
      </Card>
    </div>
  );
}

function ActivityList({ activities, contacts }) {
  if (!activities.length) return <EmptyState icon={Activity} title="Sin actividad todavía" description="Agrega notas para construir un historial útil." />;
  return <div className="divide-y divide-slate-100">{activities.map((activity) => {
    const contact = contacts.find((item) => item.id === activity.contactId);
    return <div key={activity.id} className="flex items-start gap-3 py-3.5"><span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-violet-50 text-violet-500"><Activity size={14} /></span><p className="min-w-0 flex-1 text-xs leading-5 text-slate-500"><strong className="font-semibold text-slate-800">{contact?.name || 'Contacto eliminado'}</strong><span> · {activity.text}</span></p><time className="shrink-0 pt-1 text-[10px] text-slate-400">{formatActivityDate(activity.createdAt)}</time></div>;
  })}</div>;
}

function EmptyState({ icon: Icon, title, description }) {
  return <div className="grid min-h-36 place-items-center py-8 text-center"><div><span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-violet-50 text-violet-500"><Icon size={19} /></span><p className="mt-3 text-sm font-semibold text-slate-700">{title}</p><p className="mt-1 text-xs text-slate-400">{description}</p></div></div>;
}

function ContactsPage({ contacts, allContacts, query, setQuery, stageFilter, setStageFilter, onNew, onView, onEdit, onTask, onStage }) {
  return (
    <div>
      <PageHeading eyebrow="Relaciones" title="Contactos" description="Conoce a cada persona y acompáñala a su propio ritmo." action={<Button onClick={onNew}><Plus size={16} />Agregar contacto</Button>} />
      <Card className="overflow-hidden border-white/80 bg-white/90">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar contacto, correo o empresa..." className="h-10 rounded-xl border-slate-200 pl-9 text-xs" aria-label="Buscar contactos" /></div>
          <Select value={stageFilter} onValueChange={setStageFilter}><SelectTrigger className="h-10 w-full rounded-xl border-slate-200 text-xs sm:w-48"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todas las etapas</SelectItem>{stages.map((stage) => <SelectItem key={stage.id} value={stage.id}>{stage.label}</SelectItem>)}</SelectContent></Select>
        </div>
        {contacts.length ? <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50/80 text-[10px] font-bold uppercase tracking-[.09em] text-slate-400"><tr><th className="px-5 py-3.5">Contacto</th><th className="px-4 py-3.5">Interés principal</th><th className="px-4 py-3.5">Etapa</th><th className="px-4 py-3.5">Canal preferido</th><th className="px-4 py-3.5">Consentimiento</th><th className="px-4 py-3.5" /></tr></thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {contacts.map((contact, index) => <tr key={contact.id} className="group transition-colors hover:bg-violet-50/30" style={{ animation: 'fade-up .4s both', animationDelay: `${index * 35}ms` }}>
                <td className="px-5 py-3.5"><button onClick={() => onView(contact)} className="flex items-center gap-3 text-left"><Avatar name={contact.name} /><span><strong className="block font-semibold text-slate-800 group-hover:text-violet-700">{contact.name}</strong><small className="mt-1 block text-[10px] text-slate-400">{contact.email || contact.phone || 'Sin datos de contacto'}</small></span></button></td>
                <td className="max-w-[200px] truncate px-4 py-3.5 text-slate-500">{contact.interest || 'Sin definir'}</td>
                <td className="px-4 py-3.5"><Select value={contact.stage} onValueChange={(value) => onStage(contact, value)}><SelectTrigger className="h-8 w-[140px] border-0 bg-transparent px-0 shadow-none focus:ring-0"><StageBadge stage={contact.stage} /></SelectTrigger><SelectContent>{stages.map((stage) => <SelectItem key={stage.id} value={stage.id}>{stage.label}</SelectItem>)}</SelectContent></Select></td>
                <td className="px-4 py-3.5 text-slate-500">{contact.channel || 'Sin preferencia'}</td>
                <td className="px-4 py-3.5"><Badge variant={contact.consent ? 'success' : 'outline'}>{contact.consent ? <><BadgeCheck size={12} />Registrado</> : 'Pendiente'}</Badge></td>
                <td className="px-4 py-3.5"><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-violet-600" title="Ver ficha" onClick={() => onView(contact)}><ArrowUpRight size={15} /></Button><Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-violet-600" title="Crear seguimiento" onClick={() => onTask(contact)}><Plus size={15} /></Button><Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-violet-600" title="Editar contacto" onClick={() => onEdit(contact)}><Settings2 size={14} /></Button></div></td>
              </tr>)}
            </tbody>
          </table>
        </div> : <EmptyState icon={Users} title={allContacts.length ? 'No encontramos contactos' : 'Aún no tienes contactos'} description={allContacts.length ? 'Prueba con otra búsqueda o filtro.' : 'Agrega una persona para comenzar a dar seguimiento.'} />}
        <div className="border-t border-slate-100 px-5 py-3 text-[10px] text-slate-400">Mostrando {contacts.length} de {allContacts.length} contactos <span className="mx-1">·</span> Comunicación gestionada manualmente</div>
      </Card>
    </div>
  );
}

function TasksPage({ tasks, contacts, onNew, onComplete, onDelete }) {
  const ordered = tasks.slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return <div>
    <PageHeading eyebrow="Organización" title="Seguimientos" description="Pequeños pasos, conversaciones oportunas y sin automatismos." action={<Button onClick={onNew}><Plus size={16} />Nueva tarea</Button>} />
    <div className="grid gap-5 lg:grid-cols-2">
      {[
        { id: 'pending', title: 'Pendientes', icon: Clock3 },
        { id: 'done', title: 'Completadas', icon: CheckCheck }
      ].map((column) => {
        const rows = ordered.filter((task) => task.status === column.id);
        const Icon = column.icon;
        return <Card key={column.id} className="border-white/80 bg-white/80 p-4 sm:p-5"><div className="mb-4 flex items-center justify-between"><div className="flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-50 text-violet-600"><Icon size={16} /></span><h2 className="text-sm font-bold">{column.title}</h2><Badge variant="outline">{rows.length}</Badge></div></div>
          <div className="space-y-2.5">{rows.length ? rows.map((task, index) => {
            const contact = contacts.find((item) => item.id === task.contactId);
            const overdue = task.status === 'pending' && task.dueDate < localDateOffset();
            return <article key={task.id} className="animate-fade-up rounded-2xl border border-slate-100 bg-white p-4 transition hover:border-violet-100 hover:shadow-card" style={{ animationDelay: `${index * 40}ms` }}>
              <div className="flex items-start gap-3"><span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl ${overdue ? 'bg-rose-50 text-rose-500' : 'bg-slate-50 text-slate-400'}`}>{task.status === 'done' ? <Check size={15} /> : <CalendarDays size={15} />}</span><div className="min-w-0 flex-1"><h3 className="text-xs font-semibold leading-5 text-slate-800">{task.title}</h3>{task.description && <p className="mt-1 text-[11px] leading-5 text-slate-500">{task.description}</p>}<div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px]"><span className="font-medium text-violet-600">{contact?.name || 'Sin contacto asociado'}</span><span className={overdue ? 'font-semibold text-rose-500' : 'text-slate-400'}>{overdue ? 'Venció · ' : ''}{formatDate(task.dueDate, { day: 'numeric', month: 'short', year: 'numeric' })}</span></div></div><Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-slate-400 hover:text-rose-600" aria-label="Eliminar tarea" onClick={() => onDelete(task)}><Trash2 size={14} /></Button></div>
              {task.status === 'pending' && <Button variant="soft" size="sm" className="mt-3 ml-11 h-8 text-[10px]" onClick={() => onComplete(task)}><Check size={13} />Marcar completada</Button>}
            </article>;
          }) : <EmptyState icon={Icon} title="Sin tareas" description="Las tareas aparecerán aquí." />}</div>
        </Card>;
      })}
    </div>
  </div>;
}

function CoursesPage({ courses, onNew, onEdit, onDelete }) {
  return <div>
    <PageHeading eyebrow="Oferta académica" title="Cursos" description="Material de referencia para conversar sobre opciones formativas." action={<Button onClick={onNew}><Plus size={16} />Agregar curso</Button>} />
    {courses.length ? <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{courses.map((course, index) => <Card key={course.id} className="animate-fade-up group relative overflow-hidden border-white/80 bg-white/90 transition-all duration-300 hover:-translate-y-1 hover:shadow-float" style={{ animationDelay: `${index * 50}ms` }}>
      <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-violet-50 opacity-0 blur-3xl transition group-hover:opacity-80" />
      <CardHeader className="relative flex-row items-start justify-between space-y-0 pb-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700"><BookOpen size={19} /></span><div className="flex gap-1"><Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-violet-600" onClick={() => onEdit(course)} aria-label="Editar curso"><Settings2 size={14} /></Button><Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-rose-600" onClick={() => onDelete(course)} aria-label="Eliminar curso"><Trash2 size={14} /></Button></div></CardHeader>
      <CardContent className="relative"><Badge variant="secondary">{course.level}</Badge><CardTitle className="mt-3 text-base leading-6">{course.title}</CardTitle><p className="mt-2 min-h-10 text-xs leading-5 text-slate-500">{course.description}</p><div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-[10px] text-slate-500"><span className="inline-flex items-center gap-1.5"><Clock3 size={13} className="text-violet-500" />{course.duration}</span><span>{course.modality}</span></div><div className="mt-3 flex items-center justify-between"><span className="text-[10px] text-slate-400">Inversión</span><strong className="text-sm font-bold text-slate-800">{course.price}</strong></div></CardContent>
    </Card>)}</div> : <Card><EmptyState icon={BookOpen} title="Tu catálogo está vacío" description="Agrega cursos para compartir información en tus conversaciones." /></Card>}
  </div>;
}

function TemplatesPage({ templates, onNew, onEdit, onDelete, onCopy }) {
  return <div>
    <PageHeading eyebrow="Comunicación personal" title="Plantillas" description="Textos de apoyo que puedes personalizar y enviar manualmente." action={<Button onClick={onNew}><Plus size={16} />Nueva plantilla</Button>} />
    <div className="mb-5 flex items-start gap-3 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50/90 to-indigo-50/70 px-4 py-3.5 text-xs leading-5 text-violet-900"><ShieldCheck size={17} className="mt-0.5 shrink-0 text-violet-600" /><p><strong className="font-semibold">Siempre bajo tu control.</strong> Las plantillas no envían mensajes. Personaliza el texto y contacta solo por un canal con consentimiento vigente.</p></div>
    {templates.length ? <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{templates.map((template, index) => <Card key={template.id} className="animate-fade-up overflow-hidden border-white/80 bg-white/90 transition-all duration-300 hover:-translate-y-1 hover:shadow-float" style={{ animationDelay: `${index * 55}ms` }}>
      <CardHeader className="flex-row items-start justify-between space-y-0 pb-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-violet-700"><Mail size={18} /></span><div className="flex gap-1"><Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-violet-600" onClick={() => onEdit(template)} aria-label="Editar plantilla"><Settings2 size={14} /></Button><Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-rose-600" onClick={() => onDelete(template)} aria-label="Eliminar plantilla"><Trash2 size={14} /></Button></div></CardHeader>
      <CardContent><CardTitle className="text-sm">{template.title}</CardTitle><div className="mt-3 min-h-[116px] rounded-2xl border border-violet-100/80 bg-gradient-to-br from-violet-50/70 to-slate-50 p-3.5 text-xs leading-6 text-slate-600 selection:bg-violet-200">{template.body}</div><div className="mt-3 flex flex-wrap gap-2"><Badge variant="secondary">{template.channel}</Badge><Badge variant="outline">{template.purpose}</Badge></div><Button variant="secondary" className="mt-4 w-full text-xs" onClick={() => onCopy(template)}><Copy size={14} />Copiar para personalizar</Button></CardContent>
    </Card>)}</div> : <Card><EmptyState icon={Mail} title="Sin plantillas todavía" description="Crea textos reutilizables para tus conversaciones individuales." /></Card>}
  </div>;
}

const formConfig = {
  contact: {
    title: 'contacto', subtitle: 'Registra solo los datos necesarios para un seguimiento respetuoso.',
    fields: [
      { name: 'name', label: 'Nombre completo', required: true, placeholder: 'Ej. Ana García' },
      { name: 'company', label: 'Empresa o actividad', placeholder: 'Ej. Estudio creativo' },
      { name: 'email', label: 'Correo electrónico', type: 'email', placeholder: 'nombre@correo.mx' },
      { name: 'phone', label: 'Teléfono', type: 'tel', placeholder: '55 1234 5678' },
      { name: 'interest', label: 'Curso de interés', type: 'select', optionsFrom: 'courses', placeholder: 'Por definir' },
      { name: 'stage', label: 'Etapa comercial', type: 'select', options: stages.map((stage) => [stage.id, stage.label]) },
      { name: 'source', label: 'Origen', placeholder: 'Sitio web, evento...' },
      { name: 'channel', label: 'Canal preferido', type: 'select', options: [['none', 'Sin preferencia'], ...channels.map((channel) => [channel, channel])] },
      { name: 'consent', label: 'La persona dio su consentimiento para recibir seguimiento por el canal elegido.', type: 'checkbox', full: true, help: 'Registra consentimiento únicamente cuando la persona lo haya otorgado. Si lo retira, desmarca esta opción.' },
      { name: 'consentDate', label: 'Fecha del consentimiento', type: 'date' }
    ]
  },
  task: {
    title: 'seguimiento', subtitle: 'Programa una tarea para dar continuidad personalmente.',
    fields: [
      { name: 'title', label: 'Tarea', required: true, full: true, placeholder: 'Ej. Llamar para resolver dudas' },
      { name: 'contactId', label: 'Contacto', type: 'select', optionsFrom: 'contacts', placeholder: 'Sin contacto asociado' },
      { name: 'dueDate', label: 'Fecha de seguimiento', type: 'date', required: true },
      { name: 'description', label: 'Notas', type: 'textarea', full: true, placeholder: 'Contexto útil para la conversación' }
    ]
  },
  course: {
    title: 'curso', subtitle: 'Mantén actualizado el catálogo que usas en tus conversaciones.',
    fields: [
      { name: 'title', label: 'Nombre del curso', required: true, full: true },
      { name: 'level', label: 'Nivel', placeholder: 'Ej. Principiante' },
      { name: 'duration', label: 'Duración', placeholder: 'Ej. 6 semanas' },
      { name: 'modality', label: 'Modalidad', placeholder: 'Ej. En línea' },
      { name: 'price', label: 'Precio', placeholder: 'Ej. MXN $4,800' },
      { name: 'description', label: 'Descripción', type: 'textarea', full: true }
    ]
  },
  template: {
    title: 'plantilla', subtitle: 'Escribe un texto de apoyo para personalizar antes de cada envío.',
    fields: [
      { name: 'title', label: 'Nombre', required: true, placeholder: 'Ej. Primer contacto' },
      { name: 'purpose', label: 'Propósito', placeholder: 'Ej. Bienvenida' },
      { name: 'channel', label: 'Canal sugerido', type: 'select', options: channels.map((channel) => [channel, channel]) },
      { name: 'body', label: 'Mensaje', type: 'textarea', required: true, full: true, placeholder: 'Usa {{nombre}} o {{curso}} como referencias editables', help: 'Las referencias entre llaves son editables; personaliza el mensaje antes de enviarlo.' }
    ]
  }
};

function defaultValues(type, item) {
  const initial = {
    contact: { name: '', email: '', phone: '', company: '', interest: '', stage: 'nuevo', source: '', channel: 'none', consent: false, consentDate: '' },
    task: { title: '', contactId: 'none', dueDate: localDateOffset(1), description: '' },
    course: { title: '', level: '', duration: '', modality: '', price: '', description: '' },
    template: { title: '', purpose: '', channel: channels[0], body: '' }
  }[type];
  if (item) return { ...initial, ...item, channel: item.channel || initial.channel };
  return initial;
}

function FormDialog({ type, item, contacts, courses, onOpenChange, onSave }) {
  const config = formConfig[type];
  const [values, setValues] = useState(() => defaultValues(type, item));
  const update = (name, value) => setValues((current) => ({ ...current, [name]: value }));

  const renderField = (field) => {
    const value = values[field.name] ?? '';
    const className = field.full ? 'sm:col-span-2' : '';
    const options = field.optionsFrom === 'courses'
      ? [...courses.map((course) => [course.title, course.title]), ...(values.interest && !courses.some((course) => course.title === values.interest) ? [[values.interest, values.interest]] : [])]
      : field.optionsFrom === 'contacts'
        ? [['none', 'Sin contacto asociado'], ...contacts.map((contact) => [contact.id, contact.name])]
        : field.options;
    return <div key={field.name} className={className}>
      {field.type === 'checkbox' ? <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 p-3.5"><input type="checkbox" checked={Boolean(value)} onChange={(event) => update(field.name, event.target.checked)} className="mt-0.5 h-4 w-4 accent-violet-600" /><span><span className="block text-xs font-medium leading-5 text-slate-700">{field.label}</span>{field.help && <span className="mt-1 block text-[10px] leading-4 text-slate-400">{field.help}</span>}</span></label>
        : <label className="block space-y-1.5"><span className="text-[11px] font-semibold text-slate-600">{field.label}{field.required && <span className="ml-1 text-rose-500">*</span>}</span>
          {field.type === 'select'
            ? <select required={field.required} value={value} onChange={(event) => update(field.name, event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none transition focus:border-violet-300 focus:ring-2 focus:ring-violet-100"><option value="">{field.placeholder || 'Selecciona una opción'}</option>{options?.map(([key, label]) => <option key={key || 'empty'} value={key}>{label}</option>)}</select>
            : field.type === 'textarea'
              ? <Textarea required={field.required} value={value} onChange={(event) => update(field.name, event.target.value)} placeholder={field.placeholder} maxLength={field.name === 'body' ? 1500 : 1000} />
              : <Input required={field.required} type={field.type || 'text'} value={value} onChange={(event) => update(field.name, event.target.value)} placeholder={field.placeholder} maxLength={field.name === 'email' ? 150 : 120} />}
          {field.help && <span className="block text-[10px] leading-4 text-slate-400">{field.help}</span>}
        </label>}
    </div>;
  };

  return <Dialog open onOpenChange={onOpenChange}><DialogContent className="sm:max-w-[600px]">
    <DialogHeader><DialogTitle>{item ? 'Editar' : 'Nuevo'} {config.title}</DialogTitle><DialogDescription>{config.subtitle}</DialogDescription></DialogHeader>
    <form onSubmit={(event) => { event.preventDefault(); onSave(values); }} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">{config.fields.map(renderField)}</div>
      <DialogFooter><Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>Cancelar</Button><Button type="submit">{item ? 'Guardar cambios' : `Crear ${config.title}`}</Button></DialogFooter>
    </form>
  </DialogContent></Dialog>;
}

function ContactDialog({ contact, activities, onOpenChange, onEdit, onDelete, onTask, onSaveNote }) {
  const [note, setNote] = useState('');
  return <Dialog open onOpenChange={onOpenChange}><DialogContent className="sm:max-w-[700px]">
    <DialogHeader><DialogTitle>{contact.name}</DialogTitle><DialogDescription>{stageFor(contact.stage).label} · Agregado {formatDate(contact.createdAt, { day: 'numeric', month: 'long', year: 'numeric' })}</DialogDescription></DialogHeader>
    <div className="grid gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2">
      <DetailItem label="Correo electrónico" value={contact.email || 'No registrado'} /><DetailItem label="Teléfono" value={contact.phone || 'No registrado'} />
      <DetailItem label="Empresa o actividad" value={contact.company || 'No registrada'} /><DetailItem label="Curso de interés" value={contact.interest || 'Por definir'} />
      <DetailItem label="Canal preferido" value={contact.channel || 'Sin preferencia'} /><DetailItem label="Origen" value={contact.source || 'No registrado'} />
      <div className="sm:col-span-2"><DetailItem label="Consentimiento y preferencias" value={contact.consent ? `Registrado${contact.consentDate ? ` el ${formatDate(contact.consentDate, { day: 'numeric', month: 'long', year: 'numeric' })}` : ' (sin fecha)'}` : 'No registrado. Confirma la preferencia antes de contactar.'} /></div>
    </div>
    <div className="flex items-center justify-between pt-1"><h3 className="text-xs font-bold">Notas e historial <span className="ml-1 text-slate-400">({activities.length})</span></h3><Button variant="soft" size="sm" onClick={onTask}><Plus size={13} />Nueva tarea</Button></div>
    <form onSubmit={(event) => { event.preventDefault(); if (!note.trim()) return; if (onSaveNote(contact.id, note.trim())) setNote(''); }} className="flex items-end gap-2"><Textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Agrega una nota de tu conversación..." maxLength={1000} className="min-h-[65px] text-xs" /><Button type="submit" className="shrink-0"><Plus size={14} /><span className="hidden sm:inline">Guardar nota</span></Button></form>
    <div className="max-h-52 space-y-0 overflow-y-auto border-l border-violet-100 pl-4">{activities.length ? activities.map((activity) => <div key={activity.id} className="relative border-b border-slate-100 py-3 last:border-0"><span className="absolute -left-[21px] top-4 h-2.5 w-2.5 rounded-full border-2 border-white bg-violet-400 ring-1 ring-violet-200" /><p className="text-xs leading-5 text-slate-600">{activity.text}</p><time className="mt-1 block text-[10px] text-slate-400">{formatActivityDate(activity.createdAt)}</time></div>) : <p className="py-4 text-xs text-slate-400">Aún no hay notas ni actividad registrada.</p>}</div>
    <div className="flex flex-col-reverse justify-between gap-2 border-t border-slate-100 pt-4 sm:flex-row"><Button variant="destructive" size="sm" onClick={onDelete}><Trash2 size={13} />Eliminar contacto</Button><div className="flex justify-end gap-2"><Button variant="secondary" size="sm" onClick={() => onOpenChange(false)}>Cerrar</Button><Button size="sm" onClick={onEdit}><Settings2 size={13} />Editar contacto</Button></div></div>
  </DialogContent></Dialog>;
}

function DetailItem({ label, value }) {
  return <div><small className="block text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</small><strong className="mt-1 block break-words text-xs font-medium text-slate-700">{value}</strong></div>;
}

export default App;
