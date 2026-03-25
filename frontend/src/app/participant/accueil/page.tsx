'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, MapPin, Search, SlidersHorizontal, Users, X, ChevronDown } from 'lucide-react';
import Header from '@/components/Participant/Header';


interface Event {
  event_id: number;
  event_name: string;
  event_description: string;
  event_date_start: string;
  event_date_end: string;
  event_place: string;
  event_max_regist_number: number;   
  registration_date_end: string;
  registeredCount: number;           
}

function getEventStatus(event: Event): 'open' | 'closed' | 'full' {
  const now = new Date();
  const registrationEnd = new Date(event.registration_date_end);
  const isFull = event.event_max_regist_number !== -1 &&
                 event.registeredCount >= event.event_max_regist_number;
  if (isFull) return 'full';
  if (now > registrationEnd) return 'closed';
  return 'open';
}


const MOCK_EVENTS: Event[] = [
  { event_id: 1, event_name: 'Conférence IA & Société',  event_description: "Une journée d'exploration sur l'impact de l'intelligence artificielle dans notre quotidien.", event_date_start: '2026-03-23', event_date_end: '2026-03-24', event_place: 'Lyon',     event_max_regist_number: 100, registration_date_end: '2026-03-30', registeredCount: 25},
  { event_id: 2, event_name: 'Workshop Design Thinking', event_description: "Apprenez les méthodes du design thinking pour innover et résoudre des problèmes complexes.", event_date_start: '2026-03-28', event_date_end: '2026-03-28', event_place: 'Paris',    event_max_regist_number: 30,  registration_date_end: '2026-03-25', registeredCount: 18 },
  { event_id: 3, event_name: 'Hackathon Green Tech',     event_description: "48h pour imaginer des solutions technologiques durables.", event_date_start: '2026-04-05', event_date_end: '2026-04-07', event_place: 'Lyon',     event_max_regist_number: 30,  registration_date_end: '2026-04-01', registeredCount: 30},
  { event_id: 4, event_name: 'Meetup Développeurs Web',  event_description: "Retrouvez la communauté des devs web lyonnais pour des talks et du networking.", event_date_start: '2026-04-10', event_date_end: '2026-04-10', event_place: 'Lyon',     event_max_regist_number: 80,  registration_date_end: '2026-04-08', registeredCount: 42},
  { event_id: 5, event_name: 'Forum Emploi Numérique',   event_description: "Rencontrez les recruteurs des meilleures entreprises tech de la région.", event_date_start: '2026-04-15', event_date_end: '2026-04-16', event_place: 'Grenoble', event_max_regist_number: 200, registration_date_end: '2026-04-12', registeredCount: 60},
  { event_id: 6, event_name: 'Atelier Cybersécurité',    event_description: "Initiation aux bonnes pratiques de sécurité informatique.gggggg gggggggg gggggggggggg gggggggg gggg ggg gggggggg ggggggggg gggggggggggg gggggggggggggg ggggggggggggg gggggggggggggggggggg gggggggggggggggg gggggggggggggg gggggggggg ggggggg gggggggggggggg gggggggg ggggggg ggggggggg ggggggggggggggggg gggggggggg ggggggggggg gggggggg gggggggggg ggggggggggggggggggggggggggggggggggggggg", event_date_start: '2026-04-22', event_date_end: '2026-04-22', event_place: 'Paris',    event_max_regist_number: 25,  registration_date_end: '2026-03-01', registeredCount: 12},
];

const LOCATIONS = ['Toutes les villes', 'Lyon', 'Paris', 'Grenoble'];
const STATUS_OPTIONS = [
  { value: 'all',    label: 'Tous les statuts' },
  { value: 'open',   label: 'Inscriptions ouvertes' },
  { value: 'closed', label: 'Inscriptions fermées' },
  { value: 'full',   label: 'Complet' },
];

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    .replace(/^\w/, c => c.toUpperCase());
}

