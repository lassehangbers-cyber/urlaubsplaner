// Urlaubsplaner – Zwischenserver für Cloudflare Workers
// Leitet Suchen an SerpApi weiter, damit der API-Schlüssel nicht im öffentlichen Code steht.
// Einrichtung: siehe ../SETUP.md
//
// Endpunkte (alle GET, jede Suche ohne Zwischenspeicher-Treffer zählt als 1 SerpApi-Suche):
//   /flights  ?from=DUS&to=PMI&out=JJJJ-MM-TT&ret=JJJJ-MM-TT&adults=1..9[&departure_token=…]
//   /hotels   ?q=Ort&in=JJJJ-MM-TT&out=JJJJ-MM-TT&adults=1..9[&sort=3|8|13]
//   /explore  ?from=DUS&month=0..12&duration=1|2|3&adults=1..9   (Reiseziele ab einem Flughafen)
//   /places   ?q=Suchtext&kind=aktivitaeten|parken|transfer      (Orte aus Google Maps)
//   /offers   Preisvergleich der Anbieter für EIN gewähltes Angebot:
//             ?kind=hotel&token=property_token&q=Hotelname+Ort&in=…&out=…&adults=…        (1 Suche)
//             ?kind=flight&from&to&out&ret&adults&booking_token=…                         (1 Suche)
//             ?kind=flight&from&to&out&ret&adults&departure_token=…  (2 Suchen: Rückflüge, dann
//                                                     Buchungsoptionen zum ersten Rückflug)
//             Antwort: { fetchedAt, options:[{provider, price, perNight, url, logo, official}] },
//             nach Preis sortiert, max. 15. url ist "" wenn Google nur einen POST-Link liefert.
//   /ping     Verbindungstest, keine Suche
//   Optional bei allen Suchen: &fresh=1 umgeht den Zwischenspeicher.
//
// Benötigte Einstellungen im Worker (Settings → Variables and Secrets):
//   SERPAPI_KEY     (Secret)  dein Schlüssel von serpapi.com
//   ALLOWED_ORIGIN  (Text)    optional, Standard: https://lassehangbers-cyber.github.io

const DEFAULT_ORIGIN = "https://lassehangbers-cyber.github.io";
const CACHE_SECONDS = 6 * 60 * 60; // gleiche Suche 6 Stunden lang aus dem Zwischenspeicher, spart Suchen

