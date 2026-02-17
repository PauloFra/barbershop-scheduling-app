import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Scissors,
  CalendarPlus,
  Users2,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Star,
  Clock,
  Phone,
  Search,
  ArrowRight,
} from 'lucide-react';
import { useBarbers } from '../hooks/useBarbers';
import { useServices } from '../hooks/useServices';
import { getServiceEmoji } from '../lib/services';
import { formatCurrency, formatPhone } from '../lib/utils';
import { getAppointmentsByPhone } from '../api/appointments.api';
import { AppointmentCard } from '../components/appointments/AppointmentCard';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import type { Appointment } from '../api/appointments.api';

// ── Hero Banner ────────────────────────────────────────────────────────────────

const SLIDES = [
  {
    tag: 'Barbearia Premium',
    title: 'MARQUE SEU\nHORÁRIO AGORA',
    subtitle: 'Excelência em corte masculino. Agende online em segundos.',
    cta: 'Agendar agora',
    href: '/book',
    accent: 'from-amber-950/60 to-transparent',
    Icon: Scissors,
  },
  {
    tag: 'Nossa Equipe',
    title: 'PROFISSIONAIS\nESPECIALISTAS',
    subtitle: 'Barbeiros apaixonados pelo que fazem, prontos para te atender.',
    cta: 'Conheça a equipe',
    href: '#equipe',
    accent: 'from-zinc-950/80 to-transparent',
    Icon: Users2,
  },
  {
    tag: 'Localização',
    title: 'VENHA NOS\nVISITAR',
    subtitle: 'Estamos esperando por você. Atendimento personalizado garantido.',
    cta: 'Ver localização',
    href: '#localizacao',
    accent: 'from-gray-900/80 to-transparent',
    Icon: MapPin,
  },
] as const;

