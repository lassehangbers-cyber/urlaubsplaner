"use strict";
/* =========================================================
   Urlaubsplaner
   Daten: localStorage. Live-Angebote: eigener Cloudflare-Worker → SerpApi.
   ========================================================= */

/* ---------- Stammdaten ---------- */
const AIRPORTS={
  BER:"Berlin",BRE:"Bremen",CGN:"Köln/Bonn",DTM:"Dortmund",DRS:"Dresden",DUS:"Düsseldorf",FMO:"Münster/Osnabrück",FRA:"Frankfurt",HAJ:"Hannover",HAM:"Hamburg",HHN:"Frankfurt-Hahn",LEJ:"Leipzig/Halle",MUC:"München",NRN:"Weeze",NUE:"Nürnberg",PAD:"Paderborn",STR:"Stuttgart",
  AMS:"Amsterdam",BRU:"Brüssel",VIE:"Wien",ZRH:"Zürich",BSL:"Basel",
  PMI:"Palma de Mallorca",IBZ:"Ibiza",AGP:"Málaga",ALC:"Alicante",BCN:"Barcelona",MAD:"Madrid",VLC:"Valencia",FUE:"Fuerteventura",LPA:"Gran Canaria",TFS:"Teneriffa Süd",ACE:"Lanzarote",
  FAO:"Faro",LIS:"Lissabon",OPO:"Porto",FNC:"Madeira",HER:"Heraklion (Kreta)",CHQ:"Chania (Kreta)",RHO:"Rhodos",KGS:"Kos",CFU:"Korfu",ATH:"Athen",
  AYT:"Antalya",DLM:"Dalaman",BJV:"Bodrum",IST:"Istanbul",FCO:"Rom",NAP:"Neapel",CTA:"Catania",OLB:"Olbia",VCE:"Venedig",SPU:"Split",DBV:"Dubrovnik",MLA:"Malta",
  HRG:"Hurghada",RMF:"Marsa Alam",SSH:"Sharm el-Sheikh",RAK:"Marrakesch",DXB:"Dubai",NBE:"Enfidha",DJE:"Djerba",KEF:"Reykjavík",LHR:"London Heathrow",CDG:"Paris",JFK:"New York",BKK:"Bangkok"
};
/* Symbole: einfache Linien-Icons, alle mit Strichstärke 1.8 */
const svgIcon=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
const ICON={
  flug:svgIcon('<path d="M2 16l20-6-3-2-6 2-6-6-2 1 3 7-4 1-2-2-1 1z"/>'),
  parken:svgIcon('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 010 6H9"/>'),
  unterkunft:svgIcon('<path d="M3 20V8l9-5 9 5v12"/><path d="M9 20v-6h6v6"/>'),
  transfer:svgIcon('<rect x="4" y="4" width="16" height="12" rx="3"/><path d="M4 11h16M7 19l1-3M17 19l-1-3"/><circle cx="8" cy="13.5" r=".5"/><circle cx="16" cy="13.5" r=".5"/>'),
  aktivitaeten:svgIcon('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
  uebersicht:svgIcon('<path d="M4 6h16M4 12h16M4 18h10"/>'),
  star:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  starO:svgIcon('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
  ext:svgIcon('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>'),
  calendar:svgIcon('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  users:svgIcon('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 010 6.8M18 14.8c2 .7 3.2 2.5 3.5 5.2"/>'),
  wallet:svgIcon('<path d="M4 7.5V18a2 2 0 002 2h13a1 1 0 001-1v-3"/><path d="M4 7.5A2.5 2.5 0 016.5 5H17v2.5"/><path d="M4 7.5h15a1 1 0 011 1V12"/><path d="M20 12h-4a2 2 0 000 4h4z"/>'),
  check:svgIcon('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  settings:svgIcon('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  back:svgIcon('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  plus:svgIcon('<path d="M12 5v14M5 12h14"/>'),
  edit:svgIcon('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  search:svgIcon('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
  refresh:svgIcon('<path d="M20 11a8 8 0 00-14.3-4.5L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0014.3 4.5L20 16"/><path d="M20 20v-4h-4"/>'),
  download:svgIcon('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  upload:svgIcon('<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>'),
  info:svgIcon('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  trash:svgIcon('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  clock:svgIcon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  server:svgIcon('<rect x="3.5" y="4" width="17" height="7" rx="2"/><rect x="3.5" y="13" width="17" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>'),
  pin:svgIcon('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  car:svgIcon('<path d="M4 16.5V12l2.2-5h11.6L20 12v4.5z"/><path d="M4 12h16"/><path d="M6 16.5V19M18 16.5V19"/><circle cx="8" cy="14.2" r=".6"/><circle cx="16" cy="14.2" r=".6"/>'),
  route:svgIcon('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7.5a3 3 0 000-6h-7a3 3 0 010-6H16"/>'),
  globe:svgIcon('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'),
  spark:svgIcon('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>')
};
/* Kleines App-Logo für die Kopfleiste */
const BRAND='<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><rect width="32" height="32" rx="9" fill="#1D9E75"/><circle cx="23" cy="9" r="3.5" fill="#F6C453"/><path d="M6 19l5-.5 4.5-6.5 2 .5-2.5 6 5-.5 2-2.5 1.5.5-1 3.5 1 3.5-1.5.5-2-2.5-5-.5 2.5 6-2 .5-4.5-6.5-5-.5z" fill="#fff"/></svg>';
/* Urlaubs-Illustration (Sonne, Meer, Flugzeug). Die Himmelsfarbe hängt vom Reiseziel ab. */
const HERO_SKY=["#E1F5EE","#E6F0F8","#FBF1E4"];
function hero(seed){
  let h=0;for(const c of String(seed||""))h=(h*31+c.charCodeAt(0))>>>0;
  const sky=HERO_SKY[h%HERO_SKY.length];
  const wave=y=>`M0 ${y} Q40 ${y-8} 80 ${y} T160 ${y} T240 ${y} T320 ${y} T400 ${y} T480 ${y} T560 ${y} T640 ${y} V160 H0z`;
  return `<svg viewBox="0 0 640 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <rect width="640" height="160" fill="${sky}"/>
    <circle cx="430" cy="64" r="40" fill="#F6C453" opacity=".18"/><circle cx="430" cy="64" r="26" fill="#F6C453"/>
    <g fill="#fff"><rect x="150" y="46" width="70" height="16" rx="8"/><rect x="168" y="36" width="34" height="18" rx="9"/><rect x="520" y="34" width="56" height="13" rx="6.5"/><rect x="40" y="72" width="52" height="12" rx="6"/></g>
    <path d="M110 106C165 74 230 64 292 60" fill="none" stroke="#0F6E56" stroke-opacity=".35" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>
    <g transform="translate(294 46) rotate(-8) scale(1.3)">
      <path d="M15 7L10-4h4l9 11z" fill="#5DCAA5"/><path d="M3 6L0-1h4l5 7z" fill="#1D9E75"/>
      <path d="M0 8c0-2 2-3 6-3h24c5 0 8 2 8 3s-3 3-8 3H6c-4 0-6-1-6-3z" fill="#fff" stroke="#0F6E56" stroke-width="1.2"/>
      <path d="M14 9L8 21h5l11-12z" fill="#1D9E75"/>
    </g>
    <path d="${wave(112)}" fill="#9FDCC4"/>
    <path d="M430 118Q470 98 522 118z" fill="#F1DDB4"/>
    <path d="M478 110Q474 90 482 74" fill="none" stroke="#9C7A4E" stroke-width="3.5" stroke-linecap="round"/>
    <g fill="#1D9E75"><path d="M482 74Q466 66 452 74Q468 71 482 74z"/><path d="M482 74Q498 64 514 72Q497 71 482 74z"/><path d="M482 74Q474 60 460 57Q474 66 482 74z"/><path d="M482 74Q494 58 508 57Q492 64 482 74z"/></g>
    <path d="M196 98V120H220z" fill="#fff"/><path d="M186 121H226L220 128H192z" fill="#0F6E56"/>
    <path d="${wave(127)}" fill="#5DCAA5"/>
    <path d="${wave(143)}" fill="#1D9E75"/>
  </svg>`;
}
const PARTS=[
  {k:"flug",label:"Flug"},
  {k:"parken",label:"Parken"},
  {k:"unterkunft",label:"Unterkunft"},
  {k:"transfer",label:"Transfer"},
  {k:"aktivitaeten",label:"Aktivitäten"}
];
const STATUS={idea:"Idee",fav:"Favorit",booked:"Gebucht"};

/* ---------- Hilfsfunktionen ---------- */
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const enc=encodeURIComponent;
const uid=()=>Math.random().toString(36).slice(2,10);
const eur=n=>n==null||n===""?"—":Math.round(n).toLocaleString("de-DE")+" €";
const fmtD=d=>d?esc(String(d).split("-").reverse().join(".")):"";
const nights=t=>Math.max(1,Math.round((Date.parse(t.end)-Date.parse(t.start))/864e5)||1);
const cityOf=code=>AIRPORTS[code]||code;
const place=t=>t.place||cityOf(t.to);
const yymmdd=d=>d.slice(2).replace(/-/g,"");
const safeUrl=u=>/^https:\/\//i.test(u||"")?u:"";
/* Bilder von Google-Servern (Hotelfotos, Airline-Logos) erst nach einmaliger Zustimmung laden (Datenschutz) */
const IMG_KEY="urlaubsplaner.bilder";
const imgOk=()=>{try{return localStorage.getItem(IMG_KEY)==="1";}catch(e){return false;}};
const showImg=u=>typeof u!=="string"||!u?"":u.startsWith("data:")?u:(imgOk()?safeUrl(u):"");
const imgNotice=()=>imgOk()?"":`<div class="banner">${ICON.info}<span>Fotos und Airline-Logos kommen von Google-Servern. Beim Anzeigen sieht Google deine IP-Adresse.</span><button class="btn sm" data-act="imgok">Bilder anzeigen</button></div>`;
const hm=s=>(s||"").slice(11,16);
const dur=m=>m==null?"":`${Math.floor(m/60)} Std. ${String(m%60).padStart(2,"0")} Min.`;
const timeAgo=iso=>{const m=Math.round((Date.now()-Date.parse(iso))/60000);return m<1?"gerade eben":m<60?`vor ${m} Min.`:m<1440?`vor ${Math.round(m/60)} Std.`:`vor ${Math.round(m/1440)} Tagen`;};
const persons=n=>`${n} ${n===1?"Person":"Personen"}`;
const pct=(a,b)=>b?Math.min(100,a/b*100):0;
const addDays=(iso,n)=>{const d=new Date(iso+"T00:00:00Z");if(isNaN(d))return "";d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const isNum=v=>v!=null&&v!==""&&Number.isFinite(+v);
const rateTxt=r=>esc(String(r).replace(".",","));
/* „Stand vor …“, nur wenn der Zeitstempel lesbar ist */
const stand=iso=>iso&&!isNaN(Date.parse(iso))?`Stand ${timeAgo(iso)}`:"";

/* ---------- Speicher ---------- */
const KEY="urlaubsplaner.v1";
let DB={trips:[],settings:{}};
function load(){try{const d=JSON.parse(localStorage.getItem(KEY)||"null");if(d&&Array.isArray(d.trips)){
  // Kaputte Einträge (z. B. aus einem früheren Import) aussortieren, statt die ganze App lahmzulegen
  const ids=new Set();
  d.trips=d.trips.map(raw=>{const t=cleanTrip(raw);if(!t||ids.has(t.id))return null;ids.add(t.id);if(raw.results&&typeof raw.results==="object")t.results=raw.results;return t;}).filter(Boolean);
  DB=d;DB.settings=d.settings&&typeof d.settings==="object"?d.settings:{};
  if(typeof DB.settings.api!=="string"||!/^https:\/\//.test(DB.settings.api))delete DB.settings.api;
  if(!/^[A-Z]{3}$/.test(DB.settings.home||""))delete DB.settings.home;
  if(![0,1,2,3,4,5,6,7,8,9,10,11,12].includes(DB.settings.exMonth))delete DB.settings.exMonth;
  if(![1,2,3].includes(DB.settings.exDur))delete DB.settings.exDur;
  const ex=DB.explore;if(!ex||typeof ex!=="object"||typeof ex.key!=="string"||!ex.data||!Array.isArray(ex.data.destinations))delete DB.explore;}}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB));}catch(e){
  // Speicher voll: zuerst zwischengespeicherte Suchergebnisse verwerfen
  DB.trips.forEach(t=>delete t.results);delete DB.explore;try{localStorage.setItem(KEY,JSON.stringify(DB));}catch(e2){toast("Speichern im Browser hat nicht geklappt. Exportiere deine Daten zur Sicherheit.");}}}
const trip=id=>DB.trips.find(t=>t.id===id);
const apiBase=()=>(DB.settings.api||window.URLAUB_API||"").replace(/\/+$/,"");

/* ---------- Suchlinks je Baustein ---------- */
function searchLinks(t,k){
  const P=t.pax, A=AIRPORTS[t.from]||t.from, dest=place(t);
  switch(k){
    case "flug":return[
      ["Google Flüge",`https://www.google.com/travel/flights?hl=de&q=${enc(`Flights from ${t.from} to ${t.to} on ${t.start} through ${t.end} ${P} adults`)}`],
      ["Skyscanner",`https://www.skyscanner.de/transport/fluge/${t.from.toLowerCase()}/${t.to.toLowerCase()}/${yymmdd(t.start)}/${yymmdd(t.end)}/?adultsv2=${P}`],
      ["Kayak",`https://www.kayak.de/flights/${t.from}-${t.to}/${t.start}/${t.end}/${P}adults`]];
    case "parken":return[
      ["Parkplätze vergleichen",`https://www.google.com/search?q=${enc(`Parken Flughafen ${A} ${fmtD(t.start)} bis ${fmtD(t.end)} Vergleich`)}`],
      ["Offizielles Flughafen-Parken",`https://www.google.com/search?q=${enc(`Flughafen ${A} offizielle Parkplätze online buchen`)}`],
      ["Parkos","https://www.parkos.de/"],
      ["Holiday Extras","https://www.holidayextras.de/"]];
    case "unterkunft":return[
      ["Booking.com",`https://www.booking.com/searchresults.de.html?ss=${enc(dest)}&checkin=${t.start}&checkout=${t.end}&group_adults=${P}&no_rooms=1`],
      ["Airbnb",`https://www.airbnb.de/s/${enc(dest)}/homes?checkin=${t.start}&checkout=${t.end}&adults=${P}`],
      ["Google Hotels",`https://www.google.com/travel/search?hl=de&q=${enc(`Hotels in ${dest}`)}`]];
    case "transfer":{
      const stay=chosen(t,"unterkunft");
      const goal=(stay&&(stay.address||stay.name+" "+dest))||dest;
      return[
      ["Route in Google Maps",`https://www.google.com/maps/dir/?api=1&origin=${enc(`Flughafen ${cityOf(t.to)} ${t.to}`)}&destination=${enc(goal)}&travelmode=transit`],
      ["Rome2Rio",`https://www.rome2rio.com/de/map/${enc(`${t.to} Airport`)}/${enc(goal)}`],
      ["Shuttle & Taxi",`https://www.google.com/search?q=${enc(`Transfer Flughafen ${cityOf(t.to)} nach ${goal} buchen`)}`],
      ["Mietwagen",`https://www.google.com/search?q=${enc(`Mietwagen Flughafen ${cityOf(t.to)} ${fmtD(t.start)} bis ${fmtD(t.end)} Vergleich`)}`]];}
    case "aktivitaeten":return[
      ["GetYourGuide",`https://www.getyourguide.de/s/?q=${enc(dest)}`],
      ["Tripadvisor",`https://www.tripadvisor.de/Search?q=${enc(dest)}`],
      ["Sehenswürdigkeiten",`https://www.google.com/search?q=${enc(`Sehenswürdigkeiten ${dest}`)}`]];
  }
  return[];
}
/* Kurzbeschreibung und Symbol je Anbieter (Parken, Transfer) */
const PROV={
  "Parkplätze vergleichen":["search","Sucht Parkangebote für deine Reisedaten"],
  "Offizielles Flughafen-Parken":["parken","Parkhäuser direkt am Terminal, kurze Wege"],
  "Parkos":["car","Vergleicht Parkplätze am Flughafen"],
  "Holiday Extras":["car","Parken, Hotels und Lounges am Flughafen"],
  "Route in Google Maps":["pin","ÖPNV-Verbindung zur Unterkunft"],
  "Rome2Rio":["route","Bus, Bahn, Taxi und Fähre im Vergleich"],
  "Shuttle & Taxi":["transfer","Transfers zum Festpreis finden"],
  "Mietwagen":["car","Mietwagen am Zielflughafen vergleichen"]
};

/* ---------- Budget ---------- */
function partCost(t,k){
  const list=t.items[k]||[];
  if(k==="aktivitaeten")return list.filter(i=>i.status!=="idea").reduce((s,i)=>s+(+i.price||0),0);
  const booked=list.filter(i=>i.status==="booked");
  if(booked.length)return booked.reduce((s,i)=>s+(+i.price||0),0);
  const favs=list.filter(i=>i.status==="fav").map(i=>+i.price||0);
  return favs.length?Math.min(...favs):0;
}
function partState(t,k){
  if(k==="parken"&&!t.car)return"skip";
  const list=t.items[k]||[];
  if(list.some(i=>i.status==="booked"))return"booked";
  if(list.some(i=>i.status==="fav"))return"fav";
  return list.length?"idea":"open";
}
function chosen(t,k){const l=t.items[k]||[];return l.find(i=>i.status==="booked")||l.filter(i=>i.status==="fav").sort((a,b)=>(+a.price||0)-(+b.price||0))[0];}
const activeParts=t=>PARTS.filter(p=>p.k!=="parken"||t.car);
const total=t=>activeParts(t).reduce((s,p)=>s+partCost(t,p.k),0);

/* ---------- Live-Suche ---------- */
function searchKey(t,k){
  if(k==="flug")return [t.from,t.to,t.start,t.end,t.pax].join("|");
  if(k==="aktivitaeten")return place(t);
  return [place(t),t.start,t.end,t.pax].join("|");
}
const ENDPOINT={flug:"flights",unterkunft:"hotels",aktivitaeten:"places"};
// Kostet 1 von 250 Suchen im Monat. Darf deshalb nur nach einem Klick laufen, nie beim Laden der Seite.
async function liveSearch(t,k,fresh){
  if(!t||!ENDPOINT[k])return;
  const base=apiBase(),key=searchKey(t,k);
  const state=(UI.search[t.id+k]={loading:true});
  render();
  try{
    let data;
    if(!base){await new Promise(r=>setTimeout(r,500));data=k==="flug"?demoFlights(t):k==="unterkunft"?demoHotels(t):demoActivities(t);data.demo=true;}
    else{
      const P=Math.min(9,t.pax);
      const qs=k==="flug"?`from=${t.from}&to=${t.to}&out=${t.start}&ret=${t.end}&adults=${P}`
        :k==="unterkunft"?`q=${enc(place(t))}&in=${t.start}&out=${t.end}&adults=${P}`
        :`q=${enc("Sehenswürdigkeiten und Aktivitäten in "+place(t))}&kind=aktivitaeten`;
      const res=await fetch(`${base}/${ENDPOINT[k]}?${qs}${fresh?"&fresh=1":""}`);
      data=await res.json().catch(()=>({error:"Antwort des Servers war unlesbar."}));
      if(!res.ok||!data||data.error)throw new Error((data&&data.error)||`Server antwortet mit Status ${res.status}.`);
      if(!Array.isArray(k==="aktivitaeten"?data.places:data.offers))throw new Error("Die Antwort des Servers enthielt keine Angebote.");
    }
    if(!data.fetchedAt)data.fetchedAt=new Date().toISOString();
    t.results=t.results||{};
    t.results[k]={key,data};
    state.loading=false;save();
  }catch(e){state.loading=false;state.error=e.message==="Failed to fetch"?"Der Server ist nicht erreichbar. Prüfe die Adresse unter Einstellungen.":e.message;}
  render();
}
function results(t,k){const r=t.results&&t.results[k];return r&&r.key===searchKey(t,k)?r.data:null;}

/* ---------- Preisvergleich je Angebot (nur nach Klick) ---------- */
// Schlüssel enthält Reisedaten und Personen, damit alte Vergleiche nach einer Änderung nicht mehr gelten
const cmpKey=(t,k,o)=>[offerId(k,o),t.from,t.to,place(t),t.start,t.end,t.pax].join("|");
const cmpCost=(k,o)=>k==="flug"&&!o.booking_token?2:1;
const cmpAble=(k,o)=>!apiBase()||(k==="flug"?!!(o.booking_token||o.departure_token):!!o.token);
function cmpOpts(data){
  return (data&&Array.isArray(data.options)?data.options:[]).filter(x=>x&&typeof x.provider==="string"&&x.provider&&isNum(x.price))
    .map(x=>({...x,price:+x.price,perNight:isNum(x.perNight)?+x.perNight:null})).sort((a,b)=>a.price-b.price);
}
function cmpData(t,k,o){
  const all=t.results&&t.results.offers,r=all&&typeof all==="object"?all[offerId(k,o)]:null;
  return r&&r.key===cmpKey(t,k,o)&&r.data&&Array.isArray(r.data.options)?r.data:null;
}
const cmpBest=(t,k,o)=>cmpOpts(cmpData(t,k,o))[0]||null;
/* Gesamtpreis eines Anbieters für die Unterkunft (der Server liefert gesamt, sonst pro Nacht) */
function cmpTotal(t,x){return x.perNight!=null&&x.price===x.perNight&&nights(t)>1?x.price*nights(t):x.price;}
/* Ist der günstigste Anbieter billiger als der Preis auf der Karte? */
function cmpCheaper(t,k,o,b){
  if(!b)return null;
  if(k==="flug")return isNum(o.price)&&b.price<+o.price?b.price:null;
  if(isNum(o.per_night)&&b.perNight!=null)return b.perNight<+o.per_night?b.perNight:null;
  if(isNum(o.total)){const v=cmpTotal(t,b);return v<+o.total?v:null;}
  return null;
}
const logoSvg=(name,h)=>"data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="hsl(${h},55%,40%)"/><text x="20" y="26" text-anchor="middle" font-family="sans-serif" font-size="17" font-weight="700" fill="#fff">${name[0]}</text></svg>`);
function demoCompare(t,k,o){
  const hotel=k!=="flug",n=nights(t);
  const base=hotel?(isNum(o.total)?+o.total:isNum(o.per_night)?o.per_night*n:400):(isNum(o.price)?+o.price:300);
  const list=hotel?[["Booking.com",1,210,false],["Expedia",1.04,48,false],["Hotels.com",.97,0,false],["Hotel-Website",.94,160,true]]
    :[["Eurowings",.98,330,true],["Opodo",.95,200,false],["Kiwi.com",1.03,170,false],["Ryanair",1.06,225,true]];
  return {demo:true,fetchedAt:new Date().toISOString(),options:list.map(([provider,f,h,official])=>{const price=Math.round(base*f);
    return {provider,price,perNight:hotel?Math.round(price/n):null,url:"",logo:logoSvg(provider,h),official};})};
}
// Kostet 1 Suche (Flug ohne booking_token: 2). Läuft nur nach Klick auf „Preise vergleichen“.
async function compareOffer(t,k,o){
  const id=offerId(k,o),base=apiBase();
  const st=(UI.cmp[t.id+id]={loading:true,open:true});
  render();
  try{
    let data;
    if(!base){await new Promise(r=>setTimeout(r,400));data=demoCompare(t,k,o);}
    else{
      const P=Math.min(9,t.pax);
      const qs=k==="flug"
        ?`kind=flight&from=${t.from}&to=${t.to}&out=${t.start}&ret=${t.end}&adults=${P}&${o.booking_token?`booking_token=${enc(o.booking_token)}`:`departure_token=${enc(o.departure_token||"")}`}`
        :`kind=hotel&token=${enc(o.token||"")}&q=${enc(o.name+" "+place(t))}&in=${t.start}&out=${t.end}&adults=${P}`;
      const res=await fetch(`${base}/offers?${qs}`);
      data=await res.json().catch(()=>({error:"Antwort des Servers war unlesbar."}));
      if(!res.ok||!data||data.error)throw new Error((data&&data.error)||`Server antwortet mit Status ${res.status}.`);
      if(!Array.isArray(data.options))throw new Error("Die Antwort des Servers enthielt keine Anbieter.");
    }
    if(!data.fetchedAt)data.fetchedAt=new Date().toISOString();
    t.results=t.results&&typeof t.results==="object"?t.results:{};
    if(!t.results.offers||typeof t.results.offers!=="object")t.results.offers={};
    t.results.offers[id]={key:cmpKey(t,k,o),data};
    st.loading=false;save();
  }catch(e){st.loading=false;st.error=e.message==="Failed to fetch"?"Der Server ist nicht erreichbar. Prüfe die Adresse unter Einstellungen.":e.message;}
  render();
}
function cmpClick(tid,k,i){
  const t=trip(tid||view.id),data=t&&results(t,k),o=data&&Array.isArray(data.offers)&&data.offers[i];if(!o)return;
  const sk=t.id+offerId(k,o);
  if(cmpData(t,k,o)){const st=UI.cmp[sk]=UI.cmp[sk]||{};st.open=!st.open;delete st.error;render();return;}
  compareOffer(t,k,o);
}
/* Block „Preise vergleichen“ innerhalb einer Flug- oder Unterkunftskarte */
function cmpBlock(t,k,o,i){
  if(!cmpAble(k,o))return "";
  const sk=t.id+offerId(k,o),st=UI.cmp[sk]||{},data=cmpData(t,k,o);
  const attrs=`data-cmp="${k}" data-i="${i}" data-trip="${esc(t.id)}"`;
  if(st.loading)return `<div class="cmp" aria-busy="true"><span class="tiny muted">Vergleiche Anbieter …</span><div class="skel sm"></div><div class="skel sm"></div><div class="skel sm"></div></div>`;
  const err=st.error?`<div class="banner err">${ICON.info}<span>${esc(st.error)}</span></div>`:"";
  if(!data){const n=cmpCost(k,o);
    return `<div class="cmp">${err}<div class="cmpgo"><button class="btn sm" ${attrs}>${ICON.search}Preise vergleichen</button><span class="tiny muted">${apiBase()?`${n} ${n===1?"Suche":"Suchen"}`:"Beispielpreise"}</span></div></div>`;}
  const opts=cmpOpts(data),best=opts[0],cheap=cmpCheaper(t,k,o,best),open=!!st.open;
  const fallback=k==="flug"?flightUrl(t):hotelUrl(t,o);
  const rows=opts.map((x,j)=>{
    const logo=showImg(x.logo),u=safeUrl(x.url)||fallback;
    return `<li class="cmprow ${j===0?"best":""}">
      <span class="plogo">${logo?`<img src="${esc(logo)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span aria-hidden="true">${esc(x.provider.trim()[0]||"?")}</span>`}</span>
      <span class="pname"><b>${esc(x.provider)}</b>${x.official===true?'<span class="tag off">Offiziell</span>':""}${j===0?'<span class="tag cheap">Günstigster</span>':""}</span>
      <span class="pprice"><b class="num">${eur(k==="flug"?x.price:cmpTotal(t,x))}</b>${k!=="flug"&&x.perNight!=null?`<span class="tiny muted">${eur(x.perNight)}/Nacht</span>`:""}</span>
      <a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener" title="${safeUrl(x.url)?`Angebot bei ${esc(x.provider)}`:"Suche mit deinen Reisedaten, dort den Anbieter wählen"}">Zum Anbieter ${ICON.ext}</a>
    </li>`;}).join("");
  return `<div class="cmp">${err}
    ${cheap!=null?`<div class="cmpnote">${ICON.spark}<span>Günstiger bei <b>${esc(best.provider)}</b>: ${eur(cheap)}${k!=="flug"&&isNum(o.per_night)&&best.perNight!=null?" pro Nacht":""}</span></div>`:""}
    <div class="cmphead"><button class="btn sm ghost" ${attrs} aria-expanded="${open}">${open?"Anbieter ausblenden":`${opts.length} Anbieterpreise anzeigen`}</button><span class="tiny muted">${data.demo?"Beispielpreise":stand(data.fetchedAt)}</span></div>
    ${open?(opts.length?`<ul class="cmplist">${rows}</ul>`:`<div class="tiny muted">Keine Anbieter mit Preis gefunden.</div>`):""}
  </div>`;
}

/* ---------- Beispieldaten (ohne eingerichteten Server) ---------- */
function demoImg(seed,label){
  const hues=[195,28,160,345,210,45,280];const h=hues[seed%hues.length];
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h},55%,62%)"/><stop offset="1" stop-color="hsl(${(h+40)%360},60%,38%)"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="320" cy="70" r="34" fill="hsl(45,95%,70%)" opacity=".9"/><path d="M0 230 Q100 190 200 225 T400 215 V300 H0z" fill="hsl(${h},50%,28%)" opacity=".55"/><text x="24" y="276" font-family="sans-serif" font-size="22" fill="white" opacity=".9">${label}</text></svg>`;
  return "data:image/svg+xml,"+encodeURIComponent(svg);
}
function demoFlights(t){
  const P=t.pax,mk=(i,best,air,dep,arr,durm,price,stops)=>({best,price:price*P,total_duration:durm,airline_logo:"",departure_token:"",
    layovers:stops?[{name:"Flughafen Zürich",id:"ZRH",duration:75}]:[],
    legs:[{from:t.from,dep:`${t.start} ${dep}`,to:stops?"ZRH":t.to,arr:`${t.start} ${arr}`,airline:air,duration:durm,number:`XX ${100+i}`}]});
  return {url:searchLinks(t,"flug")[0][1],insights:{lowest:149*P,level:"typical",range:[170*P,260*P]},offers:[
    mk(1,true,"Beispiel-Airline A","08:35","10:55",140,219,0),mk(2,true,"Beispiel-Airline B","10:15","12:30",135,265,0),
    mk(3,false,"Beispiel-Airline C","06:10","11:45",335,149,1),mk(4,false,"Beispiel-Airline A","14:20","16:40",140,238,0),
    mk(5,false,"Beispiel-Airline D","17:05","22:50",345,172,1),mk(6,false,"Beispiel-Airline B","19:30","21:50",140,199,0)]};
}
function demoHotels(t){
  const n=nights(t),d=place(t);
  const list=[["Apartment am Hafen","Ferienwohnung",3,4.1,812,78,["WLAN","Küche","Balkon"]],["Hotel Sol y Mar","Hotel",4,4.5,2311,132,["Pool","Frühstück","Strand in der Nähe","Klimaanlage"]],
    ["Boutique-Hotel Altstadt","Hotel",4,4.7,964,205,["Dachterrasse","Frühstück","Bar"]],["Strandhotel Brisa","Hotel",3,3.9,1540,96,["Pool","Strand","Kinderclub"]],
    ["Finca mit Garten","Ferienhaus",null,4.8,122,165,["Pool","Garten","Parkplatz"]],["Resort Costa Azul","Resort",5,4.6,3820,289,["Spa","Pool","All-inclusive möglich"]]];
  return {url:searchLinks(t,"unterkunft")[2][1],offers:list.map(([name,type,stars,rating,reviews,pn,am],i)=>({name,type,stars,rating,reviews,per_night:pn,total:pn*n,amenities:am,
    description:`Beispielangebot in ${d}`,link:"",image:demoImg(i,name),images:[demoImg(i,name),demoImg(i+3,name)]}))};
}
function demoActivities(t){
  const list=[["Altstadt-Rundgang","Stadtführung",4.7,1840],["Bootstour entlang der Küste","Bootstour",4.6,920],["Kathedrale","Sehenswürdigkeit",4.8,15320],
    ["Markthalle","Markt",4.4,3110],["Aussichtspunkt am Leuchtturm","Aussichtspunkt",4.5,2270],["Wasserpark","Freizeitpark",3.9,4050]];
  return {places:list.map(([name,type,rating,reviews],i)=>({name,type,rating,reviews,address:`Beispieladresse ${i+1}`,image:demoImg(i+2,name),website:"",placeId:"demo"+i,gps:null}))};
}

/* ---------- Inspiration: günstige Ziele ab dem Heimatflughafen ---------- */
const MONTHS=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
const EX_DUR=[[1,"Wochenende",2],[2,"1 Woche",7],[3,"2 Wochen",14]];
function homeAirport(){
  if(IATA_RE.test(DB.settings.home||""))return DB.settings.home;
  const last=DB.trips[DB.trips.length-1];
  return last?last.from:"DUS";
}
function exSettings(){
  return {from:homeAirport(),month:DB.settings.exMonth??0,dur:DB.settings.exDur??2};
}
const exKey=s=>[s.from,s.month,s.dur,2].join("|");
function exploreData(){
  const s=exSettings();
  if(!apiBase())return demoExplore(s);
  return DB.explore&&DB.explore.key===exKey(s)?DB.explore.data:null;
}
// Kostet 1 von 250 Suchen im Monat. Nur nach Klick auf „Ziele finden“.
async function exploreSearch(){
  const base=apiBase();
  if(!base){render();return;}
  const s=exSettings(),key=exKey(s);
  UI.ex={loading:true};render();
  try{
    const res=await fetch(`${base}/explore?from=${s.from}&month=${s.month}&duration=${s.dur}&adults=2`);
    const data=await res.json().catch(()=>({error:"Antwort des Servers war unlesbar."}));
    if(!res.ok||!data||data.error)throw new Error((data&&data.error)||`Server antwortet mit Status ${res.status}.`);
    if(!Array.isArray(data.destinations))throw new Error("Die Antwort des Servers enthielt keine Ziele.");
    if(!data.fetchedAt)data.fetchedAt=new Date().toISOString();
    DB.explore={key,data};UI.ex={};save();
  }catch(e){UI.ex={error:e.message==="Failed to fetch"?"Der Server ist nicht erreichbar. Prüfe die Adresse unter Einstellungen.":e.message};}
  render();
}
/* Rückreisedatum eines Ziels: aus der Antwort oder Hinreise plus gewählte Dauer */
function exEnd(d,start){
  if(DATE_RE.test(d.end||"")&&d.end>start)return d.end;
  const days=(EX_DUR.find(x=>x[0]===exSettings().dur)||EX_DUR[1])[2];
  return start?addDays(start,days):"";
}
function exFlightsUrl(d){
  const from=exSettings().from,start=DATE_RE.test(d.start||"")?d.start:"",end=exEnd(d,start);
  const to=IATA_RE.test(d.airport||"")?d.airport:String(d.name||"");
  return `https://www.google.com/travel/flights?hl=de&q=${enc(`Flights from ${from} to ${to}${start?` on ${start}`:""}${end?` through ${end}`:""} 2 adults`)}`;
}
function demoExplore(s){
  const list=[["Palma de Mallorca","Spanien","PMI",129,140,0,"Beispiel-Airline A"],["Lissabon","Portugal","LIS",159,190,0,"Beispiel-Airline B"],
    ["Rom","Italien","FCO",119,125,0,"Beispiel-Airline C"],["Antalya","Türkei","AYT",189,225,0,"Beispiel-Airline D"],
    ["Teneriffa","Spanien","TFS",219,290,0,"Beispiel-Airline A"],["Reykjavík","Island","KEF",249,410,1,"Beispiel-Airline B"]];
  const today=new Date().toISOString().slice(0,10);
  let base;
  if(s.month){const y=+today.slice(0,4),m=+today.slice(5,7);base=`${s.month<m?y+1:y}-${String(s.month).padStart(2,"0")}-03`;if(base<today)base=addDays(today,7);}
  else base=addDays(today,21);
  const days=(EX_DUR.find(x=>x[0]===s.dur)||EX_DUR[1])[2];
  return {demo:true,destinations:list.map(([name,country,airport,price,duration,stops,airline],i)=>{
    const start=addDays(base,s.month?i*4:i*24);
    return {name,country,airport,start,end:addDays(start,days),price,duration,stops,airline,image:demoImg(i,name)};})};
}

/* ---------- UI-Zustand (nicht gespeichert) ---------- */
const UI={search:{},flSort:"best",flDirect:false,htSort:"best",htMax:0,htRating:0,acRating:0,imgIdx:{},ex:{},cmp:{}};

/* ---------- Routing ---------- */
// Die aktuelle Seite steht in der Adresse (z. B. #/reise/abc/unterkunft). So landet man nach dem
// Zurückkehren von einem Angebots-Link wieder an derselben Stelle, und der Zurück-Knopf funktioniert.
let view={name:"home"};
const TABS=["flug","parken","unterkunft","transfer","aktivitaeten","uebersicht"];
function viewToHash(v){
  if(v.name==="trip")return `#/reise/${enc(v.id)}/${v.tab||"flug"}`;
  if(v.name==="edit")return v.id?`#/bearbeiten/${enc(v.id)}`:"#/neu";
  if(v.name==="settings")return "#/einstellungen";
  return "#/";
}
function hashToView(h){
  const p=(h||"").replace(/^#\/?/,"").split("/").map(s=>{try{return decodeURIComponent(s);}catch(e){return "";}});
  if(p[0]==="reise"&&trip(p[1]))return{name:"trip",id:p[1],tab:TABS.includes(p[2])?p[2]:"flug"};
  if(p[0]==="bearbeiten"&&trip(p[1]))return{name:"edit",id:p[1]};
  if(p[0]==="neu")return{name:"edit"};
  if(p[0]==="einstellungen")return{name:"settings"};
  return{name:"home"};
}
function go(v){
  const sameTrip=view.name==="trip"&&v.name==="trip"&&view.id===v.id;
  view=v;
  const h=viewToHash(v);
  // Reiter-Wechsel innerhalb einer Reise ersetzen den Eintrag, damit „Zurück“ nicht durch jeden Reiter klickt
  try{if(location.hash!==h)history[sameTrip?"replaceState":"pushState"](null,"",h);}catch(e){}
  render();window.scrollTo(0,0);
}
window.addEventListener("popstate",()=>{view=hashToView(location.hash);render();});
// Scroll-Position merken, wenn die App in den Hintergrund geht (z. B. beim Öffnen eines Angebots)
document.addEventListener("visibilitychange",()=>{
  if(document.visibilityState==="hidden"){try{sessionStorage.setItem("urlaubsplaner.pos",JSON.stringify({h:location.hash,y:window.scrollY}));}catch(e){}}
});
function restorePos(){
  try{const p=JSON.parse(sessionStorage.getItem("urlaubsplaner.pos")||"null");
    if(p&&p.h===location.hash&&p.y>0)requestAnimationFrame(()=>window.scrollTo(0,p.y));}catch(e){}
}

/* ---------- Rendering ---------- */
function render(){
  $("#top").innerHTML=topbar();
  const app=$("#app");
  if(view.name==="home")app.innerHTML=homeView();
  else if(view.name==="edit")app.innerHTML=editView();
  else if(view.name==="settings")app.innerHTML=settingsView();
  else if(view.name==="trip"){if(!trip(view.id)){view={name:"home"};try{history.replaceState(null,"","#/");}catch(e){}return render();}app.innerHTML=tripView();}
  bind();
}
function topbar(){
  const t=view.name==="trip"&&trip(view.id);
  const left=view.name==="home"
    ?`<button class="brand" data-act="home">${BRAND}<span>Urlaubsplaner</span></button>`
    :`<button class="btn ghost back" data-act="home">${ICON.back}Meine Reisen</button>`;
  let right=view.name==="home"?`<button class="iconbtn" data-act="settings" aria-label="Einstellungen" title="Einstellungen">${ICON.settings}</button>`:"";
  if(t){const tot=total(t),r=t.budget-tot;right=`<div class="minibudget ${r<0?"over":""}"><span class="num">${eur(tot)}</span><span class="muted">von ${eur(t.budget)}</span></div>`;}
  return `<div class="in">${left}${right}</div>`;
}

function homeView(){
  const trips=[...DB.trips].sort((a,b)=>a.start.localeCompare(b.start));
  const mode=apiBase()?"":`<div class="banner demo">${ICON.info}<span>Live-Angebote sind noch nicht eingerichtet. Bis dahin zeigt die App Beispielangebote.</span><button class="btn sm" data-act="settings">Einrichten</button></div>`;
  // Hinweis zu Google-Bildern nur, wenn wirklich echte Angebote mit Bildern im Speicher liegen
  const remote=!imgOk()&&trips.some(t=>["flug","unterkunft"].some(k=>{const d=results(t,k);return d&&!d.demo;}));
  return `
  <div class="pagehead">
    <div><h1>Deine Reisen</h1>${trips.length?`<p class="muted">${trips.length===1?"1 Reise":`${trips.length} Reisen`} in Planung</p>`:""}</div>
    ${trips.length?`<button class="btn primary" data-act="new">${ICON.plus}Neue Reise</button>`:""}
  </div>
  ${mode}
  ${trips.length&&remote?imgNotice():""}
  ${trips.length?`<div class="trips">${trips.map(tripCard).join("")}</div>`
  :`<section class="emptystate">
      <div class="art">${hero("")}</div>
      <div class="body">
        <h2>Noch keine Reise geplant</h2>
        <p>Lege deine erste Reise an. Danach zeigt dir die App Flüge und Unterkünfte mit Preisen und Bildern und rechnet dein Budget mit.</p>
        <button class="btn primary lg" data-act="new">${ICON.plus}Erste Reise anlegen</button>
      </div>
    </section>`}
  ${exploreSection()}
  <section class="backup">
    <div><h3>Daten sichern</h3>
    <p class="muted tiny">Deine Reisen liegen nur in diesem Browser. Mit dem Export bekommst du eine Datei für ein anderes Gerät.</p></div>
    <div class="row"><button class="btn sm" data-act="export">${ICON.download}Exportieren</button><label class="btn sm" for="importFile">${ICON.upload}Importieren<input type="file" id="importFile" accept="application/json,.json" hidden></label></div>
  </section>
  <footer>Die App bucht nichts selbst. Gebucht wird beim Anbieter.</footer>`;
}

/* ----- Startseite: Reisekarte mit den besten zwischengespeicherten Angeboten ----- */
function tripCard(t){
  const parts=activeParts(t),done=parts.filter(p=>partState(t,p.k)==="booked").length,tot=total(t),over=tot>t.budget;
  return `<article class="trip">
    <button class="trip-main" data-open="${esc(t.id)}">
      <span class="art">${hero(t.to)}</span>
      <span class="body">
        <span class="title">${esc(t.name||place(t))}</span>
        <span class="route">${esc(t.from)}${ICON.flug}${esc(t.to)}<span class="muted">· ${esc(place(t))}</span></span>
        <span class="meta">${ICON.calendar}${fmtD(t.start)} – ${fmtD(t.end)} · ${nights(t)} Nächte</span>
        <span class="dots" aria-label="${done} von ${parts.length} gebucht">${parts.map(p=>`<i class="${partState(t,p.k)}"></i>`).join("")}<span class="small muted">${done} von ${parts.length} gebucht</span></span>
        <span class="budgetline ${over?"over":""}"><span><b class="num">${eur(tot)}</b> <span class="muted">von ${eur(t.budget)}</span></span><span class="state">${over?"drüber":"im Budget"}</span></span>
        <span class="bar ${over?"over":""}"><i style="width:${pct(tot,t.budget)}%"></i></span>
      </span>
    </button>
    <div class="deals">${dealsBlock(t)}</div>
  </article>`;
}
/* Günstigster Flug mit Preis */
function bestFlight(data){
  const l=(data&&Array.isArray(data.offers)?data.offers:[]).map((o,i)=>({...o,_i:i})).filter(o=>isNum(o.price)&&Array.isArray(o.legs));
  return l.sort((a,b)=>a.price-b.price)[0]||null;
}
/* Beste Unterkunft: in der günstigeren Hälfte die mit der besten Bewertung */
function bestHotel(data){
  const price=o=>isNum(o.per_night)?+o.per_night:isNum(o.total)?+o.total:null;
  const l=(data&&Array.isArray(data.offers)?data.offers:[]).map((o,i)=>({...o,_i:i})).filter(o=>price(o)!=null).sort((a,b)=>price(a)-price(b));
  const half=l.slice(0,Math.max(1,Math.ceil(l.length/2)));
  return half.sort((a,b)=>(+b.rating||0)-(+a.rating||0)||price(a)-price(b))[0]||null;
}
function saveBtn(t,k,i,saved){
  return `<button class="btn sm ${saved?"saved":""}" data-save="${k}" data-i="${i}" data-trip="${esc(t.id)}" aria-pressed="${saved}">${saved?ICON.star:ICON.starO}${saved?"Gemerkt":"Merken"}</button>`;
}
function dealsBlock(t){
  const fd=results(t,"flug"),hd=results(t,"unterkunft");
  const sf=UI.search[t.id+"flug"]||{},sh=UI.search[t.id+"unterkunft"]||{};
  const err=sf.error||sh.error;
  const live=!!apiBase();
  const head=`<div class="dealhead"><span class="eyebrow">${ICON.spark}Beste Angebote</span></div>`;
  const errBox=err?`<div class="banner err">${ICON.info}<span>${esc(err)}</span></div>`:"";
  if(sf.loading||sh.loading)return head+`<div class="deallist" aria-busy="true"><div class="skel sm"></div><div class="skel sm"></div></div>`;
  if(!fd&&!hd)return head+errBox+`<div class="dealempty">
      <p class="small muted">Noch keine Angebote geladen.</p>
      <button class="btn primary" data-dealsearch="${esc(t.id)}">${ICON.search}Angebote suchen</button>
      <p class="tiny muted">${live?"Sucht Flüge und Unterkünfte. Das sind 2 von 250 Suchen im Monat.":"Ohne eingerichteten Server: Beispielangebote."}</p>
    </div>`;
  const rows=[];
  if(fd){
    const o=bestFlight(fd);
    if(!o)rows.push(`<div class="deal none"><span class="thumb">${ICON.flug}</span><span class="info"><span class="small muted">Keine Flüge mit Preis gefunden.</span></span></div>`);
    else{
      const f=o.legs[0]||{},l=o.legs[o.legs.length-1]||{},logo=showImg(o.airline_logo||f.logo);
      const airlines=[...new Set(o.legs.map(x=>x.airline).filter(Boolean))].join(", ");
      const stops=Array.isArray(o.layovers)?o.layovers.length:0;
      const saved=(t.items.flug||[]).some(x=>x.ref===offerId("flug",o));
      rows.push(`<div class="deal">
        <span class="thumb logo">${logo?`<img src="${esc(logo)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:ICON.flug}</span>
        <span class="info"><span class="eyebrow">Günstigster Flug</span><b class="name">${esc(airlines||"Flug")}</b><span class="small muted num">${esc(hm(f.dep))} – ${esc(hm(l.arr))} · ${stops?`${stops} Stopp`:"direkt"}</span></span>
        <span class="price"><b class="num">${eur(o.price)}</b><span class="tiny muted">hin und zurück</span></span>
        <span class="actions"><a class="btn sm primary" href="${esc(flightUrl(t))}" target="_blank" rel="noopener">Ansehen ${ICON.ext}</a>${saveBtn(t,"flug",o._i,saved)}</span>
        <div class="dealcmp">${cmpBlock(t,"flug",o,o._i)}</div>
      </div>`);
    }
  }else rows.push(`<div class="deal none"><span class="thumb">${ICON.flug}</span><span class="info"><span class="small muted">Flüge noch nicht gesucht.</span></span><span class="actions"><button class="btn sm" data-live="flug" data-trip="${esc(t.id)}">${ICON.search}Flüge suchen</button></span></div>`);
  if(hd){
    const o=bestHotel(hd);
    if(!o)rows.push(`<div class="deal none"><span class="thumb">${ICON.unterkunft}</span><span class="info"><span class="small muted">Keine Unterkunft mit Preis gefunden.</span></span></div>`);
    else{
      const img=showImg((Array.isArray(o.images)&&o.images[0])||o.image),pn=isNum(o.per_night);
      const saved=(t.items.unterkunft||[]).some(x=>x.ref===offerId("unterkunft",o));
      rows.push(`<div class="deal">
        <span class="thumb photo">${img?`<img src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:ICON.unterkunft}</span>
        <span class="info"><span class="eyebrow">Beste Unterkunft</span><b class="name">${esc(o.name)}</b><span class="small muted">${o.rating?`<span class="rt">${ICON.star}${rateTxt(o.rating)}</span> · `:""}${esc(o.type||"Unterkunft")}</span></span>
        <span class="price"><b class="num">${eur(pn?o.per_night:o.total)}</b><span class="tiny muted">${pn?(isNum(o.total)?`pro Nacht · ${eur(o.total)} gesamt`:"pro Nacht"):"gesamt"}</span></span>
        <span class="actions"><a class="btn sm primary" href="${esc(hotelUrl(t,o))}" target="_blank" rel="noopener">Ansehen ${ICON.ext}</a>${saveBtn(t,"unterkunft",o._i,saved)}</span>
        <div class="dealcmp">${cmpBlock(t,"unterkunft",o,o._i)}</div>
      </div>`);
    }
  }else rows.push(`<div class="deal none"><span class="thumb">${ICON.unterkunft}</span><span class="info"><span class="small muted">Unterkünfte noch nicht gesucht.</span></span><span class="actions"><button class="btn sm" data-live="unterkunft" data-trip="${esc(t.id)}">${ICON.search}Suchen</button></span></div>`);
  const times=[fd,hd].filter(Boolean).map(d=>d.fetchedAt).filter(x=>x&&!isNaN(Date.parse(x))).sort();
  const demo=(fd&&fd.demo)||(hd&&hd.demo);
  return head+errBox+`<div class="deallist">${rows.join("")}</div>
    <div class="dealfoot"><span class="tiny muted">${demo?"Beispielangebote":stand(times[0])}</span>
    <button class="btn sm ghost" data-dealsearch="${esc(t.id)}" title="${live?"Sucht Flüge und Unterkünfte erneut (bis zu 2 Suchen). Kürzlich gesuchte Angebote liefert der Server aus seinem Zwischenspeicher.":"Beispielangebote neu laden"}">${ICON.refresh}Aktualisieren</button></div>`;
}

/* ----- Startseite: Inspiration ----- */
function exploreSection(){
  const s=exSettings(),live=!!apiBase(),st=UI.ex||{},data=exploreData();
  const dests=data&&Array.isArray(data.destinations)?data.destinations:[];
  const hasRemote=dests.some(d=>typeof d.image==="string"&&d.image&&!d.image.startsWith("data:"));
  let inner;
  if(st.loading)inner=`<div class="dests" aria-busy="true">${'<div class="skel" style="height:300px"></div>'.repeat(3)}</div>`;
  else if(!data)inner=`<div class="empty">Wähle Reisezeit und Dauer und tippe auf „Ziele finden“. Die App zeigt dann günstige Ziele ab ${esc(cityOf(s.from))}.</div>`;
  else inner=`
    ${data.demo?`<div class="banner demo">${ICON.info}<span>Beispielziele mit Beispielpreisen. Für echte Angebote richte unter Einstellungen den Server ein.</span></div>`:hasRemote?imgNotice():""}
    <div class="dests">${dests.length?dests.map((d,i)=>destCard(d,i)).join(""):`<div class="empty">Für diese Auswahl wurden keine Ziele gefunden. Probier einen anderen Monat oder eine andere Dauer.</div>`}</div>
    ${data.demo?"":`<div class="panel-foot"><span>${stand(data.fetchedAt)}</span></div>`}`;
  return `<section class="panel explore" aria-labelledby="exH">
    <div class="panel-head"><h2 id="exH">${ICON.globe}Inspiration ab ${esc(cityOf(s.from))}</h2><p class="muted small">Günstige Flugziele für 2 Personen, hin und zurück. Tippe auf „Reise planen“, um direkt eine Reise anzulegen.</p></div>
    <div class="exctl">
      <label for="x_from">Abflughafen<input id="x_from" list="airports" maxlength="3" value="${esc(s.from)}" autocapitalize="characters" autocomplete="off" placeholder="z. B. DUS"></label>
      <label for="x_month">Reisezeit<select id="x_month">${[["0","Alle nächsten 6 Monate"],...MONTHS.map((m,i)=>[String(i+1),m])].map(([v,l])=>`<option value="${v}" ${String(s.month)===v?"selected":""}>${l}</option>`).join("")}</select></label>
      <div class="durs"><span class="lbl" id="exDurL">Dauer</span><div class="row" role="group" aria-labelledby="exDurL">${EX_DUR.map(([v,l])=>`<button class="chip" data-exdur="${v}" aria-pressed="${s.dur===v}">${l}</button>`).join("")}</div></div>
      <div class="go"><button class="btn primary" data-act="explore" ${st.loading?"disabled":""}>${ICON.search}Ziele finden</button>${live?`<span class="tiny muted">1 Suche von 250 im Monat</span>`:""}</div>
    </div>
    ${st.error?`<div class="banner err">${ICON.info}<span>${esc(st.error)}</span></div>`:""}
    ${inner}
  </section>`;
}
function destCard(d,i){
  if(!d||typeof d!=="object")return "";
  const img=showImg(d.image),start=DATE_RE.test(d.start||"")?d.start:"",end=DATE_RE.test(d.end||"")?d.end:"";
  const stops=isNum(d.stops)?+d.stops:null;
  const info=[stops===0?'<span class="tag direct">Direkt</span>':stops?`${stops} Stopp`:"",d.airline?esc(d.airline):"",isNum(d.duration)?esc(dur(Math.round(+d.duration))):""].filter(Boolean).join(" · ");
  return `<article class="dest">
    <div class="img">${img?`<img src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span class="art">${hero(d.airport||d.name)}</span>`}
      ${IATA_RE.test(d.airport||"")?`<span class="code">${esc(d.airport)}</span>`:""}</div>
    <div class="body">
      ${d.country?`<span class="eyebrow">${esc(d.country)}</span>`:""}
      <h3>${esc(d.name||d.airport||"Ziel")}</h3>
      <div class="priceline">${isNum(d.price)?`<span class="muted">ab</span><span class="p num">${eur(+d.price)}</span>`:`<span class="muted">Preis auf Anfrage</span>`}</div>
      ${start?`<div class="small muted ln">${ICON.calendar}<span class="num">${fmtD(start)}${end?` – ${fmtD(end)}`:""}</span></div>`:""}
      ${info?`<div class="small muted ln">${ICON.flug}<span>${info}</span></div>`:""}
      <div class="actions">
        <button class="btn primary" data-plan="${i}">${ICON.plus}Reise planen</button>
        <a class="btn" href="${esc(exFlightsUrl(d))}" target="_blank" rel="noopener">Flüge ansehen ${ICON.ext}</a>
      </div>
    </div>
  </article>`;
}

function settingsView(){
  return `
  <div class="pagehead"><h1>Einstellungen</h1></div>
  <form class="card" id="setForm">
    <div class="card-head"><h2>${ICON.server}Live-Angebote</h2><p class="muted small">Adresse deines Cloudflare-Zwischenservers. Wie du ihn einrichtest, steht in der Anleitung im Repository (SETUP.md).</p></div>
    <label for="s_api">Server-Adresse<input id="s_api" type="url" placeholder="https://urlaubsplaner.deinname.workers.dev" value="${esc(DB.settings.api||window.URLAUB_API||"")}"></label>
    <div class="row"><button class="btn primary" type="submit">Speichern</button><button class="btn" type="button" data-act="ping">Verbindung testen</button></div>
    <p class="small" id="setMsg" role="status"></p>
  </form>
  <div class="card">
    <div class="card-head"><h2>${ICON.info}Bilder von Google</h2><p class="muted small">Hotelfotos und Airline-Logos werden von Google-Servern geladen. Dabei sieht Google deine IP-Adresse. ${imgOk()?"Du hast das auf diesem Gerät erlaubt.":"Auf diesem Gerät ist das noch nicht erlaubt."}</p></div>
    <div class="row">${imgOk()?`<button class="btn" data-act="imgoff">Bilder ausblenden</button>`:`<button class="btn" data-act="imgok">Bilder anzeigen</button>`}</div>
  </div>`;
}

function editView(){
  const t=view.id?trip(view.id):{from:homeAirport(),to:"",place:"",name:"",start:"",end:"",pax:2,budget:2000,car:true,...cleanPrefill(view.prefill)};
  return `
  <div class="pagehead"><h1>${view.id?"Reise bearbeiten":"Neue Reise"}</h1><button class="btn ghost" data-act="${view.id?"back-trip":"home"}">Abbrechen</button></div>
  ${!view.id&&view.prefill?`<div class="banner">${ICON.info}<span>Aus der Inspiration übernommen. Prüfe die Angaben und passe sie bei Bedarf an.</span></div>`:""}
  <form class="card" id="tripForm" novalidate>
    <div class="formsec">
      <h3>${ICON.flug}Wohin geht es?</h3>
      <div class="grid two">
        <label for="f_from">Abflughafen (Code)<input id="f_from" list="airports" required maxlength="3" value="${esc(t.from)}" placeholder="z. B. DUS" autocapitalize="characters"></label>
        <label for="f_to">Zielflughafen (Code)<input id="f_to" list="airports" required maxlength="3" value="${esc(t.to)}" placeholder="z. B. PMI" autocapitalize="characters"></label>
      </div>
      <div class="grid">
        <label for="f_place">Ort der Unterkunft<input id="f_place" value="${esc(t.place)}" placeholder="z. B. Alcúdia (leer = Flughafen-Stadt)"></label>
        <label for="f_name">Name der Reise (optional)<input id="f_name" value="${esc(t.name)}" placeholder="z. B. Sommer 2027"></label>
      </div>
    </div>
    <div class="formsec">
      <h3>${ICON.calendar}Wann?</h3>
      <div class="grid two">
        <label for="f_start">Hinreise<input type="date" id="f_start" required value="${esc(t.start)}"></label>
        <label for="f_end">Rückreise<input type="date" id="f_end" required value="${esc(t.end)}"></label>
      </div>
    </div>
    <div class="formsec">
      <h3>${ICON.users}Wer und wie viel?</h3>
      <div class="grid two">
        <label for="f_pax">Reisende<input type="number" id="f_pax" min="1" max="9" inputmode="numeric" value="${esc(t.pax)}"></label>
        <label for="f_budget">Gesamtbudget in €<input type="number" id="f_budget" min="0" step="50" inputmode="numeric" value="${esc(t.budget)}"></label>
      </div>
      <label class="check" for="f_car"><input type="checkbox" id="f_car" ${t.car?"checked":""}> Ich fahre mit dem Auto zum Flughafen (Parkplatz nötig)</label>
    </div>
    <p class="small formmsg" id="formMsg" role="alert"></p>
    <div class="row"><button class="btn primary lg" type="submit">${view.id?"Speichern":"Reise anlegen"}</button>
    ${view.id?`<button class="btn danger" type="button" data-act="delete">${ICON.trash}Reise löschen</button>`:""}</div>
  </form>`;
}

function tripView(){
  const t=trip(view.id);
  const tab=view.tab||"flug";
  const tot=total(t),rest=t.budget-tot;
  const tabs=[...PARTS,{k:"uebersicht",label:"Übersicht"}].map(p=>{
    const st=p.k==="uebersicht"?"":partState(t,p.k);
    const n=(t.items[p.k]||[]).length;
    const mark=st==="booked"?`<span class="ok">${ICON.check}<span class="sr">gebucht</span></span>`:st==="skip"?'<span class="n">–<span class="sr">nicht nötig</span></span>':n?`<span class="n">${n}</span>`:"";
    return `<button class="tab ${st==="booked"?"done":""}" role="tab" aria-selected="${tab===p.k}" data-tab="${p.k}">${ICON[p.k]}${p.label}${mark}</button>`;}).join("");
  let body;
  if(tab==="uebersicht")body=overview(t);
  else if(tab==="parken"&&!t.car)body=`<section class="panel"><div class="panel-head"><h2>${ICON.parken}Parken</h2></div><div class="empty">Du fährst laut deiner Reise nicht mit dem Auto zum Flughafen. Das kannst du unter „Bearbeiten“ ändern.</div></section>`;
  else body=(tab==="flug"?flightLive(t):tab==="unterkunft"?hotelLive(t):tab==="aktivitaeten"?activityLive(t):providerPanel(t,tab))+savedBlock(t,tab);
  return `
  <section class="triphead" aria-label="Reise">
    <div class="art">${hero(t.to)}</div>
    <div class="body">
      <div class="headrow">
        <div>${t.name?`<span class="eyebrow">${esc(t.name)}</span>`:""}<h1>${esc(place(t))}</h1></div>
        <button class="btn sm ghost" data-act="edit">${ICON.edit}Bearbeiten</button>
      </div>
      <div class="meta">
        <span>${ICON.flug}${esc(t.from)} → ${esc(t.to)}</span>
        <span>${ICON.calendar}${fmtD(t.start)} – ${fmtD(t.end)} · ${nights(t)} Nächte</span>
        <span>${ICON.users}${persons(t.pax)}</span>
      </div>
      <div class="budget ${rest<0?"over":""}">
        <div class="budgetline"><span>${ICON.wallet}<b class="num">${eur(tot)}</b> <span class="muted">von ${eur(t.budget)}</span></span><span class="state">${rest>=0?"im Budget":`${eur(-rest)} drüber`}</span></div>
        <span class="bar ${rest<0?"over":""}"><i style="width:${pct(tot,t.budget)}%"></i></span>
      </div>
    </div>
  </section>
  <div class="tabs" role="tablist" aria-label="Bausteine der Reise">${tabs}</div>
  ${body}`;
}

/* ----- Flüge ----- */
function flightLive(t){
  const st=UI.search[t.id+"flug"]||{},data=results(t,"flug");
  let inner;
  if(st.loading)inner=`<div class="flights" aria-busy="true">${'<div class="skel"></div>'.repeat(4)}</div>`;
  else if(!data)inner=`<div class="prompt"><span class="bubble">${ICON.flug}</span><p>Flüge von <b>${esc(cityOf(t.from))}</b> nach <b>${esc(cityOf(t.to))}</b> für ${persons(t.pax)}, hin und zurück.</p><button class="btn primary lg" data-live="flug">${ICON.search}Flüge suchen</button></div>`;
  else{
    let offers=data.offers.map((o,i)=>({...o,_i:i}));
    if(UI.flDirect)offers=offers.filter(o=>!o.layovers.length);
    if(UI.flSort==="price")offers.sort((a,b)=>(a.price??1e9)-(b.price??1e9));
    if(UI.flSort==="fast")offers.sort((a,b)=>(a.total_duration??1e9)-(b.total_duration??1e9));
    const ins=data.insights,lvl={low:"gerade niedrig",typical:"im üblichen Bereich",high:"gerade hoch"}[ins&&ins.level];
    inner=`
      ${data.demo?`<div class="banner demo">${ICON.info}<span>Beispielangebote. Für echte Preise richte unter Einstellungen den Server ein.</span></div>`:imgNotice()}
      ${lvl?`<div class="banner">${ICON.info}<span>Preise sind ${lvl}${ins.range?`, üblich sind ${eur(ins.range[0])} bis ${eur(ins.range[1])}`:""}.</span></div>`:""}
      <div class="filters" role="group" aria-label="Flüge sortieren und filtern">
        ${[["best","Empfohlen"],["price","Günstigste"],["fast","Schnellste"]].map(([v,l])=>`<button class="chip" data-flsort="${v}" aria-pressed="${UI.flSort===v}">${l}</button>`).join("")}
        <span class="sep" aria-hidden="true"></span>
        <button class="chip" data-fldirect aria-pressed="${UI.flDirect}">Nur Direktflüge</button>
      </div>
      <div class="flights">${offers.length?offers.map(o=>flightCard(t,o,o._i)).join(""):`<div class="empty">Keine Direktflüge gefunden.</div>`}</div>
      <div class="panel-foot"><span>${data.demo?"":`Stand ${timeAgo(data.fetchedAt)}${data.url?` · <a href="${esc(safeUrl(data.url))}" target="_blank" rel="noopener">Alle bei Google Flüge</a>`:""}`}</span><button class="btn sm ghost" data-live="flug" data-fresh="1">${ICON.refresh}Neu suchen</button></div>`;
  }
  return `<section class="panel">
    <div class="panel-head"><h2>${ICON.flug}Flüge</h2><p class="muted small">Preise hin und zurück für ${persons(t.pax)}, so wie Google sie anzeigt. Gebucht wird danach bei der Airline oder über Google Flüge.</p></div>
    ${st.error?`<div class="banner err">${ICON.info}<span>${esc(st.error)}</span></div>`:""}
    ${inner}
  </section>`;
}
function flightCard(t,o,i){
  const first=o.legs[0]||{},last=o.legs[o.legs.length-1]||{};
  const nextDay=last.arr&&first.dep&&last.arr.slice(0,10)>first.dep.slice(0,10);
  const airlines=[...new Set(o.legs.map(l=>l.airline).filter(Boolean))].join(", ");
  const stops=o.layovers.length;
  const id=offerId("flug",o);
  const saved=(t.items.flug||[]).some(x=>x.ref===id);
  const logo=showImg(o.airline_logo||first.logo);
  const link=flightUrl(t);
  return `<article class="fl ${o.best?"best":""}">
    <div class="top">
      <div class="logo">${logo?`<img src="${esc(logo)}" alt="" loading="lazy">`:ICON.flug}</div>
      <div class="main">
        ${o.best?'<span class="tag">Empfohlen</span>':""}
        <div class="times num">${esc(hm(first.dep))} – ${esc(hm(last.arr))}${nextDay?"<small>+1</small>":""}</div>
        <div class="sub">${esc(airlines)}</div>
        <div class="sub">${dur(o.total_duration)} · ${stops?`${stops} Stopp (${o.layovers.map(l=>esc(l.id||l.name)).join(", ")})`:'<span class="tag direct">Direkt</span>'}</div>
      </div>
      <div class="price"><span class="p num">${eur(o.price)}</span><span class="tiny muted">hin und zurück</span></div>
    </div>
    <div class="actions">
      ${link?`<a class="btn primary" href="${esc(link)}" target="_blank" rel="noopener" title="Öffnet die Suche mit deinen Reisedaten bei Google Flüge. Dort siehst du die Anbieter und kannst buchen.">Ansehen ${ICON.ext}</a>`:""}
      <button class="btn ${saved?"saved":""}" data-save="flug" data-i="${i}" aria-pressed="${saved}">${saved?ICON.star:ICON.starO}${saved?"Gemerkt":"Merken"}</button>
    </div>
    ${cmpBlock(t,"flug",o,i)}
  </article>`;
}

/* ----- Unterkünfte ----- */
function hotelLive(t){
  const st=UI.search[t.id+"unterkunft"]||{},data=results(t,"unterkunft");
  let inner;
  if(st.loading)inner=`<div class="hotels" aria-busy="true">${'<div class="skel" style="height:340px"></div>'.repeat(3)}</div>`;
  else if(!data)inner=`<div class="prompt"><span class="bubble">${ICON.unterkunft}</span><p>Unterkünfte in <b>${esc(place(t))}</b> für ${nights(t)} Nächte und ${persons(t.pax)}.</p><button class="btn primary lg" data-live="unterkunft">${ICON.search}Unterkünfte suchen</button></div>`;
  else{
    let offers=data.offers.map((o,i)=>({...o,_i:i}));
    const maxPn=Math.max(0,...offers.map(o=>o.per_night||0));
    if(UI.htMax)offers=offers.filter(o=>o.per_night==null||o.per_night<=UI.htMax);
    if(UI.htRating)offers=offers.filter(o=>(o.rating||0)>=UI.htRating);
    if(UI.htSort==="price")offers.sort((a,b)=>(a.per_night??1e9)-(b.per_night??1e9));
    if(UI.htSort==="rating")offers.sort((a,b)=>(b.rating||0)-(a.rating||0));
    const top=Math.ceil(maxPn/10)*10;
    inner=`
      ${data.demo?`<div class="banner demo">${ICON.info}<span>Beispielangebote mit Platzhalterbildern. Für echte Hotels richte unter Einstellungen den Server ein.</span></div>`:imgNotice()}
      <div class="filters" role="group" aria-label="Unterkünfte sortieren und filtern">
        ${[["best","Empfohlen"],["price","Günstigste"],["rating","Beste Bewertung"]].map(([v,l])=>`<button class="chip" data-htsort="${v}" aria-pressed="${UI.htSort===v}">${l}</button>`).join("")}
        <span class="sep" aria-hidden="true"></span>
        ${[[0,"Alle"],[4,"ab 4,0"],[4.5,"ab 4,5"]].map(([v,l])=>`<button class="chip" data-htrating="${v}" aria-pressed="${UI.htRating===v}">${l}</button>`).join("")}
      </div>
      ${maxPn?`<div class="range"><label for="htMax">Preis bis</label><input type="range" id="htMax" min="20" max="${top}" step="10" value="${UI.htMax||top}"><span><b class="num" id="htMaxV">${eur(UI.htMax||top)}</b> pro Nacht</span></div>`:""}
      <div class="hotels">${offers.length?offers.map(o=>hotelCard(t,o)).join(""):`<div class="empty">Keine Unterkunft passt zu den Filtern.</div>`}</div>
      <div class="panel-foot"><span>${data.demo?"":`Stand ${timeAgo(data.fetchedAt)}${data.url?` · <a href="${esc(safeUrl(data.url))}" target="_blank" rel="noopener">Alle bei Google Hotels</a>`:""}`}</span><button class="btn sm ghost" data-live="unterkunft" data-fresh="1">${ICON.refresh}Neu suchen</button></div>`;
  }
  return `<section class="panel">
    <div class="panel-head"><h2>${ICON.unterkunft}Unterkünfte</h2><p class="muted small">Bewertungen auf einer Skala bis 5. Preise so, wie Google sie anzeigt.</p></div>
    ${st.error?`<div class="banner err">${ICON.info}<span>${esc(st.error)}</span></div>`:""}
    ${inner}
  </section>`;
}
function hotelCard(t,o){
  const id=offerId("unterkunft",o),saved=(t.items.unterkunft||[]).some(x=>x.ref===id);
  const imgs=(o.images&&o.images.length?o.images:[o.image]).filter(Boolean).map(showImg).filter(Boolean);
  const k=t.id+id,idx=(UI.imgIdx[k]||0)%Math.max(1,imgs.length);
  const link=hotelUrl(t,o),bk=bookingUrl(t,o);
  const perNight=o.per_night!=null;
  return `<article class="ht ${saved?"saved":""}">
    <div class="img">${imgs.length?`<img src="${esc(imgs[idx])}" alt="${esc(o.name)}" loading="lazy" referrerpolicy="no-referrer">`:`<span class="noimg">${ICON.unterkunft}</span>`}
      ${o.rating?`<span class="rate">${ICON.star}${esc(String(o.rating).replace(".",","))}${o.reviews?` <span class="muted">(${esc(o.reviews.toLocaleString("de-DE"))})</span>`:""}</span>`:""}
      ${imgs.length>1?`<span class="nav"><button data-img="${esc(k)}" data-n="${imgs.length}" data-d="-1" aria-label="Vorheriges Bild">‹</button><button data-img="${esc(k)}" data-n="${imgs.length}" data-d="1" aria-label="Nächstes Bild">›</button></span>`:""}
    </div>
    <div class="body">
      <span class="eyebrow">${esc(o.type||"Unterkunft")}${o.stars?` · <span class="stars">${"★".repeat(o.stars)}</span>`:""}</span>
      <h3>${esc(o.name)}</h3>
      ${o.amenities&&o.amenities.length?`<div class="am">${o.amenities.slice(0,3).map(a=>`<span>${esc(a)}</span>`).join("")}</div>`:""}
      <div class="priceline"><span class="p num">${eur(perNight?o.per_night:o.total)}</span><span class="muted">${perNight?"pro Nacht":"gesamt"}</span></div>
      ${perNight&&o.total!=null?`<div class="tiny muted">${eur(o.total)} gesamt für ${nights(t)} Nächte</div>`:""}
      <div class="actions">
        <a class="btn primary" href="${esc(link)}" target="_blank" rel="noopener" title="${o.link?"Website der Unterkunft":"Unterkunft bei Google mit Preisen der Anbieter"}">Ansehen ${ICON.ext}</a>
        <button class="btn ${saved?"saved":""}" data-save="unterkunft" data-i="${o._i}" aria-pressed="${saved}">${saved?ICON.star:ICON.starO}${saved?"Gemerkt":"Merken"}</button>
      </div>
      <a class="textlink" href="${esc(bk)}" target="_blank" rel="noopener" title="Diese Unterkunft mit deinen Reisedaten bei Booking.com">Bei Booking.com ansehen ${ICON.ext}</a>
      ${cmpBlock(t,"unterkunft",o,o._i)}
    </div>
  </article>`;
}
/* Links zu einzelnen Angeboten */
function flightUrl(t){const d=results(t,"flug");return safeUrl(d&&d.url)||searchLinks(t,"flug")[0][1];}
function hotelUrl(t,o){
  return safeUrl(o.link)||`https://www.google.com/travel/search?hl=de&gl=de&q=${enc(`${o.name} ${place(t)}`)}&checkin=${t.start}&checkout=${t.end}&adults=${t.pax}`;
}
function bookingUrl(t,o){
  return `https://www.booking.com/searchresults.de.html?ss=${enc(`${o.name}, ${place(t)}`)}&checkin=${t.start}&checkout=${t.end}&group_adults=${t.pax}&no_rooms=1`;
}
function offerId(k,o){
  if(k==="flug")return "f:"+o.legs.map(l=>(l.number||"")+(l.dep||"")).join("/");
  if(k==="aktivitaeten")return "a:"+(o.placeId||o.name);
  return "h:"+(o.token||o.name);
}

/* ----- Aktivitäten ----- */
function activityLive(t){
  const st=UI.search[t.id+"aktivitaeten"]||{},data=results(t,"aktivitaeten");
  let inner;
  if(st.loading)inner=`<div class="hotels" aria-busy="true">${'<div class="skel" style="height:300px"></div>'.repeat(3)}</div>`;
  else if(!data)inner=`<div class="prompt"><span class="bubble">${ICON.aktivitaeten}</span><p>Sehenswürdigkeiten und Aktivitäten in <b>${esc(place(t))}</b>, mit Bewertungen und Fotos.</p><button class="btn primary lg" data-live="aktivitaeten">${ICON.search}Aktivitäten suchen</button>${apiBase()?`<span class="tiny muted">1 Suche von 250 im Monat</span>`:""}</div>`;
  else{
    let list=(Array.isArray(data.places)?data.places:[]).map((o,i)=>({...o,_i:i})).filter(o=>o&&typeof o.name==="string"&&o.name);
    if(UI.acRating)list=list.filter(o=>(+o.rating||0)>=UI.acRating);
    inner=`
      ${data.demo?`<div class="banner demo">${ICON.info}<span>Beispiele mit Platzhalterbildern. Für echte Vorschläge richte unter Einstellungen den Server ein.</span></div>`:imgNotice()}
      <div class="filters" role="group" aria-label="Aktivitäten nach Bewertung filtern">
        ${[[0,"Alle"],[4,"ab 4,0"],[4.5,"ab 4,5"]].map(([v,l])=>`<button class="chip" data-acrating="${v}" aria-pressed="${UI.acRating===v}">${l}</button>`).join("")}
      </div>
      <div class="hotels">${list.length?list.map(o=>activityCard(t,o)).join(""):`<div class="empty">Keine Aktivität passt zum Filter.</div>`}</div>
      <div class="panel-foot"><span>${data.demo?"":stand(data.fetchedAt)}</span><button class="btn sm ghost" data-live="aktivitaeten" data-fresh="1">${ICON.refresh}Neu suchen</button></div>`;
  }
  return `<section class="panel">
    <div class="panel-head"><h2>${ICON.aktivitaeten}Aktivitäten</h2><p class="muted small">Vorschläge von Google Maps mit Bewertungen bis 5. Gemerkte Vorschläge landen unten als Idee.</p></div>
    ${st.error?`<div class="banner err">${ICON.info}<span>${esc(st.error)}</span></div>`:""}
    ${inner}
  </section>`;
}
function activityUrl(t,o){
  return safeUrl(o.website)||`https://www.google.com/maps/search/?api=1&query=${enc(o.name+" "+place(t))}${o.placeId?`&query_place_id=${enc(o.placeId)}`:""}`;
}
function activityCard(t,o){
  const id=offerId("aktivitaeten",o),saved=(t.items.aktivitaeten||[]).some(x=>x.ref===id);
  const img=showImg(o.image);
  return `<article class="ht ac ${saved?"saved":""}">
    <div class="img">${img?`<img src="${esc(img)}" alt="${esc(o.name)}" loading="lazy" referrerpolicy="no-referrer">`:`<span class="noimg">${ICON.aktivitaeten}</span>`}
      ${isNum(o.rating)?`<span class="rate">${ICON.star}${rateTxt(o.rating)}${isNum(o.reviews)?` <span class="muted">(${esc((+o.reviews).toLocaleString("de-DE"))})</span>`:""}</span>`:""}
    </div>
    <div class="body">
      <span class="eyebrow">${esc(o.type||"Aktivität")}</span>
      <h3>${esc(o.name)}</h3>
      ${o.address?`<p class="small muted ln">${ICON.pin}<span>${esc(o.address)}</span></p>`:""}
      <div class="actions">
        <a class="btn primary" href="${esc(activityUrl(t,o))}" target="_blank" rel="noopener" title="${safeUrl(o.website)?"Website":"In Google Maps ansehen"}">Ansehen ${ICON.ext}</a>
        <button class="btn ${saved?"saved":""}" data-save="aktivitaeten" data-i="${o._i}" aria-pressed="${saved}">${saved?ICON.star:ICON.starO}${saved?"Gemerkt":"Merken"}</button>
      </div>
    </div>
  </article>`;
}

/* ----- Parken und Transfer: Anbieter als Karten ----- */
function providerPanel(t,k){
  const stay=k==="transfer"&&chosen(t,"unterkunft");
  const tip=k==="transfer"&&!(stay&&stay.address)?`<div class="banner">${ICON.info}<span>Tipp: Trag bei deiner Unterkunft die Adresse ein. Dann planen die Links die Route direkt dorthin.</span></div>`:"";
  return `<section class="panel">
    <div class="panel-head"><h2>${ICON[k]}${k==="parken"?`Parken am Flughafen ${esc(cityOf(t.from))}`:`Vom Flughafen ${esc(cityOf(t.to))} zur Unterkunft`}</h2>
    <p class="muted small">Die Links sind schon mit deinen Reisedaten ausgefüllt. Hier gibt es keine Live-Preise, also vergleiche beim Anbieter und trag das beste Angebot unten ein.</p></div>
    ${tip}
    <div class="provs">${searchLinks(t,k).map(([n,u])=>{const p=PROV[n]||[k,""];return `<a class="prov" href="${esc(u)}" target="_blank" rel="noopener">
      <span class="bubble">${ICON[p[0]]||ICON[k]}</span>
      <span class="body"><b>${esc(n)}</b>${p[1]?`<span class="small muted">${esc(p[1])}</span>`:""}</span>
      <span class="btn sm primary" aria-hidden="true">Ansehen ${ICON.ext}</span>
    </a>`;}).join("")}</div>
  </section>`;
}

/* ----- Gemerkte Angebote + Links + manuell ----- */
const HINTS={
  flug:"Deine gemerkten Flüge. Markiere einen als Favorit, und wenn du gebucht hast, als Gebucht.",
  parken:"Für Parkplätze gibt es keine freie Schnittstelle. Trag das beste Angebot hier ein, dann zählt es ins Budget.",
  unterkunft:"Deine gemerkten Unterkünfte. Trag die Adresse ein, dann plant der Transfer die Route direkt dorthin.",
  transfer:"Wie kommst du vom Zielflughafen zur Unterkunft und zurück? Bus, Shuttle, Taxi oder Mietwagen.",
  aktivitaeten:"Sammle hier, was dich interessiert. Ideen zählen nicht ins Budget, Favoriten und Gebuchtes schon. Den Status änderst du in der Auswahl."
};
function savedBlock(t,k){
  const order={booked:0,fav:1,idea:2};
  const list=(t.items[k]||[]).slice().sort((a,b)=>order[a.status]-order[b.status]||(+a.price||0)-(+b.price||0));
  const live=k==="flug"||k==="unterkunft"||k==="aktivitaeten";
  const prov=k==="parken"||k==="transfer";
  return `<section class="panel">
    <div class="panel-head"><h2>${live?ICON.starO:ICON.edit}${live?"Gemerkt":"Deine Angebote"}</h2><p class="muted small">${HINTS[k]}</p></div>
    <div class="cands">${list.length?list.map(i=>candView(i,k)).join(""):`<div class="empty">${live?"Noch nichts gemerkt. Tippe oben bei einem Angebot auf „Merken“.":"Noch nichts eingetragen."}</div>`}</div>
    <details ${prov&&!list.length?"open":""}>
      <summary>${prov?ICON.plus:ICON.search}${prov?"Angebot selbst eintragen":"Auf anderen Seiten suchen oder selbst eintragen"}</summary>
      <div class="inner">
        ${prov?"":`<p class="small muted">Diese Links sind schon mit deinen Reisedaten ausgefüllt:</p>
        <div class="linkchips">${searchLinks(t,k).map(([n,u])=>`<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ${ICON.ext}</a>`).join("")}</div>
        <h3>Selbst eintragen</h3>`}
        <form class="grid" id="addForm" data-part="${k}">
          <label for="a_name">Bezeichnung<input id="a_name" required placeholder="${{flug:"z. B. Eurowings, direkt, 08:35",parken:"z. B. Parkhaus P3, überdacht",transfer:"z. B. Shuttlebus zum Hotel",aktivitaeten:"z. B. Bootstour, Kathedrale"}[k]||"z. B. Hotel Sol, Frühstück inkl."}"></label>
          <label for="a_price">Preis gesamt in €<input id="a_price" type="number" min="0" step="1" inputmode="decimal"></label>
          <label for="a_url">Link zum Angebot<input id="a_url" type="url" placeholder="https://…"></label>
          ${k==="unterkunft"?`<label for="a_address">Adresse<input id="a_address" placeholder="Straße, Ort"></label>`:""}
          <label for="a_note" class="full">Notiz<input id="a_note" placeholder="was dir wichtig ist"></label>
          <div class="row full"><button class="btn primary" type="submit">${ICON.plus}Hinzufügen</button></div>
        </form>
      </div>
    </details>
  </section>`;
}
function candView(i,k){
  const u=safeUrl(i.url),img=showImg(i.image);
  return `<div class="cand ${esc(i.status)}">
    ${img?`<img class="thumb ${i.imageIsLogo?"logo":""}" src="${esc(img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<div class="thumb">${ICON[k]}</div>`}
    <div class="info"><h3>${esc(i.name)}</h3>
      ${i.note?`<p class="muted small">${esc(i.note)}</p>`:""}
      ${i.address!==undefined&&k==="unterkunft"?`<input class="addr" data-addr="${esc(i.id)}" aria-label="Adresse der Unterkunft" placeholder="Adresse eintragen" value="${esc(i.address||"")}">`:""}
    </div>
    <div class="price num">${eur(i.price)}</div>
    <div class="actions">
      <select aria-label="Status" data-status="${esc(i.id)}" data-part="${k}">${Object.entries(STATUS).map(([v,l])=>`<option value="${v}" ${i.status===v?"selected":""}>${l}</option>`).join("")}</select>
      ${u?`<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener">Ansehen ${ICON.ext}</a>`:""}
      <button class="btn sm ghost danger" data-del="${esc(i.id)}" data-part="${k}">Entfernen</button>
    </div>
  </div>`;
}

/* ----- Übersicht ----- */
function overview(t){
  const todo=activeParts(t).filter(p=>partState(t,p.k)!=="booked");
  const cards=activeParts(t).map(p=>{
    const st=partState(t,p.k),c=p.k==="aktivitaeten"?null:chosen(t,p.k);
    const acts=p.k==="aktivitaeten"?(t.items.aktivitaeten||[]).filter(i=>i.status!=="idea"):[];
    const name=c?c.name:acts.length?acts.map(a=>a.name).join(", "):"Noch nichts gewählt";
    const img=c&&showImg(c.image);
    const pill={booked:`<span class="pill booked">${ICON.check}gebucht</span>`,fav:'<span class="pill fav">noch buchen</span>',idea:'<span class="pill idea">nur Ideen</span>',open:'<span class="pill open">offen</span>'}[st];
    return `<button class="ovc ${st}" data-tab="${p.k}">
      <span class="img">${img?`<img class="${c.imageIsLogo?"logo":""}" src="${esc(img)}" alt="" referrerpolicy="no-referrer">`:ICON[p.k]}</span>
      <span class="body"><span class="ovtop"><span class="eyebrow">${p.label}</span>${pill}</span><span class="name">${esc(name)}</span><span class="num cost">${partCost(t,p.k)?eur(partCost(t,p.k)):"—"}</span></span>
    </button>`;}).join("");
  const fl=chosen(t,"flug"),stay=chosen(t,"unterkunft"),tr=chosen(t,"transfer"),acts=(t.items.aktivitaeten||[]).filter(i=>i.status!=="idea");
  return `
  <section class="panel">
    <div class="panel-head"><h2>${todo.length?ICON.uebersicht:ICON.check}${todo.length?`Noch ${todo.length} ${todo.length===1?"Baustein":"Bausteine"} offen`:"Alles gebucht. Schönen Urlaub!"}</h2>
    <p class="muted small">Pro Baustein zählt alles Gebuchte, sonst der günstigste Favorit. Bei Aktivitäten zählen alle Favoriten und Gebuchten.</p></div>
    <div class="ov">${cards}</div>
  </section>
  <section class="card">
    <h3>Ablauf</h3>
    <table><tbody>
      ${t.car?`<tr><td class="num">${fmtD(t.start)}</td><td>Auto am Flughafen ${esc(cityOf(t.from))} abstellen, etwa 2,5 Std. vor Abflug</td></tr>`:""}
      <tr><td class="num">${fmtD(t.start)}</td><td>Hinflug ${esc(t.from)} → ${esc(t.to)}${fl?` · ${esc(fl.name)}`:""}</td></tr>
      <tr><td class="num">${fmtD(t.start)}</td><td>${tr?esc(tr.name):"Transfer noch offen"} zu ${stay?esc(stay.name):"Unterkunft (noch offen)"}</td></tr>
      ${acts.map(a=>`<tr><td class="num">vor Ort</td><td>${esc(a.name)}</td></tr>`).join("")}
      <tr><td class="num">${fmtD(t.end)}</td><td>Rückflug ${esc(t.to)} → ${esc(t.from)}</td></tr>
    </tbody></table>
  </section>`;
}

/* ---------- Ereignisse ---------- */
function bind(){
  $$("[data-act]").forEach(b=>b.onclick=()=>action(b.dataset.act,b));
  $$("[data-open]").forEach(b=>b.onclick=()=>go({name:"trip",id:b.dataset.open,tab:"flug"}));
  $$("[data-tab]").forEach(b=>b.onclick=()=>go({...view,tab:b.dataset.tab}));
  $$("[data-live]").forEach(b=>b.onclick=()=>liveSearch(trip(b.dataset.trip||view.id),b.dataset.live,b.dataset.fresh==="1"));
  // Startseite: Flüge und Unterkünfte einer Reise gemeinsam suchen (2 Suchen)
  $$("[data-dealsearch]").forEach(b=>b.onclick=()=>{const t=trip(b.dataset.dealsearch);if(t)Promise.all([liveSearch(t,"flug"),liveSearch(t,"unterkunft")]);});
  $$("[data-acrating]").forEach(b=>b.onclick=()=>{UI.acRating=+b.dataset.acrating;render();});
  $$("[data-exdur]").forEach(b=>b.onclick=()=>{DB.settings.exDur=+b.dataset.exdur;save();render();});
  const xm=$("#x_month");if(xm)xm.onchange=()=>{DB.settings.exMonth=Math.min(12,Math.max(0,+xm.value||0));save();render();};
  const xf=$("#x_from");if(xf){xf.oninput=()=>{xf.value=xf.value.toUpperCase();};xf.onchange=()=>{
    const v=xf.value.trim().toUpperCase();
    if(!v)delete DB.settings.home;
    else if(IATA_RE.test(v))DB.settings.home=v;
    else{toast("Bitte einen dreistelligen Flughafen-Code eingeben, z. B. DUS.");xf.value=homeAirport();return;}
    save();render();};}
  $$("[data-plan]").forEach(b=>b.onclick=()=>{
    const data=exploreData(),d=data&&Array.isArray(data.destinations)&&data.destinations[+b.dataset.plan];if(!d)return;
    const start=DATE_RE.test(d.start||"")?d.start:"";
    go({name:"edit",prefill:{from:exSettings().from,to:IATA_RE.test(d.airport||"")?d.airport:"",place:String(d.name||""),start,end:exEnd(d,start),pax:2}});});
  $$("[data-flsort]").forEach(b=>b.onclick=()=>{UI.flSort=b.dataset.flsort;render();});
  $$("[data-fldirect]").forEach(b=>b.onclick=()=>{UI.flDirect=!UI.flDirect;render();});
  $$("[data-htsort]").forEach(b=>b.onclick=()=>{UI.htSort=b.dataset.htsort;render();});
  $$("[data-htrating]").forEach(b=>b.onclick=()=>{UI.htRating=+b.dataset.htrating;render();});
  const r=$("#htMax");if(r){r.oninput=()=>{$("#htMaxV").textContent=eur(+r.value);};r.onchange=()=>{UI.htMax=+r.value>=+r.max?0:+r.value;render();};}
  $$("[data-img]").forEach(b=>b.onclick=()=>{const k=b.dataset.img,n=+b.dataset.n;UI.imgIdx[k]=((UI.imgIdx[k]||0)+ +b.dataset.d+n)%n;render();});
  $$("[data-cmp]").forEach(b=>b.onclick=()=>cmpClick(b.dataset.trip,b.dataset.cmp,+b.dataset.i));
  $$("[data-save]").forEach(b=>b.onclick=()=>toggleSave(b.dataset.save,+b.dataset.i,b.dataset.trip));
  $$("[data-status]").forEach(s=>s.onchange=()=>{const t=trip(view.id);const i=t.items[s.dataset.part].find(x=>x.id===s.dataset.status);i.status=s.value;save();render();});
  $$("[data-addr]").forEach(s=>s.onchange=()=>{const t=trip(view.id);const i=t.items.unterkunft.find(x=>x.id===s.dataset.addr);i.address=s.value.trim();save();});
  $$("[data-del]").forEach(b=>b.onclick=()=>{
    if(b.dataset.confirm!=="1"){b.dataset.confirm="1";b.textContent="Wirklich entfernen?";return;}
    const t=trip(view.id);t.items[b.dataset.part]=t.items[b.dataset.part].filter(x=>x.id!==b.dataset.del);save();render();});
  const tf=$("#tripForm");if(tf)tf.onsubmit=saveTrip;
  const sf=$("#setForm");if(sf)sf.onsubmit=e=>{e.preventDefault();
    const v=$("#s_api").value.trim().replace(/\/+$/,""),msg=$("#setMsg");
    if(v&&!/^https:\/\//.test(v)){msg.textContent="Bitte eine Adresse eintragen, die mit https:// beginnt.";return;}
    // Nur speichern, wenn sie von config.js abweicht. Sonst gilt immer die aktuelle Adresse aus config.js.
    if(!v||v===(window.URLAUB_API||"").replace(/\/+$/,""))delete DB.settings.api;else DB.settings.api=v;
    save();msg.textContent="Gespeichert.";};
  const af=$("#addForm");if(af)af.onsubmit=e=>{e.preventDefault();
    const name=$("#a_name").value.trim();if(!name){$("#a_name").focus();return;}
    const t=trip(view.id),k=af.dataset.part,p=$("#a_price").value;
    (t.items[k]=t.items[k]||[]).push({id:uid(),name,price:p===""?"":Math.max(0,+p),url:$("#a_url").value.trim(),note:$("#a_note").value.trim(),address:$("#a_address")?$("#a_address").value.trim():undefined,status:"fav"});
    save();render();toast("Hinzugefügt und als Favorit markiert.");};
  const imp=$("#importFile");if(imp)imp.onchange=importData;
  ["#f_from","#f_to"].forEach(s=>{const el=$(s);if(el)el.oninput=()=>{el.value=el.value.toUpperCase();};});
  // Aktiven Reiter in der Leiste sichtbar halten (nur waagerecht, die Seite springt nicht)
  const tb=$(".tabs"),at=tb&&tb.querySelector('[aria-selected="true"]');
  if(tb&&at)tb.scrollLeft=Math.max(0,at.offsetLeft-(tb.clientWidth-at.offsetWidth)/2);
}
function toggleSave(k,i,tid){
  const t=trip(tid||view.id),data=t&&results(t,k);if(!data)return;
  const o=((k==="aktivitaeten"?data.places:data.offers)||[])[i];if(!o)return;
  const id=offerId(k,o);
  t.items[k]=t.items[k]||[];
  const ex=t.items[k].find(x=>x.ref===id);
  if(ex){t.items[k]=t.items[k].filter(x=>x!==ex);save();render();return;}
  let item;
  if(k==="flug"){
    const f=o.legs[0]||{},l=o.legs[o.legs.length-1]||{};
    const airlines=[...new Set(o.legs.map(x=>x.airline).filter(Boolean))].join(", ");
    item={name:`${airlines}, ${hm(f.dep)}–${hm(l.arr)}${o.layovers.length?`, ${o.layovers.length} Stopp`:", direkt"}`,price:o.price??"",url:safeUrl(data.url),note:`Hinflug ${fmtD((f.dep||"").slice(0,10))} · ${dur(o.total_duration)} · Preis hin und zurück`,image:o.airline_logo||f.logo||"",imageIsLogo:true};
  }else if(k==="aktivitaeten"){
    item={name:String(o.name).slice(0,200),price:"",url:activityUrl(t,o),note:String(o.type||"").slice(0,500),image:typeof o.image==="string"?o.image:"",status:"idea"};
  }else{
    item={name:o.name,price:o.total??"",url:hotelUrl(t,o),note:[o.type,o.rating?`★ ${o.rating}`:"",o.per_night!=null?`${eur(o.per_night)}/Nacht`:""].filter(Boolean).join(" · "),image:(o.images&&o.images[0])||o.image||"",address:""};
  }
  // Nach einem Preisvergleich: günstigsten Anbieter übernehmen
  const b=k!=="aktivitaeten"&&cmpBest(t,k,o);
  if(b){item.price=k==="flug"?b.price:cmpTotal(t,b);const u=safeUrl(b.url);if(u)item.url=u;item.note=[item.note,`Günstigster Anbieter: ${b.provider}`].filter(Boolean).join(" · ");}
  t.items[k].push({id:uid(),ref:id,status:"fav",...item});
  save();render();
  toast(view.name==="home"?"Gemerkt. Du findest es in der Reise unter „Gemerkt“.":k==="aktivitaeten"?"Als Idee gemerkt. Du findest es unten unter „Gemerkt“.":"Gemerkt. Du findest es unten unter „Gemerkt“.");
}
async function action(a,b){
  if(a==="new")go({name:"edit"});
  else if(a==="home")go({name:"home"});
  else if(a==="settings")go({name:"settings"});
  else if(a==="edit")go({name:"edit",id:view.id,tab:view.tab});
  else if(a==="back-trip")go({name:"trip",id:view.id,tab:view.tab});
  else if(a==="export")exportData();
  else if(a==="explore")exploreSearch();
  else if(a==="imgok"||a==="imgoff"){try{a==="imgok"?localStorage.setItem(IMG_KEY,"1"):localStorage.removeItem(IMG_KEY);}catch(e){}render();}
  else if(a==="ping"){
    const base=($("#s_api").value||"").trim().replace(/\/+$/,""),msg=$("#setMsg");
    if(!/^https:\/\//.test(base)){msg.textContent="Bitte eine Adresse eintragen, die mit https:// beginnt.";return;}
    msg.textContent="Teste …";
    try{const r=await fetch(base+"/ping");const d=await r.json();msg.textContent=d.ok?"Verbindung klappt. Speichern nicht vergessen.":(d.error||"Unerwartete Antwort.");}
    catch(e){msg.textContent="Keine Verbindung. Stimmt die Adresse, und ist ALLOWED_ORIGIN im Worker richtig gesetzt?";}
  }
  else if(a==="delete"){
    if(b.dataset.confirm!=="1"){b.dataset.confirm="1";b.textContent="Wirklich löschen? Nochmal tippen";return;}
    DB.trips=DB.trips.filter(t=>t.id!==view.id);save();go({name:"home"});}
}
function saveTrip(e){
  e.preventDefault();
  const v=id=>$(id).value.trim();
  const from=v("#f_from").toUpperCase(),to=v("#f_to").toUpperCase(),start=v("#f_start"),end=v("#f_end");
  const msg=$("#formMsg");
  if(!/^[A-Z]{3}$/.test(from)||!/^[A-Z]{3}$/.test(to)){msg.textContent="Bitte Abflug- und Zielflughafen als dreistelligen Code eingeben, z. B. DUS und PMI. Die Liste schlägt beim Tippen Codes vor.";return;}
  if(!start||!end||end<=start){msg.textContent="Bitte Hin- und Rückreise eingeben. Die Rückreise muss nach der Hinreise liegen.";return;}
  const data={from,to,start,end,place:v("#f_place"),name:v("#f_name"),pax:Math.min(9,Math.max(1,+v("#f_pax")||1)),budget:Math.max(0,+v("#f_budget")||0),car:$("#f_car").checked};
  if(view.id){Object.assign(trip(view.id),data);save();go({name:"trip",id:view.id,tab:view.tab||"flug"});}
  else{const t={id:uid(),items:{},...data};DB.trips.push(t);save();go({name:"trip",id:t.id,tab:"flug"});}
}
function exportData(){
  const copy={...DB,trips:DB.trips.map(t=>{const c={...t};delete c.results;return c;})};
  delete copy.explore;
  const blob=new Blob([JSON.stringify(copy,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=`urlaubsplaner-${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);
}
function importData(e){
  const f=e.target.files[0];if(!f)return;
  e.target.value="";
  const r=new FileReader();
  r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||!Array.isArray(d.trips))throw 0;
      const ids=new Set(DB.trips.map(t=>t.id));let n=0,bad=0;
      d.trips.forEach(raw=>{const t=cleanTrip(raw);if(!t){bad++;return;}if(ids.has(t.id))return;ids.add(t.id);DB.trips.push(t);n++;});
      save();render();toast(`${n} Reise(n) importiert.${bad?` ${bad} fehlerhafte Reise(n) übersprungen.`:""}`);}
    catch(err){toast("Die Datei ließ sich nicht lesen. Bitte eine Exportdatei des Urlaubsplaners wählen.");}};
  r.readAsText(f);
}
/* Prüft eine Reise aus einer Datei oder dem Speicher und behält nur gültige Werte */
const ID_RE=/^[a-z0-9]{1,20}$/,IATA_RE=/^[A-Z]{3}$/,DATE_RE=/^\d{4}-\d{2}-\d{2}$/;
const str=(v,max)=>typeof v==="string"?v.slice(0,max):"";
const imgUrl=v=>{const s=str(v,200000);return /^data:image\//.test(s)?s:safeUrl(s.slice(0,2000));};
function cleanItem(i){
  if(!i||typeof i!=="object"||typeof i.name!=="string"||!i.name.trim())return null;
  const p=+i.price;
  const c={id:ID_RE.test(i.id)?i.id:uid(),name:str(i.name,200),price:i.price===""||i.price==null||!Number.isFinite(p)?"":Math.max(0,p),
    url:safeUrl(str(i.url,2000)),note:str(i.note,500),status:["idea","fav","booked"].includes(i.status)?i.status:"idea",
    image:imgUrl(i.image),imageIsLogo:i.imageIsLogo===true};
  if(typeof i.ref==="string")c.ref=i.ref.slice(0,500);
  if(i.address!==undefined)c.address=str(i.address,300);
  return c;
}
function cleanTrip(t){
  if(!t||typeof t!=="object")return null;
  const from=str(t.from,3).toUpperCase(),to=str(t.to,3).toUpperCase(),start=str(t.start,10),end=str(t.end,10);
  if(!IATA_RE.test(from)||!IATA_RE.test(to)||!DATE_RE.test(start)||!DATE_RE.test(end)||end<=start)return null;
  const items={};
  PARTS.forEach(({k})=>{const l=t.items&&t.items[k];if(Array.isArray(l))items[k]=l.map(cleanItem).filter(Boolean);});
  return {id:ID_RE.test(t.id)?t.id:uid(),from,to,start,end,place:str(t.place,120),name:str(t.name,120),
    pax:Math.min(9,Math.max(1,Math.round(+t.pax)||1)),budget:Math.max(0,+t.budget||0),car:t.car===true,items};
}
/* Vorbelegung für das Formular „Neue Reise“ (aus der Inspiration). Nur gültige Werte übernehmen. */
function cleanPrefill(p){
  if(!p||typeof p!=="object")return {};
  const o={};
  if(IATA_RE.test(p.from||""))o.from=p.from;
  if(IATA_RE.test(p.to||""))o.to=p.to;
  if(typeof p.place==="string")o.place=p.place.slice(0,120);
  if(DATE_RE.test(p.start||"")){o.start=p.start;if(DATE_RE.test(p.end||"")&&p.end>p.start)o.end=p.end;}
  if(Number.isInteger(p.pax)&&p.pax>=1&&p.pax<=9)o.pax=p.pax;
  return o;
}
function toast(text){
  $$(".toast").forEach(x=>x.remove());
  const d=document.createElement("div");d.className="toast";d.setAttribute("role","status");d.textContent=text;document.body.appendChild(d);setTimeout(()=>d.remove(),3500);
}

/* ---------- Start ---------- */
$("#airports").innerHTML=Object.entries(AIRPORTS).map(([c,n])=>`<option value="${c}">${n}</option>`).join("");
load();view=hashToView(location.hash);render();restorePos();