const IATA = /^[A-Z]{3}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export default {
  async fetch(request, env, ctx) {
    const allowed = (env.ALLOWED_ORIGIN || DEFAULT_ORIGIN).split(",").map(s => s.trim());
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0],
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Vary": "Origin",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    // Nur Anfragen von der eigenen Seite annehmen. Anfragen ohne Absender (z. B. Skripte) werden ebenfalls abgelehnt.
    if (!allowed.includes(origin)) return json({ error: "Diese Seite darf den Server nicht nutzen." }, 403, cors);
    if (!env.SERPAPI_KEY) return json({ error: "SERPAPI_KEY fehlt in den Worker-Einstellungen." }, 500, cors);

    const url = new URL(request.url);
    const p = url.searchParams;
    let params;
    try {
      if (url.pathname === "/flights") params = flightParams(p);
      else if (url.pathname === "/hotels") params = hotelParams(p);
      else if (url.pathname === "/explore") params = exploreParams(p);
      else if (url.pathname === "/places") params = placesParams(p);
      else if (url.pathname === "/offers") params = offersParams(p);
      else if (url.pathname === "/ping") return json({ ok: true }, 200, cors);
      else return json({ error: "Unbekannter Pfad." }, 404, cors);
    } catch (e) {
      return json({ error: e.message }, 400, cors);
    }

    // Zwischenspeicher: gleiche Anfrage → gleiche Antwort, ohne neue SerpApi-Suche
    const cache = caches.default;
    const cacheKey = new Request(url.origin + url.pathname + "?" + new URLSearchParams(params).toString());
    const fresh = p.get("fresh") === "1";
    if (!fresh) {
      const hit = await cache.match(cacheKey);
      if (hit) {
        const body = await hit.text();
        return new Response(body, { headers: { ...cors, "Content-Type": "application/json", "X-Cache": "HIT" } });
      }
    }

    // /offers (Flug) mit nur departure_token: erst Rückflüge holen, deren booking_token nehmen (= 2 Suchen)
    let searchParams = params;
    if (url.pathname === "/offers" && params.departure_token) {
      const step = await serp(params, env);
      if (step.fail) return failResponse(step, url.pathname, cors);
      const list = [...(step.data.best_flights || []), ...(step.data.other_flights || [])];
      const bt = list.find(o => o && o.booking_token)?.booking_token;
      if (!bt) return json({ error: "Dazu hat Google keine Ergebnisse gefunden. Probier andere Daten oder einen anderen Ort." }, 404, cors);
      const { departure_token, ...rest } = params;
      searchParams = { ...rest, booking_token: bt };
    }

    const r = await serp(searchParams, env);
    if (r.fail) return failResponse(r, url.pathname, cors);
    const data = r.data;
    const slimmer = { "/flights": slimFlights, "/hotels": slimHotels, "/explore": slimExplore, "/places": slimPlaces, "/offers": slimOffers }[url.pathname];
    let slim;
    try {
      slim = slimmer(data);
    } catch (e) {
      return json({ error: "Die Antwort der Suche (SerpApi) war unerwartet aufgebaut. Bitte später nochmal versuchen." }, 502, cors);
    }
    if (url.pathname === "/offers" && !slim.options.length) {
      return json({ error: "Dazu hat Google keine Ergebnisse gefunden. Probier andere Daten oder einen anderen Ort." }, 404, cors);
    }
    const body = JSON.stringify({ ...slim, fetchedAt: new Date().toISOString() });
    const out = new Response(body, {
      headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${CACHE_SECONDS}` },
    });
    ctx.waitUntil(cache.put(cacheKey, out.clone()));
    return new Response(body, { headers: { ...cors, "Content-Type": "application/json", "X-Cache": "MISS" } });
  },
};

// Eine SerpApi-Suche. Liefert { data } oder { fail, status, error }.
async function serp(params, env) {
  const api = new URL("https://serpapi.com/search.json");
  // "kind" ist nur für den Worker (Zwischenspeicher-Schlüssel), nicht für SerpApi
  Object.entries(params).forEach(([k, v]) => { if (k !== "kind") api.searchParams.set(k, v); });
  api.searchParams.set("api_key", env.SERPAPI_KEY);
  let res;
  try {
    res = await fetch(api.toString());
  } catch (e) {
    return { fail: true, unreachable: true };
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) return { fail: true, status: res.status, error: data.error };
  return { data };
}

function failResponse(r, pathname, cors) {
  if (r.unreachable) return json({ error: "Die Suche (SerpApi) ist gerade nicht erreichbar. Bitte später nochmal versuchen." }, 502, cors);
  const data = { error: r.error };
  const res = { status: r.status };
  {
      // Google liefert für manche Abflughäfen keine Ergebnisse (z. B. bei „Ziele entdecken“ ab kleineren Flughäfen)
      if (/empty results|hasn't returned any results/i.test(String(data.error || ""))) {
        const msg = pathname === "/explore"
          ? "Für diesen Abflughafen hat Google keine Reiseziel-Ideen. Probier einen größeren Flughafen in der Nähe, z. B. FRA, CGN oder AMS."
          : "Dazu hat Google keine Ergebnisse gefunden. Probier andere Daten oder einen anderen Ort.";
        return json({ error: msg }, 404, cors);
      }
      return json({ error: data.error || `SerpApi antwortet mit Status ${res.status}.` }, 502, cors);
  }
}

function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), { status, headers: { ...headers, "Content-Type": "application/json" } });
}

function need(p, name, re, label) {
  let v = (p.get(name) || "").trim();
  if (re === IATA) v = v.toUpperCase();
  if (!re.test(v)) throw new Error(`Ungültiger Wert für ${label}.`);
  return v;
}
function adults(p) {
  const n = parseInt(p.get("adults") || "1", 10);
  if (!(n >= 1 && n <= 9)) throw new Error("Anzahl Reisende muss zwischen 1 und 9 liegen.");
  return String(n);
}

function flightParams(p) {
  const out = need(p, "out", DATE, "Hinflug-Datum");
  const ret = need(p, "ret", DATE, "Rückflug-Datum");
  if (ret <= out) throw new Error("Rückflug muss nach dem Hinflug liegen.");
  const q = {
    engine: "google_flights",
    departure_id: need(p, "from", IATA, "Abflughafen"),
    arrival_id: need(p, "to", IATA, "Zielflughafen"),
    outbound_date: out,
    return_date: ret,
    type: "1",
    adults: adults(p),
    currency: "EUR",
    hl: "de",
    gl: "de",
  };
  // Rückflüge zu einem gewählten Hinflug
  const token = p.get("departure_token");
  if (token) {
    if (token.length > 4000) throw new Error("Token zu lang.");
    q.departure_token = token;
  }
  return q;
}

function hotelParams(p) {
  const qtext = (p.get("q") || "").trim();
  if (!qtext || qtext.length > 120) throw new Error("Bitte einen Ort für die Unterkunft angeben.");
  const ci = need(p, "in", DATE, "Anreise");
  const co = need(p, "out", DATE, "Abreise");
  if (co <= ci) throw new Error("Abreise muss nach der Anreise liegen.");
  const q = {
    engine: "google_hotels",
    q: qtext,
    check_in_date: ci,
    check_out_date: co,
    adults: adults(p),
    currency: "EUR",
    hl: "de",
    gl: "de",
  };
  const sort = p.get("sort");
  if (["3", "8", "13"].includes(sort)) q.sort_by = sort;
  return q;
}

// Reiseziele entdecken: günstige Ziele ab einem Flughafen, ohne festes Ziel und ohne feste Daten
function exploreParams(p) {
  const month = parseInt(p.get("month") || "0", 10);
  if (!(month >= 0 && month <= 12)) throw new Error("Monat muss zwischen 0 (nächste 6 Monate) und 12 liegen.");
  const duration = p.get("duration") || "2";
  if (!["1", "2", "3"].includes(duration)) throw new Error("Reisedauer muss Wochenende (1), eine Woche (2) oder zwei Wochen (3) sein.");
  const q = {
    engine: "google_travel_explore",
    departure_id: need(p, "from", IATA, "Abflughafen"),
    travel_duration: duration,
    type: "1",
    adults: adults(p),
    currency: "EUR",
    hl: "de",
    gl: "de",
  };
  // Bewusst KEINE outbound_date/return_date: Monat + Reisedauer ersetzen feste Daten.
  // Monat 0 ist bei SerpApi der Standard (nächste 6 Monate) und wird deshalb weggelassen.
  if (month > 0) q.month = String(month);
  return q;
}

// Orte aus Google Maps (Aktivitäten, Parkplätze, Transfers). "kind" dient nur der Einordnung in der App.
function placesParams(p) {
  const qtext = (p.get("q") || "").trim();
  if (qtext.length < 2 || qtext.length > 120) throw new Error("Bitte einen Suchbegriff mit 2 bis 120 Zeichen angeben.");
  const kind = p.get("kind") || "aktivitaeten";
  if (!["aktivitaeten", "parken", "transfer"].includes(kind)) throw new Error("Unbekannte Art der Ortssuche.");
  // kind wird nur geprüft, nicht an SerpApi geschickt: gleicher Suchtext = gleiches Ergebnis = gleicher Zwischenspeicher
  return {
    engine: "google_maps",
    type: "search",
    q: qtext,
    hl: "de",
    gl: "de",
  };
}

// Preisvergleich für ein gewähltes Hotel (property_token) oder einen gewählten Flug (booking_token / departure_token)
function offersParams(p) {
  const kind = p.get("kind");
  const tok = name => {
    const t = (p.get(name) || "").trim();
    if (t.length > 4000) throw new Error("Token zu lang.");
    return t;
  };
  if (kind === "hotel") {
    const token = tok("token");
    if (!token) throw new Error("Token für die Unterkunft fehlt.");
    const qtext = (p.get("q") || "").trim();
    if (qtext.length < 2 || qtext.length > 120) throw new Error("Bitte einen Suchbegriff mit 2 bis 120 Zeichen angeben.");
    const ci = need(p, "in", DATE, "Anreise");
    const co = need(p, "out", DATE, "Abreise");
    if (co <= ci) throw new Error("Abreise muss nach der Anreise liegen.");
    return {
      engine: "google_hotels", kind: "hotel", q: qtext, check_in_date: ci, check_out_date: co,
      adults: adults(p), property_token: token, currency: "EUR", hl: "de", gl: "de",
    };
  }
  if (kind === "flight") {
    const q = flightParams(new URLSearchParams([...p].filter(([k]) => k !== "departure_token")));
    const bt = tok("booking_token");
    const dt = tok("departure_token");
    if (bt) q.booking_token = bt;          // 1 Suche
    else if (dt) q.departure_token = dt;   // 2 Suchen (Rückflüge, dann Buchungsoptionen)
    else throw new Error("booking_token oder departure_token fehlt.");
    q.kind = "flight";
    return q;
  }
  throw new Error("Unbekannte Art des Preisvergleichs.");
}

// Nur echte GET-Links durchreichen; Google-Weiterleitungen per POST kann der Browser nicht als Link öffnen
function getLink(u, postData) {
  if (postData || typeof u !== "string" || !/^https:\/\//i.test(u)) return "";
  return u;
}

function slimOffers(d) {
  let options;
  if (Array.isArray(d.booking_options)) {
    options = d.booking_options.map(b => {
      const t = b.together || {};
      let price = num(t.price);
      // Getrennte Tickets: Preis aus Hin- und Rückflug zusammensetzen, falls nötig
      if (price == null && b.separate_tickets && b.departing && b.returning) {
        const a = num(b.departing.price), c = num(b.returning.price);
        price = a != null && c != null ? a + c : null;
      }
      return {
        provider: t.book_with || b.departing?.book_with || "",
        price,
        perNight: null,
        url: getLink(t.booking_request?.url, t.booking_request?.post_data),
        logo: (t.airline_logos || [])[0] || "",
        official: t.airline === true,
      };
    });
  } else {
    const list = [...(d.featured_prices || []), ...(d.prices || [])];
    const seen = new Set();
    options = list.map(x => ({
      provider: x.source || "",
      price: num(x.total_rate?.extracted_lowest ?? x.rate_per_night?.extracted_lowest),
      perNight: num(x.rate_per_night?.extracted_lowest),
      url: getLink(x.link, null),
      logo: x.logo || "",
      official: x.official === true,
    })).filter(o => {
      const k = o.provider + "|" + o.price;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }
  return { options: options.filter(o => o.price != null).sort((a, b) => a.price - b.price).slice(0, 15) };
}

// Preis kann als Zahl oder als Text ("123 €") kommen
function num(v) {
  if (typeof v === "number" && isFinite(v)) return v;
  if (typeof v === "string") {
    const n = parseFloat(v.replace(/[^\d,.]/g, "").replace(/\.(?=\d{3}\b)/g, "").replace(",", "."));
    return isFinite(n) ? n : null;
  }
  return null;
}

function slimExplore(d) {
  const list = Array.isArray(d.destinations) ? d.destinations : [];
  const destinations = list
    .map(x => ({
      name: x.name || "",
      country: x.country || "",
      airport: x.destination_airport?.code || "",
      start: x.start_date || null,
      end: x.end_date || x.return_date || null,
      price: num(x.flight_price ?? x.extracted_flight_price ?? x.price),
      duration: x.flight_duration ?? null,
      stops: x.number_of_stops ?? null,
      airline: x.airline || "",
      image: x.thumbnail || "",
    }))
    .filter(x => x.airport && x.price != null)
    .sort((a, b) => a.price - b.price)
    .slice(0, 30);
  return { destinations };
}

function slimPlaces(d) {
  let list = Array.isArray(d.local_results) ? d.local_results : [];
  // Bei eindeutigem Treffer liefert SerpApi nur einen einzelnen Ort
  if (!list.length && d.place_results && typeof d.place_results === "object") list = [d.place_results];
  const places = list.slice(0, 20).map(x => ({
    name: x.title || "",
    type: (Array.isArray(x.type) ? x.type[0] : x.type) || (Array.isArray(x.types) ? x.types[0] : "") || "",
    rating: x.rating ?? null,
    reviews: x.reviews ?? null,
    address: x.address || "",
    image: x.thumbnail || "",
    website: x.website || "",
    placeId: x.place_id || "",
    gps: x.gps_coordinates || null,
  }));
  return { places };
}

function slimFlights(d) {
  const map = (o, best) => ({
    best,
    price: o.price ?? null,
    total_duration: o.total_duration ?? null,
    airline_logo: o.airline_logo || (o.flights?.[0]?.airline_logo ?? ""),
    departure_token: o.departure_token || "",
    booking_token: o.booking_token || "",
    layovers: (o.layovers || []).map(l => ({ name: l.name, id: l.id, duration: l.duration })),
    legs: (o.flights || []).map(f => ({
      from: f.departure_airport?.id, from_name: f.departure_airport?.name, dep: f.departure_airport?.time,
      to: f.arrival_airport?.id, to_name: f.arrival_airport?.name, arr: f.arrival_airport?.time,
      airline: f.airline, logo: f.airline_logo, number: f.flight_number, duration: f.duration,
      extensions: (f.extensions || []).slice(0, 4),
    })),
  });
  return {
    url: d.search_metadata?.google_flights_url || "",
    insights: d.price_insights ? { lowest: d.price_insights.lowest_price, level: d.price_insights.price_level, range: d.price_insights.typical_price_range } : null,
    offers: [...(d.best_flights || []).map(o => map(o, true)), ...(d.other_flights || []).map(o => map(o, false))].slice(0, 30),
  };
}

function slimHotels(d) {
  return {
    url: d.search_metadata?.google_hotels_url || "",
    offers: (d.properties || []).slice(0, 30).map(h => ({
      name: h.name,
      type: h.type,
      link: h.link || "",
      description: h.description || "",
      image: h.images?.[0]?.thumbnail || h.images?.[0]?.original_image || "",
      images: (h.images || []).slice(0, 5).map(i => i.thumbnail || i.original_image).filter(Boolean),
      per_night: h.rate_per_night?.extracted_lowest ?? null,
      total: h.total_rate?.extracted_lowest ?? null,
      rating: h.overall_rating ?? null,
      reviews: h.reviews ?? null,
      stars: h.extracted_hotel_class ?? null,
      amenities: (h.amenities || []).slice(0, 8),
      gps: h.gps_coordinates || null,
      token: h.property_token || "",
    })),
  };
}