function HeroBanner() {
  const [current, setCurrent] = useState(0);
  const [fading, setFading] = useState(false);
  const navigate = useNavigate();

  function go(idx: number) {
    setFading(true);
    setTimeout(() => {
      setCurrent(((idx % SLIDES.length) + SLIDES.length) % SLIDES.length);
      setFading(false);
    }, 220);
  }

  useEffect(() => {
    const t = setInterval(() => go(current + 1), 5000);
    return () => clearInterval(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  const slide = SLIDES[current];
  const { Icon } = slide;

  function handleCta() {
    if (slide.href.startsWith('#')) {
      document.querySelector(slide.href)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(slide.href);
    }
  }

  return (
    <div className="relative h-[480px] sm:h-[540px] overflow-hidden bg-gray-950">
      {/* Pattern texture */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg,#f59e0b 0,#f59e0b 1px,transparent 0,transparent 50%)',
          backgroundSize: '22px 22px',
        }}
      />
      {/* Gradient */}
      <div className={`absolute inset-0 bg-gradient-to-r ${slide.accent} transition-opacity duration-500`} />
      {/* Big icon watermark */}
      <div className="absolute right-[-40px] top-1/2 -translate-y-1/2 opacity-[0.035] pointer-events-none select-none">
        <Icon size={460} strokeWidth={0.4} />
      </div>

      {/* Content */}
      <div
        className={`relative z-10 h-full max-w-6xl mx-auto px-6 flex flex-col justify-center transition-all duration-220 ${
          fading ? 'opacity-0 translate-y-3' : 'opacity-100 translate-y-0'
        }`}
      >
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 bg-amber-500 rounded-md flex items-center justify-center">
            <Icon size={13} className="text-gray-950" />
          </div>
          <span className="text-amber-400 text-xs font-bold uppercase tracking-[0.18em]">
            {slide.tag}
          </span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-white leading-none tracking-tight whitespace-pre-line mb-4">
          {slide.title}
        </h1>

        <div className="w-14 h-1 bg-amber-500 rounded-full mb-5" />

        <p className="text-gray-400 text-sm sm:text-base max-w-md mb-8 leading-relaxed">
          {slide.subtitle}
        </p>

        <button
          onClick={handleCta}
          className="flex items-center gap-2 self-start bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-gray-950 font-bold px-6 py-3 rounded-xl transition-colors text-sm sm:text-base"
        >
          {slide.cta}
          <ArrowRight size={16} />
        </button>
      </div>

      {/* Arrows */}
      <button
        onClick={() => go(current - 1)}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 bg-black/40 hover:bg-black/60 rounded-full flex items-center justify-center text-gray-300 hover:text-white transition-colors"
        aria-label="Anterior"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        onClick={() => go(current + 1)}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 bg-black/40 hover:bg-black/60 rounded-full flex items-center justify-center text-gray-300 hover:text-white transition-colors"
        aria-label="Próximo"
      >
        <ChevronRight size={18} />
      </button>

      {/* Bottom gradient — ensures dots readability and separates from CTA cards overlap */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/50 to-transparent pointer-events-none z-10" />

      {/* Dots — positioned above the CTA cards overlap zone (-mt-8 = 32px) */}
      <div className="absolute bottom-14 left-0 right-0 z-20 flex justify-center gap-2 items-center">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            aria-label={`Slide ${i + 1}`}
            className={`rounded-full transition-all duration-300 ${
              i === current ? 'w-6 h-2 bg-amber-500' : 'w-2 h-2 bg-gray-500/70 hover:bg-gray-400'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

// ── CTA Cards ─────────────────────────────────────────────────────────────────

function CtaCards() {
  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="max-w-6xl mx-auto px-4 -mt-8 relative z-10">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/book"
          className="bg-amber-500 hover:bg-amber-400 active:bg-amber-600 transition-colors rounded-2xl p-5 flex items-center gap-4 shadow-xl shadow-amber-500/20"
        >
          <div className="w-12 h-12 bg-black/15 rounded-xl flex items-center justify-center flex-shrink-0">
            <CalendarPlus size={24} className="text-gray-950" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-gray-950 text-base">Agendar</p>
            <p className="text-xs text-gray-900/60 mt-0.5">Marque seu horário agora</p>
          </div>
          <ArrowRight size={18} className="text-gray-950/50 flex-shrink-0" />
        </Link>

        <button
          onClick={() => scrollTo('equipe')}
          className="bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 transition-colors rounded-2xl p-5 flex items-center gap-4 text-left shadow-lg"
        >
          <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <Users2 size={24} className="text-amber-400" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-white text-base">Profissionais</p>
            <p className="text-xs text-gray-500 mt-0.5">Conheça nossa equipe</p>
          </div>
          <ArrowRight size={18} className="text-gray-600 flex-shrink-0" />
        </button>

        <button
          onClick={() => scrollTo('localizacao')}
          className="bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 transition-colors rounded-2xl p-5 flex items-center gap-4 text-left shadow-lg"
        >
          <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <MapPin size={24} className="text-amber-400" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-white text-base">Localização</p>
            <p className="text-xs text-gray-500 mt-0.5">Como chegar até nós</p>
          </div>
          <ArrowRight size={18} className="text-gray-600 flex-shrink-0" />
        </button>
      </div>
    </div>
  );
}

// ── Services ──────────────────────────────────────────────────────────────────

function ServicesSection() {
  const { data: services, isLoading } = useServices();

  return (
    <section className="max-w-6xl mx-auto px-4 py-16">
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">O que oferecemos</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Nossos Serviços</h2>
        </div>
        <Link
          to="/book"
          className="hidden sm:flex items-center gap-1.5 text-sm text-amber-400 hover:text-amber-300 font-medium transition-colors"
        >
          Agendar <ArrowRight size={14} />
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8"><Spinner /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services?.filter((s) => s.isActive).map((s) => (
            <Link
              key={s.key}
              to="/book"
              className="bg-gray-900 border border-gray-800 hover:border-amber-500/40 hover:bg-gray-800/70 rounded-2xl p-5 transition-all duration-200 group"
            >
              <div className="text-4xl mb-4">{getServiceEmoji(s.key)}</div>
              <p className="font-bold text-white text-lg group-hover:text-amber-400 transition-colors">{s.name}</p>
              {s.description && (
                <p className="text-gray-500 text-sm mt-1 line-clamp-2">{s.description}</p>
              )}
              <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-800">
                <div className="flex items-center gap-1.5 text-gray-500 text-sm">
                  <Clock size={13} />
                  <span>{s.durationMinutes} min</span>
                </div>
                <span className="text-amber-400 font-bold text-xl">{formatCurrency(s.price)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

// ── Team ──────────────────────────────────────────────────────────────────────

function TeamSection() {
  const { data: barbers, isLoading } = useBarbers();

  return (
    <section id="equipe" className="bg-gray-900/40 border-y border-gray-800">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <p className="text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">Quem vai te atender</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Nossa Equipe</h2>
          <p className="text-gray-500 mt-2 text-sm max-w-md mx-auto">
            Profissionais experientes e apaixonados pelo que fazem, prontos para transformar seu visual.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : !barbers?.length ? (
          <div className="text-center py-10">
            <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Users2 size={28} className="text-gray-600" />
            </div>
            <p className="text-gray-500 text-sm">Equipe em breve. Aguarde!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {barbers.map((barber) => (
              <div
                key={barber.id}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex flex-col items-center text-center hover:border-amber-500/20 transition-colors"
              >
                {barber.avatarUrl ? (
                  <img
                    src={barber.avatarUrl}
                    alt={barber.name}
                    className="w-20 h-20 rounded-full object-cover mb-4 ring-2 ring-amber-500/30"
                  />
                ) : (
                  <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-amber-700 rounded-full flex items-center justify-center mb-4 ring-2 ring-amber-500/20">
                    <span className="text-gray-950 font-black text-2xl">{barber.name.charAt(0)}</span>
                  </div>
                )}
                <p className="font-bold text-white text-lg">{barber.name}</p>
                {barber.bio && (
                  <p className="text-gray-500 text-sm mt-1.5 line-clamp-2">{barber.bio}</p>
                )}
                <div className="flex items-center gap-0.5 text-amber-400 mt-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={13} fill="currentColor" />
                  ))}
                </div>
                <Link
                  to="/book"
                  className="mt-5 w-full text-center text-sm font-semibold bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-500/50 text-amber-400 px-4 py-2.5 rounded-xl transition-colors"
                >
                  Agendar com {barber.name.split(' ')[0]}
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ── Location ──────────────────────────────────────────────────────────────────

function LocationSection() {
  return (
    <section id="localizacao" className="max-w-6xl mx-auto px-4 py-16">
      <div className="text-center mb-8">
        <p className="text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">Onde estamos</p>
        <h2 className="text-2xl sm:text-3xl font-bold text-white">Localização</h2>
        <p className="text-gray-500 mt-2 text-sm">Venha nos visitar. Estamos esperando por você.</p>
      </div>

      <div className="rounded-2xl overflow-hidden border border-gray-800 shadow-2xl mb-6">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3657.197538978967!2d-46.654380584481!3d-23.56137838468305!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce59c8da0aa315%3A0xd59f9431f2c9776a!2sAv.%20Paulista%2C%20S%C3%A3o%20Paulo%20-%20SP!5e0!3m2!1spt-BR!2sbr!4v1699999999999!5m2!1spt-BR!2sbr"
          width="100%"
          height="380"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Localização da Barbearia"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: MapPin, label: 'Endereço', value: 'Av. Paulista, 1000\nSão Paulo - SP' },
          { icon: Clock, label: 'Horário', value: 'Seg–Sáb: 08:00–19:00\nDomingo: Fechado' },
          { icon: Phone, label: 'Contato', value: '(11) 99999-8888' },
        ].map((item) => (
          <div key={item.label} className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex items-start gap-3">
            <div className="w-9 h-9 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
              <item.icon size={16} className="text-amber-400" />
            </div>
            <div>
              <p className="text-xs text-gray-600 uppercase tracking-wider mb-1">{item.label}</p>
              <p className="text-sm text-gray-300 whitespace-pre-line leading-relaxed">{item.value}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── My Appointments (phone lookup) ────────────────────────────────────────────

function AppointmentsSection() {
  const [phone, setPhone] = useState('');
  const [appointments, setAppointments] = useState<Appointment[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const phoneDigits = phone.replace(/\D/g, '');

  async function handleSearch() {
    if (phoneDigits.length < 10) return;
    setLoading(true);
    setSearched(false);
    try {
      const data = await getAppointmentsByPhone(phoneDigits);
      setAppointments(data);
      setSearched(true);
    } catch {
      setAppointments([]);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-gray-900/40 border-t border-gray-800">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="max-w-lg mx-auto">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Clock size={22} className="text-amber-400" />
            </div>
            <p className="text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">Rápido e fácil</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Meus Agendamentos</h2>
            <p className="text-gray-500 mt-2 text-sm leading-relaxed">
              Consulte seus agendamentos com apenas o número de celular — sem precisar criar uma conta.
            </p>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <label className="text-xs text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Phone size={11} /> Número de celular
            </label>
            <div className="flex gap-2">
              <input
                value={phone}
                onChange={(e) => setPhone(formatPhone(e.target.value))}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="(11) 99999-8888"
                type="tel"
                className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <Button
                onClick={handleSearch}
                loading={loading}
                disabled={phoneDigits.length < 10}
                className="px-4 flex items-center gap-2"
              >
                <Search size={16} />
                Buscar
              </Button>
            </div>
          </div>

          {loading && (
            <div className="flex justify-center py-8"><Spinner /></div>
          )}

          {!loading && searched && appointments !== null && (
            appointments.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-gray-500 text-sm">Nenhum agendamento encontrado para este celular.</p>
                <Link
                  to="/book"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm text-amber-400 hover:text-amber-300 font-medium"
                >
                  <CalendarPlus size={14} /> Fazer agendamento
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {appointments.slice(0, 5).map((a) => (
                  <AppointmentCard key={a.id} appointment={a} />
                ))}
                {appointments.length > 5 && (
                  <Link
                    to={`/history?phone=${encodeURIComponent(phoneDigits)}`}
                    className="flex items-center justify-center gap-1.5 text-sm text-amber-400 hover:text-amber-300 font-medium py-3"
                  >
                    Ver todos ({appointments.length}) <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="border-t border-gray-800 py-8 pb-24 sm:pb-8">
      <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-amber-500 rounded-lg flex items-center justify-center">
            <Scissors size={15} className="text-gray-950" />
          </div>
          <span className="text-white font-bold text-sm">BarberShop</span>
        </div>
        <p className="text-gray-700 text-xs">
          © {new Date().getFullYear()} BarberShop. Todos os direitos reservados.
        </p>
        <Link to="/login" className="text-gray-600 hover:text-gray-400 text-xs transition-colors">
          Área do profissional
        </Link>
      </div>
    </footer>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export function HomePage() {
  return (
    <div>
      <HeroBanner />
      <CtaCards />
      <ServicesSection />
      <TeamSection />
      <LocationSection />
      <AppointmentsSection />
      <Footer />
    </div>
  );
}
