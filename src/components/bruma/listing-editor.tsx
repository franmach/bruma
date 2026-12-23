import { useBlocker, useRouter } from "@tanstack/react-router";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { archiveListing, saveListing } from "@/lib/admin";
import {
  bookingMethods,
  emptySchedule,
  priceTypes,
  scheduleDates,
  statusLabels,
  validateListing,
  venueFields,
  weekdayLabels,
  type ListingErrors,
  type ListingForm,
  type ScheduleForm,
  type VenueOption,
} from "@/lib/listing";

interface Option {
  slug: string;
  name: string;
}
interface Props {
  listing: ListingForm;
  localities: Option[];
  categories: Option[];
  venues: VenueOption[];
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string | undefined;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className={`form-field${error ? " has-error" : ""}`}>
      {label}
      {children}
      {hint && <small>{hint}</small>}
      {error && <span className="admin-error">{error}</span>}
    </label>
  );
}

export function ListingEditor({ listing, localities, categories, venues }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [form, setForm] = useState(listing);
  const [errors, setErrors] = useState<ListingErrors>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const saved = useRef(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(listing);

  useBlocker({
    shouldBlockFn: () =>
      dirty && !saved.current && !window.confirm("Hay cambios sin guardar. ¿Salir igual?"),
    enableBeforeUnload: () => dirty && !saved.current,
  });

  const set = (changes: Partial<ListingForm>) => setForm((prev) => ({ ...prev, ...changes }));
  const setRule = (index: number, changes: Partial<ScheduleForm>) =>
    set({ schedule: form.schedule.map((x, i) => (i === index ? { ...x, ...changes } : x)) });

  const showErrors = (next: ListingErrors) => {
    setErrors(next);
    setMessage("Hay datos para corregir. Están marcados en el formulario.");
    requestAnimationFrame(() =>
      formRef.current
        ?.querySelector(".has-error")
        ?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  };

  const save = async (status: ListingForm["status"]) => {
    const next = { ...form, status };
    const issues = validateListing(next);
    if (Object.keys(issues).length) return showErrors(issues);
    setBusy(true);
    setErrors({});
    setMessage("");
    try {
      const result = await saveListing({ data: next });
      if ("errors" in result) return showErrors(result.errors);
      if ("message" in result) return setMessage(result.message);
      saved.current = true;
      toast.success(status === "published" ? "Ficha publicada" : "Ficha guardada");
      await router.navigate({
        to: "/admin/ficha/$id",
        params: { id: result.id },
        replace: true,
      });
      await router.invalidate();
    } catch {
      setMessage("No pudimos conectarnos. Tus cambios siguen acá: probá de nuevo.");
    } finally {
      saved.current = false;
      setBusy(false);
    }
  };

  const archive = async () => {
    if (!listing.id || !window.confirm("¿Archivar esta ficha? Deja de verse en el sitio.")) return;
    setBusy(true);
    try {
      await archiveListing({ data: { id: listing.id } });
      saved.current = true;
      toast.success("Ficha archivada");
      await router.navigate({ to: "/admin" });
    } catch {
      setMessage("No se pudo archivar. Probá de nuevo.");
    } finally {
      saved.current = false;
      setBusy(false);
    }
  };

  const hasAmount = !["free", "on_request"].includes(form.priceType);
  const published = listing.status === "published";

  return (
    <form
      ref={formRef}
      className="admin-form"
      noValidate
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        void save(form.status);
      }}
    >
      <div className="admin-heading">
        <h1>{listing.id ? listing.title : "Nueva ficha"}</h1>
        <span className={`admin-status is-${listing.status}`}>{statusLabels[listing.status]}</span>
      </div>

      <fieldset>
        <legend>La experiencia</legend>
        <Field label="Nombre" error={errors.title}>
          <input
            value={form.title}
            maxLength={100}
            onChange={(e) => set({ title: e.target.value })}
          />
        </Field>
        <div className="form-row">
          <Field label="Tipo">
            <select
              value={form.kind}
              onChange={(e) => set({ kind: e.target.value as ListingForm["kind"] })}
            >
              <option value="activity">Actividad que se repite</option>
              <option value="event">Evento con fecha</option>
            </select>
          </Field>
          <Field label="Categoría" error={errors.category}>
            <select value={form.category} onChange={(e) => set({ category: e.target.value })}>
              <option value="">Elegí una</option>
              {categories.map((x) => (
                <option key={x.slug} value={x.slug}>
                  {x.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Localidad" error={errors.locality}>
            <select value={form.locality} onChange={(e) => set({ locality: e.target.value })}>
              <option value="">Elegí una</option>
              {localities.map((x) => (
                <option key={x.slug} value={x.slug}>
                  {x.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Duración en minutos (opcional)" error={errors.duration}>
            <input
              inputMode="numeric"
              value={form.duration}
              onChange={(e) => set({ duration: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Descripción" error={errors.description}>
          <textarea
            rows={5}
            maxLength={2500}
            value={form.description}
            onChange={(e) => set({ description: e.target.value })}
          />
        </Field>
      </fieldset>

      <fieldset>
        <legend>El establecimiento</legend>
        <Field label="Establecimiento">
          <select
            value={form.venueId}
            onChange={(e) => {
              const venue = venues.find((x) => x.id === e.target.value);
              set(
                venue
                  ? venueFields(venue)
                  : {
                      venueId: "",
                      venueName: "",
                      venueAddress: "",
                      venueWebsite: "",
                      venueInstagram: "",
                      venueCoordinates: "",
                    },
              );
            }}
          >
            <option value="">Cargar uno nuevo</option>
            {venues.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </Field>
        {form.venueId && (
          <p className="admin-note">Estos datos se comparten con todas sus fichas.</p>
        )}
        <div className="form-row">
          <Field label="Nombre del establecimiento" error={errors.venueName}>
            <input
              value={form.venueName}
              maxLength={100}
              onChange={(e) => set({ venueName: e.target.value })}
            />
          </Field>
          <Field label="Dirección (opcional)">
            <input
              value={form.venueAddress}
              onChange={(e) => set({ venueAddress: e.target.value })}
            />
          </Field>
          <Field label="Página web (opcional)" error={errors.venueWebsite}>
            <input
              type="url"
              value={form.venueWebsite}
              placeholder="https://"
              onChange={(e) => set({ venueWebsite: e.target.value })}
            />
          </Field>
          <Field label="Instagram (opcional)">
            <input
              value={form.venueInstagram}
              placeholder="@usuario"
              onChange={(e) => set({ venueInstagram: e.target.value })}
            />
          </Field>
        </div>
        <Field
          label="Coordenadas (opcional)"
          error={errors.venueCoordinates}
          hint="En Google Maps, hacé clic derecho sobre el lugar y tocá los números para copiarlos."
        >
          <input
            value={form.venueCoordinates}
            placeholder="-34.8412, -54.6321"
            onChange={(e) => set({ venueCoordinates: e.target.value })}
          />
        </Field>
      </fieldset>

      <fieldset>
        <legend>Fechas y horarios</legend>
        <div className={errors.schedule ? "has-error" : undefined}>
          {!form.schedule.length && (
            <p className="admin-note">
              Sin horarios, la ficha no aparece cuando alguien busca por fecha.
            </p>
          )}
          {form.schedule.map((rule, i) => {
            const count = scheduleDates(rule).length;
            return (
              <div className="admin-rule" key={i} role="group" aria-label={`Horario ${i + 1}`}>
                <div className="form-row">
                  <Field label="Frecuencia">
                    <select
                      value={rule.mode}
                      onChange={(e) => setRule(i, { mode: e.target.value as ScheduleForm["mode"] })}
                    >
                      <option value="weekly">Todas las semanas</option>
                      <option value="once">Una sola fecha</option>
                    </select>
                  </Field>
                  <Field label="Hora de inicio">
                    <input
                      type="time"
                      value={rule.startTime}
                      onChange={(e) => setRule(i, { startTime: e.target.value })}
                    />
                  </Field>
                </div>
                {rule.mode === "once" ? (
                  <Field label="Fecha">
                    <input
                      type="date"
                      value={rule.date}
                      onChange={(e) => setRule(i, { date: e.target.value })}
                    />
                  </Field>
                ) : (
                  <>
                    <div className="admin-days" role="group" aria-label="Días de la semana">
                      {weekdayLabels.map((label, index) => {
                        const day = index + 1;
                        const on = rule.weekdays.includes(day);
                        return (
                          <button
                            key={day}
                            type="button"
                            aria-pressed={on}
                            onClick={() =>
                              setRule(i, {
                                weekdays: on
                                  ? rule.weekdays.filter((x) => x !== day)
                                  : [...rule.weekdays, day].sort((a, b) => a - b),
                              })
                            }
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="form-row">
                      <Field label="Desde">
                        <input
                          type="date"
                          value={rule.validFrom}
                          onChange={(e) => setRule(i, { validFrom: e.target.value })}
                        />
                      </Field>
                      <Field label="Hasta">
                        <input
                          type="date"
                          value={rule.validUntil}
                          onChange={(e) => setRule(i, { validUntil: e.target.value })}
                        />
                      </Field>
                    </div>
                  </>
                )}
                <div className="admin-rule-foot">
                  <span>{count === 1 ? "1 fecha" : `${count} fechas`}</span>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => set({ schedule: form.schedule.filter((_, x) => x !== i) })}
                  >
                    Quitar horario
                  </button>
                </div>
              </div>
            );
          })}
          <button
            type="button"
            className="button button-outline"
            onClick={() =>
              set({
                schedule: [
                  ...form.schedule,
                  { ...emptySchedule, mode: form.kind === "event" ? "once" : "weekly" },
                ],
              })
            }
          >
            Agregar horario
          </button>
          {errors.schedule && <p className="admin-error">{errors.schedule}</p>}
        </div>
      </fieldset>

      <fieldset>
        <legend>Precio y reserva</legend>
        <div className="form-row">
          <Field label="Tipo de precio">
            <select
              value={form.priceType}
              onChange={(e) => set({ priceType: e.target.value as ListingForm["priceType"] })}
            >
              {Object.entries(priceTypes).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          {hasAmount && (
            <>
              <Field label="Moneda">
                <select
                  value={form.currency}
                  onChange={(e) => set({ currency: e.target.value as ListingForm["currency"] })}
                >
                  <option value="UYU">Pesos uruguayos</option>
                  <option value="USD">Dólares</option>
                </select>
              </Field>
              <Field label="Precio" error={errors.priceAmount}>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={form.priceAmount}
                  onChange={(e) => set({ priceAmount: e.target.value })}
                />
              </Field>
            </>
          )}
          {form.priceType !== "free" && (
            <Field label="Nivel de precio" error={errors.priceBand}>
              <select value={form.priceBand} onChange={(e) => set({ priceBand: e.target.value })}>
                <option value="">Sin definir</option>
                <option value="1">1: económico</option>
                <option value="2">2: medio</option>
                <option value="3">3: alto</option>
                <option value="4">4: muy alto</option>
              </select>
            </Field>
          )}
        </div>
        <div className="form-row">
          <Field label="Cómo se reserva">
            <select
              value={form.bookingMethod}
              onChange={(e) =>
                set({
                  bookingMethod: e.target.value as ListingForm["bookingMethod"],
                  bookingTarget: "",
                })
              }
            >
              {Object.entries(bookingMethods).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          {form.bookingMethod !== "walk_in" && (
            <Field
              label={
                form.bookingMethod === "external_link" ? "Página de reservas" : "Número de teléfono"
              }
              error={errors.bookingTarget}
            >
              <input
                type={form.bookingMethod === "external_link" ? "url" : "tel"}
                placeholder={
                  form.bookingMethod === "external_link" ? "https://" : "+598 99 123 456"
                }
                value={form.bookingTarget}
                onChange={(e) => set({ bookingTarget: e.target.value })}
              />
            </Field>
          )}
        </div>
      </fieldset>

      <fieldset>
        <legend>Verificación</legend>
        <Field
          label="Fuente"
          error={errors.source}
          hint="El enlace, o quién lo confirmó y cuándo. No se muestra en el sitio."
        >
          <input value={form.source} onChange={(e) => set({ source: e.target.value })} />
        </Field>
        <div className={errors.verifiedNow ? "has-error" : undefined}>
          <label className="admin-check">
            <input
              type="checkbox"
              checked={form.verifiedNow}
              onChange={(e) => set({ verifiedNow: e.target.checked })}
            />
            Hoy confirmé estos datos con la fuente
          </label>
          <p className="admin-note">
            {form.verifiedAt
              ? `Última verificación: ${new Date(form.verifiedAt).toLocaleDateString("es-UY", {
                  timeZone: "America/Montevideo",
                })}`
              : "Todavía no se verificó."}
          </p>
          {errors.verifiedNow && <p className="admin-error">{errors.verifiedNow}</p>}
        </div>
      </fieldset>

      {message && (
        <p role="alert" className="admin-error">
          {message}
        </p>
      )}
      <div className="admin-actions">
        <button
          type="submit"
          className={`button ${published ? "button-primary" : "button-outline"}`}
          disabled={busy}
        >
          {published ? "Guardar cambios" : "Guardar"}
        </button>
        {!published && (
          <button
            type="button"
            className="button button-primary"
            disabled={busy}
            onClick={() => void save("published")}
          >
            Publicar
          </button>
        )}
        {listing.id && listing.status !== "archived" && (
          <button
            type="button"
            className="text-button"
            disabled={busy}
            onClick={() => void archive()}
          >
            Archivar
          </button>
        )}
      </div>
    </form>
  );
}