function getStatusStyle(status: 'open' | 'closed' | 'full') {
  switch (status) {
    case 'open':   return { bg: 'bg-blue-50',   text: 'text-blue-600',   dot: 'bg-blue-500',   label: 'Ouvert' };
    case 'closed': return { bg: 'bg-gray-100',  text: 'text-gray-500',   dot: 'bg-gray-400',   label: 'Fermé' };
    case 'full':   return { bg: 'bg-orange-50', text: 'text-orange-500', dot: 'bg-orange-400', label: 'Complet' };
  }
}


function EventCard({ event }: { event: Event }) {
  const router = useRouter();
  const status = getEventStatus(event);
  const pct = event.event_max_regist_number === -1 ? 0
    : Math.round((event.registeredCount / event.event_max_regist_number) * 100);
  const st = getStatusStyle(status);
  const sameDay = event.event_date_start === event.event_date_end;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col gap-3 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-gray-900 text-sm leading-snug mt-0.5">{event.event_name}</h3>
        </div>
        <span className={`flex-shrink-0 flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${st.bg} ${st.text}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />{st.label}
        </span>
      </div>

      <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{event.event_description}</p>

      <div className="flex flex-col gap-1 text-xs text-gray-600">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-gray-600 flex-shrink-0" />
          <span>{formatDate(event.event_date_start)}{!sameDay && <span className="text-gray-600"> · {formatDate(event.event_date_end)}</span>}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
          <span>{event.event_place}</span>
        </div>
      </div>

      {event.event_max_regist_number !== -1 && (
        <div>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-1 text-[10px] font-semibold text-blue-600">
              <Users className="w-3 h-3" />
              <span>{event.registeredCount}/{event.event_max_regist_number} places</span>
            </div>
            <span className="text-[10px] text-gray-400">{pct}%</span>
          </div>
          <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-500 ${pct >= 100 ? 'bg-orange-400' : pct >= 75 ? 'bg-yellow-400' : 'bg-blue-500'}`}
              style={{ width: `${Math.min(pct, 100)}%` }} />
          </div>
        </div>
      )}

      <button
        disabled={status === 'closed'}
        onClick={() => router.push(`/participant/DetailsEvent/${event.event_id}`)}
        style={status !== 'closed' ? { background: 'linear-gradient(to right, #00B8DB, #2B7FFF)' } : {}}
        className={`w-full py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer
          ${status === 'closed' ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'text-white hover:opacity-90 active:scale-[0.98]'}`}
      >
        {status === 'closed' ? 'Inscriptions fermées' : 'Plus de détails'}
      </button>
    </div>
  );
}

interface Filters { location: string; dateFrom: string; dateTo: string; status: string; }

