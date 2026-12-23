import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { MapPin, CalendarDays, Shapes, Search, ChevronDown } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { dateLabel } from "@/lib/catalog";
import { useReferenceData } from "@/lib/reference-data";
export function DatePicker({
  value,
  onChange,
  label = "Fecha de la experiencia",
}: {
  value: string;
  onChange: (date: string) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = value ? new Date(`${value}T12:00:00`) : undefined;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" className="date-trigger" aria-label={label}>
          <CalendarDays size={18} />
          <span>{dateLabel(value)}</span>
          <ChevronDown size={14} />
        </button>
      </PopoverTrigger>
      <PopoverContent className="calendar-popover" align="start">
        <Calendar
          mode="single"
          locale={es}
          defaultMonth={selected ?? new Date("2027-01-05T12:00:00")}
          {...(selected && !Number.isNaN(selected.getTime()) ? { selected } : {})}
          onSelect={(date) => {
            onChange(date ? format(date, "yyyy-MM-dd") : "");
            setOpen(false);
          }}
        />
        <button
          type="button"
          className="calendar-clear"
          onClick={() => {
            onChange("");
            setOpen(false);
          }}
        >
          Cualquier fecha
        </button>
        <p className="calendar-hint">Demo: experiencias del 18 dic. al 31 mar.</p>
      </PopoverContent>
    </Popover>
  );
}
export function SearchBar() {
  const { localities, categories } = useReferenceData();
  const [location, setLocation] = useState("José Ignacio");
  const [category, setCategory] = useState("Todas");
  const [date, setDate] = useState("");
  const navigate = useNavigate();
  return (
    <form
      className="search-bar"
      onSubmit={(e) => {
        e.preventDefault();
        void navigate({
          to: "/explorar",
          search: { location, category, ...(date ? { date } : {}) },
        });
      }}
    >
      <div className="search-field">
        <label htmlFor="home-location">¿Dónde?</label>
        <div className="select-wrap">
          <MapPin size={18} />
          <select id="home-location" value={location} onChange={(e) => setLocation(e.target.value)}>
            {localities.map(({ name: x }) => (
              <option key={x}>{x}</option>
            ))}
            <option>Todas las localidades</option>
          </select>
          <ChevronDown size={14} />
        </div>
      </div>
      <div className="search-field">
        <span className="field-label">¿Cuándo?</span>
        <DatePicker value={date} onChange={setDate} />
      </div>
      <div className="search-field">
        <label htmlFor="home-category">¿Qué te gustaría hacer?</label>
        <div className="select-wrap">
          <Shapes size={18} />
          <select id="home-category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {["Todas", ...categories].map((x) => (
              <option key={x} value={x}>
                {x === "Todas" ? "Todas las experiencias" : x}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </div>
      </div>
      <button type="submit" className="button button-primary search-submit">
        <Search size={18} /> Buscar experiencias
      </button>
    </form>
  );
}
