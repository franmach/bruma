import { useEffect, useRef, useState } from 'react';
import type * as Leaflet from 'leaflet';
import { Link } from '@tanstack/react-router';
import { MapPin, ArrowUpRight, X, RefreshCw } from 'lucide-react';
import { priceLabel, dateLabel, type Experience } from '@/lib/catalog';
import 'leaflet/dist/leaflet.css';
export default function ExperienceMap({ items }: { items: Experience[] }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<Leaflet.Map | null>(null);
  const group = useRef<Leaflet.LayerGroup | null>(null);
  const sdk = useRef<typeof Leaflet | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<Experience | null>(null);
  const [tilesFailed, setTilesFailed] = useState(false);
  useEffect(() => {
    let active = true;
    import('leaflet').then(L => {
      if (!active || !el.current) return;
      sdk.current = L;
      const instance = L.map(el.current, { scrollWheelZoom: true, zoomSnap: .25, wheelPxPerZoomLevel: 120 }).setView([-34.82, -54.88], 10);
      map.current = instance;
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>', maxZoom: 19 }).on('tileerror', () => setTilesFailed(true)).addTo(instance);
      group.current = L.layerGroup().addTo(instance);
      instance.on('click', () => setSelected(null));
      setReady(true);
    }).catch(() => setFailed(true));
    return () => { active = false; map.current?.remove(); map.current = null; };
  }, []);
  useEffect(() => {
    if (!ready || !sdk.current || !group.current || !map.current) return;
    const L = sdk.current;
    group.current.clearLayers();
    setSelected(null);
    items.forEach(item => {
      L.marker([item.lat, item.lng], { icon: L.divIcon({ className: 'price-marker', html: `<span>${priceLabel(item.price)}</span>`, iconSize: [86, 34], iconAnchor: [43, 17] }) }).on('click', () => { setSelected(item); map.current?.panTo([item.lat, item.lng]); }).addTo(group.current!);
    });
    if (items.length) map.current.fitBounds(L.latLngBounds(items.map(x => [x.lat, x.lng] as [number, number])), { padding: [65, 65], maxZoom: 13 });
  }, [items, ready]);
  return <div className="map-wrapper" data-testid="experience-map"><div ref={el} className="map-canvas" aria-label="Mapa interactivo de experiencias de Maldonado" />{!ready && <div className="map-loading"><MapPin size={26} /><p>{failed ? 'No se pudo cargar el mapa.' : 'Preparando tu próximo destino…'}</p>{failed && <button className="button button-outline" onClick={() => window.location.reload()}><RefreshCw size={16} /> Reintentar</button>}</div>}{tilesFailed && <div className="map-tile-notice">No pudimos cargar parte del mapa. Podés seguir explorando los marcadores o volver a la lista.</div>}{selected && <article className="map-preview"><img src={selected.image} alt={selected.name} /><div><button className="icon-button map-close" aria-label="Cerrar experiencia del mapa" onClick={() => setSelected(null)}><X size={16} /></button><span className="eyebrow">{selected.location}</span><h3>{selected.name}</h3><p>{selected.recurring ? 'Fechas disponibles' : dateLabel(selected.date)} · {selected.time} h</p><Link to="/experiencia/$id" params={{ id: selected.id }} className="text-link">Ver experiencia <ArrowUpRight size={16} /></Link></div></article>}<span className="map-demo">Ubicaciones aproximadas · Demostración</span></div>;
}