function FilterPanel({ filters, onChange, onReset }: { filters: Filters; onChange: (f: Filters) => void; onReset: () => void; }) {
  const hasActive = filters.location !== 'Toutes les villes' || filters.dateFrom || filters.dateTo || filters.status !== 'all';
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-gray-800 text-xs">Filtres</span>
        {hasActive && (
          <button onClick={onReset} className="flex items-center gap-1 text-[10px] text-blue-500 hover:text-blue-700 cursor-pointer">
            <X className="w-3 h-3" /> Réinitialiser
          </button>
        )}
      </div>
      <div>
        <label className="block text-[10px] font-medium text-gray-500 mb-1">Lieu</label>
        <div className="relative">
          <select value={filters.location} onChange={e => onChange({ ...filters, location: e.target.value })}
            className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 pr-6 focus:outline-none focus:ring-2 focus:ring-blue-300 cursor-pointer">
            {LOCATIONS.map(l => <option key={l}>{l}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
        </div>
      </div>
      <div>
        <label className="block text-[10px] font-medium text-gray-500 mb-1">Date de début</label>
        <input type="date" value={filters.dateFrom} onChange={e => onChange({ ...filters, dateFrom: e.target.value })}
          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300" />
      </div>
      <div>
        <label className="block text-[10px] font-medium text-gray-500 mb-1">Date de fin</label>
        <input type="date" value={filters.dateTo} onChange={e => onChange({ ...filters, dateTo: e.target.value })}
          className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-300" />
      </div>
      <div>
        <label className="block text-[10px] font-medium text-gray-500 mb-1">Statut</label>
        <div className="flex flex-col gap-1">
          {STATUS_OPTIONS.map(opt => (
            <label key={opt.value} className="flex items-center gap-2 cursor-pointer group">
              <input type="radio" name="status" value={opt.value} checked={filters.status === opt.value}
                onChange={() => onChange({ ...filters, status: opt.value })} className="accent-blue-500" />
              <span className="text-xs text-gray-600 group-hover:text-gray-900">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

const DEFAULT_FILTERS: Filters = { location: 'Toutes les villes', dateFrom: '', dateTo: '', status: 'all' };

export default function EventListPage() {
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  const filtered = useMemo(() => MOCK_EVENTS.filter(ev => {
    const status = getEventStatus(ev);
    const q = search.toLowerCase();
    if (q && !ev.event_name.toLowerCase().includes(q) && !ev.event_description.toLowerCase().includes(q) && !ev.event_place.toLowerCase().includes(q)) return false;
    if (filters.location !== 'Toutes les villes' && ev.event_place !== filters.location) return false;
    if (filters.dateFrom && ev.event_date_start < filters.dateFrom) return false;
    if (filters.dateTo && ev.event_date_end > filters.dateTo) return false;
    if (filters.status !== 'all' && status !== filters.status) return false;
    return true;
  }), [search, filters]);

  const activeFilterCount = [filters.location !== 'Toutes les villes', !!filters.dateFrom, !!filters.dateTo, filters.status !== 'all'].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#EDFBFF]">
      <Header />

      <section className="text-center px-6 pt-8 pb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 leading-tight max-w-xl mx-auto">
          Découvrez et participez aux<br />
          <span className="text-blue-500">événements qui vous intéressent !</span>
        </h1>
        <div className="mt-5 max-w-xl mx-auto flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Recherchez un événement..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-white rounded-xl border border-gray-200 shadow-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-300 text-xs" />
          </div>
          <button onClick={() => setShowFilters(v => !v)}
            style={showFilters || activeFilterCount > 0 ? { background: 'linear-gradient(to right, #00B8DB, #2B7FFF)' } : {}}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl border shadow-sm text-xs font-medium transition-all cursor-pointer
              ${showFilters || activeFilterCount > 0 ? 'text-white border-transparent' : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'}`}>
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filtres
            {activeFilterCount > 0 && (
              <span className="bg-white text-blue-600 text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">{activeFilterCount}</span>
            )}
          </button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 pb-10 flex gap-4 items-start">
        {showFilters && (
          <aside className="w-52 flex-shrink-0 sticky top-14">
            <FilterPanel filters={filters} onChange={setFilters} onReset={() => setFilters(DEFAULT_FILTERS)} />
          </aside>
        )}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-gray-500">
              <span className="font-semibold text-gray-800">{filtered.length}</span> événement{filtered.length !== 1 ? 's' : ''} trouvé{filtered.length !== 1 ? 's' : ''}
            </p>
            {(search || activeFilterCount > 0) && (
              <button onClick={() => { setSearch(''); setFilters(DEFAULT_FILTERS); }}
                className="text-[10px] text-blue-500 hover:text-blue-700 flex items-center gap-1 cursor-pointer">
                <X className="w-3 h-3" /> Effacer tout
              </button>
            )}
          </div>
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Search className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p className="text-sm font-medium">Aucun événement trouvé</p>
              <p className="text-xs mt-1">Essayez de modifier vos critères de recherche</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map(ev => <EventCard key={ev.event_id} event={ev} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}