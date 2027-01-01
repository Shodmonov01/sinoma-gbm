let leaflet;
const tashkent = [41.3111, 69.2797];

function loadMap() {
  leaflet ??= Promise.all([
    loadAsset("link", {rel: "stylesheet", href: "/vendor/leaflet.css"}),
    loadAsset("script", {src: "/vendor/leaflet.js"}),
  ]).then(() => window.L).catch(error => {
    leaflet = undefined;
    throw error;
  });
  return leaflet;
}

function loadAsset(tag, attributes) {
  return new Promise((resolve, reject) => {
    const element = Object.assign(document.createElement(tag), attributes);
    element.onload = resolve;
    element.onerror = () => {
      element.remove();
      reject(new Error("map"));
    };
    document.head.append(element);
  });
}

// Coordinate-only grid: no inferred roads or terrain. Visible under missing basemap tiles.
function addCoordinateGrid(L,map) {
  const Grid=L.GridLayer.extend({
    createTile(coords) {
      const canvas=document.createElement("canvas");
      const size=this.getTileSize();
      canvas.width=size.x; canvas.height=size.y;
      const ctx=canvas.getContext("2d");
      ctx.fillStyle="#edf3ef";ctx.fillRect(0,0,size.x,size.y);
      ctx.strokeStyle="#c5d8d0";ctx.lineWidth=1;ctx.setLineDash([3,5]);
      for(const offset of [0,64,128,192]){
        ctx.beginPath();ctx.moveTo(offset,0);ctx.lineTo(offset,size.y);ctx.stroke();
        ctx.beginPath();ctx.moveTo(0,offset);ctx.lineTo(size.x,offset);ctx.stroke();
      }
      ctx.setLineDash([]);ctx.fillStyle="#66877a";ctx.font="10px system-ui";
      const corner=map.unproject(L.point(coords.x*size.x,coords.y*size.y),coords.z);
      const precision=Math.max(1,Math.min(5,Math.floor(coords.z/3)));
      ctx.fillText(corner.lat.toFixed(precision)+"° N",6,14);
      ctx.fillText(corner.lng.toFixed(precision)+"° E",6,27);
      return canvas;
    }
  });
  new Grid({pane:"tilePane",zIndex:0,maxZoom:19,opacity:1}).addTo(map);
  L.control.scale({imperial:false,maxWidth:100}).addTo(map);
}

export function coordinates(lat, lon) {
  if ([lat, lon].some(value => value == null || String(value).trim() === "")) return null;
  const point = [Number(lat), Number(lon)];
  if (!point.every(Number.isFinite) || Math.abs(point[0]) > 90 || Math.abs(point[1]) > 180) return null;
  return point;
}

export function yandexMapUrls([lat, lon]) {
  const position = `${lon},${lat}`;
  const map = new URL("https://yandex.uz/maps/");
  map.search = new URLSearchParams({ll: position, z: "16", pt: `${position},pm2rdm`});
  const widget = new URL("https://yandex.uz/map-widget/v1/");
  widget.search = map.search;
  const route = new URL("https://yandex.uz/maps/");
  route.searchParams.set("rtext", `~${lat},${lon}`);
  return {map: map.href, widget: widget.href, route: route.href};
}

export function yandexFrame(src, title) {
  const frame = document.createElement("iframe");
  frame.title = title;
  frame.referrerPolicy = "no-referrer";
  frame.src = src;
  return frame;
}

function yandexWidgetUrl(mapUrl) {
  const widget = new URL("https://yandex.uz/map-widget/v1/");
  widget.search = new URL(mapUrl).search;
  return widget.href;
}

// The overview uses only the orders already authorized by the journal API.
const orderColors = {accepted:"#16775c", pending:"#c7831d", rejected:"#bd4a46", cancelled:"#7b8794"};
export function straightDistance(a, b) {
  const rad = Math.PI / 180;
  const dLat = (b[0]-a[0])*rad, dLon = (b[1]-a[1])*rad;
  const x = Math.sin(dLat/2)**2 + Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin(dLon/2)**2;
  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1,x)));
}
export function plantRouteUrl(from, to) {
  const url = new URL("https://yandex.uz/maps/");
  url.searchParams.set("rtext", from.join(",")+"~"+to.join(","));
  url.searchParams.set("rtt", "auto");
  return url.href;
}

export function bindOverview(root, {t, mode, view="osm", selectedOrder, plantPoints, onOpen, onPlantsChange, locale}) {
  const mapBox = root.querySelector(".overview-map");
  const count = root.querySelector(".overview-count");
  const list = root.querySelector(".overview-objects");
  const detail = root.querySelector(".overview-detail");
  const status = root.querySelector(".overview-map-status");
  const fitButton = root.querySelector("[data-fit-overview]");
  let current = [], selected = selectedOrder, map, layer, route, disposed = false, fitNext = true, started = false;
  let yandexFocus = view==="satellite";
  let shownYandexUrl = "";
  const el = (tag, cls, value) => {
    const n = document.createElement(tag); if (cls) n.className=cls;
    if (value != null) n.textContent=String(value); return n;
  };
  const pointFor = r => coordinates(r.data.lat,r.data.lon);
  const format = n => Number(n).toLocaleString(locale,{maximumFractionDigits:1});
  const plantPoint = n => plantPoints[n] || null;
  const dist = row => pointFor(row) && plantPoint(row.plant) ? straightDistance(plantPoint(row.plant),pointFor(row)) : null;
  const distanceText = r => {const d=dist(r); return d==null ? "—" : format(d)+" "+t("overview_km");};
  function link(label, href) {
    const a=el("a","overview-link",label); a.href=href;a.target="_blank";a.rel="noopener noreferrer";return a;
  }
  function select(number, focusMap=false) {
    selected = number;
    if(view!=="osm")yandexFocus=focusMap;
    renderList(); renderDetail(); draw();
    const row=current.find(r=>r.number===number), p=row&&pointFor(row);
    if(focusMap&&map&&p) {
      const from=mode==="logistics"&&plantPoint(row.plant);
      if(from) map.fitBounds([from,p],{padding:[48,48],maxZoom:15,animate:true,duration:.45});
      else map.flyTo(p,Math.max(map.getZoom(),14),{duration:.45});
    }
  }
  function renderList() {
    list.replaceChildren();
    const rows=mode==="logistics" ? [...current].sort((a,b)=> (dist(a)??Infinity)-(dist(b)??Infinity)) : current;
    if (!rows.length) list.append(el("p","hint",t("no_results")));
    for(const row of rows){
      const b=el("button","overview-object"); b.type="button"; b.setAttribute("aria-pressed",String(selected===row.number));
      const top=el("span","overview-object-top");
      const dot=el("i","overview-dot"); dot.style.background=orderColors[row.status]||"#64748b";
      top.append(dot,el("strong","",row.data.project||row.data.company||row.number),el("span","overview-qty",format(row.volume)+" m³"));
      const meta=el("span","overview-meta",row.number+" · "+t("plant")+" №"+row.plant+" · "+t(row.status));
      b.append(top,meta,el("span","overview-meta",pointFor(row)?(mode==="logistics"? t("overview_direct")+": "+distanceText(row):row.delivery):t("overview_no_point")));
      b.onclick=()=>select(row.number,true); list.append(b);
    }
  }
  function renderDetail(){
    detail.replaceChildren();
    const row=current.find(r=>r.number===selected);
    if (!row) {detail.append(el("p","hint",t("overview_select"))); return;}
    const p=pointFor(row), origin=plantPoint(row.plant);
    const header=el("div","overview-detail-head");
    header.append(el("strong","",row.data.project||row.data.company||row.number),el("span","status "+row.status,t(row.status)));
    detail.append(header,el("p","overview-meta",row.number+" · "+(row.data.company||"—")+" · "+t("plant")+" №"+row.plant),
      el("p","overview-meta",row.data.address||t("overview_no_point")),
      el("p","overview-detail-metric",format(row.volume)+" m³ · "+row.delivery+(row.data.first_truck?" · "+row.data.first_truck:"")));
    if(mode==="logistics"&&view!=="roads"){
      detail.append(el("p","overview-meta",t("overview_direct")+": "+distanceText(row)));
      if(row.data.distance_km!=null && row.data.distance_km!=="") detail.append(el("p","overview-meta",t("overview_declared")+": "+row.data.distance_km+" "+t("overview_km")));
    }
    const actions=el("div","overview-detail-actions");
    const open=el("button","secondary",t("overview_open"));open.type="button";open.onclick=()=>onOpen(row.number);actions.append(open);
    if(p){
      actions.append(link(t("open_yandex_map"),yandexMapUrls(p).map));
      if(mode==="logistics"&&origin) actions.append(link(t("build_route"),plantRouteUrl(origin,p)));
    }
    detail.append(actions);
  }
  function drawYandex(){
    const row = current.find(item=>item.number===selected);
    const point = row && pointFor(row);
    const origin = row && plantPoint(row.plant);
    const needsPoint = view==="roads" || view==="satellite" && yandexFocus;
    const message = needsPoint&&!point ? "overview_yandex_selected"
      : view==="roads"&&!origin ? "overview_yandex_origin" : "";
    if(message){
      shownYandexUrl="";
      mapBox.replaceChildren(el("p","overview-map-placeholder",t(message)));
      status.replaceChildren();
      return;
    }
    const located = current.filter(pointFor);
    let mapUrl;
    if(view==="roads"){
      mapUrl = new URL(plantRouteUrl(origin,point));
      mapUrl.searchParams.set("mode","routes");
    }else{
      const visible = yandexFocus&&point ? [row] : located.slice(0,30);
      const center = visible.length ? visible.map(pointFor).reduce(([lat,lon],[y,x])=>
        [lat+y/visible.length,lon+x/visible.length],[0,0]) : tashkent;
      const pins = visible.map(item=>pointFor(item).slice().reverse().join(","));
      mapUrl = new URL("https://yandex.uz/maps/");
      mapUrl.search = new URLSearchParams({ll:center.slice().reverse().join(","),z:yandexFocus&&point?(view==="satellite"?"18":"16"):"11",l:view==="satellite"?"sat,skl":"map"});
      if(pins.length)mapUrl.searchParams.set("pt",pins.join("~"));
    }
    const url = yandexWidgetUrl(mapUrl);
    if(shownYandexUrl!==url){
      shownYandexUrl=url;
      mapBox.replaceChildren(yandexFrame(url,view==="roads"?t("overview_yandex_route"):t("overview_objects")));
    }
    status.replaceChildren(link(t("open_yandex_map"),mapUrl.href));
    if(view!=="roads"&&!yandexFocus&&located.length>30)status.append(" · "+t("overview_yandex_limit"));
  }
  function draw(){
    if(view!=="osm"){if(!disposed)drawYandex();return;}
    if(!map||disposed)return;
    layer.clearLayers(); route?.remove();route=undefined;
    const bounds=[];
    for(const [id,point] of Object.entries(plantPoints)){
      if(!point)continue;
      const marker=window.L.circleMarker(point,{radius:12,color:"#fff",weight:3,fillColor:"#243d49",fillOpacity:1}).addTo(layer);
      const label=el("span","",t("plant")+" №"+id);
      marker.bindTooltip(label,{permanent:true,direction:"top",offset:[0,-10]});bounds.push(point);
    }
    for(const row of current){
      const p=pointFor(row);if(!p)continue;
      const active=row.number===selected;
      const marker=window.L.circleMarker(p,{radius:active?13:9,color:active?"#153d35":"#fff",weight:active?4:2,fillColor:orderColors[row.status]||"#64748b",fillOpacity:1}).addTo(layer);
      marker.bindTooltip(el("span","",(row.data.project||row.number)+" · "+format(row.volume)+" m³"));
      marker.on("click",()=>select(row.number));bounds.push(p);
    }
    const row=current.find(r=>r.number===selected);
    if(mode==="logistics"&&row&&pointFor(row)&&plantPoint(row.plant)){
      route=window.L.polyline([plantPoint(row.plant),pointFor(row)],{color:"#176b60",weight:3,dashArray:"7 7",interactive:false}).addTo(map);
      route.bringToBack();
    }
    if(fitNext){
      fitNext=false;
      if(bounds.length)map.fitBounds(bounds,{padding:[42,42],maxZoom:15,animate:false});
      else map.setView(tashkent,11);
    }
  }
  function start(){
    if(started)return;started=true;
    if(view!=="osm")return;
    status.textContent=t("location_loading");
    loadMap().then(L=>{
      if(disposed||!root.isConnected)return;
      map=L.map(mapBox,{maxZoom:19,zoomAnimation:false}).setView(tashkent,11);
      layer=L.layerGroup().addTo(map);
      status.textContent="";
      addCoordinateGrid(L,map);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map).on("tileerror",()=>{status.textContent=t("overview_tiles_error");});
      requestAnimationFrame(()=>{if(!disposed){map.invalidateSize();draw();}});
    }).catch(()=>{if(!disposed) status.textContent=t("location_map_error");});
  }
  fitButton.onclick=()=>{fitNext=true;yandexFocus=false;draw();};
  if(mode==="logistics"){
    const fields=root.querySelector(".overview-plants");
    for(const id of [1,2]){
      const input=fields.querySelector('[data-plant-point="'+id+'"]');
      input.value=plantPoint(id)?.join(", ")||"";
      input.onchange=()=>{
        const raw=input.value.trim(), parts=raw.split(",").map(v=>v.trim());
        const p=raw&&parts.length===2?coordinates(...parts):null;
        if(raw&&!p){input.setCustomValidity(t("overview_coordinate_error"));input.reportValidity();return;}
        input.setCustomValidity("");plantPoints[id]=p;
        onPlantsChange?.(plantPoints);
        fitNext=true;renderList();renderDetail();draw();
      };
      input.oninput=()=>input.setCustomValidity("");
    }
  }
  return {
    get selectedOrder(){return selected;},
    update(rows){
      current=rows;
      if(!current.some(r=>r.number===selected)){
        selected=current.find(pointFor)?.number||current[0]?.number;
        yandexFocus=view==="satellite";
      }
      const mapped=current.filter(pointFor).length;
      count.textContent=mapped+" / "+current.length+" · "+t("overview_mapped")+" · "+format(current.reduce((s,r)=>s+Number(r.volume||0),0))+" m³";
      fitNext=true;renderList();renderDetail();start();draw();
    },
    resize(){if(map&&!disposed){map.invalidateSize();fitNext=true;draw();}},
    dispose(){disposed=true;map?.remove();}
  };
}

async function searchAddresses(query, signal) {
  const url = new URL("https://photon.komoot.io/api/");
  url.search = new URLSearchParams({q: query, countrycode: "UZ", limit: "6"});
  const response = await fetch(url, {signal, credentials: "omit", referrerPolicy: "no-referrer"});
  if (!response.ok) throw new Error("address");
  const {features} = await response.json();
  const matches = new Map();
  for (const {geometry, properties} of features) {
    if (geometry?.type !== "Point" || !properties) continue;
    const [lon, lat] = geometry.coordinates;
    const point = coordinates(lat, lon);
    const {name, street, housenumber, locality, district, city, county, state} = properties;
    const streetAddress = street && [street, housenumber].filter(Boolean).join(" ");
    const title = name === street || name === housenumber ? streetAddress || name : name || streetAddress;
    const context = [...new Set([streetAddress, locality, district, city || county, state].filter(value => value && value !== title))].join(", ");
    const label = [title, context].filter(Boolean).join(", ");
    if (point && label && !matches.has(label)) matches.set(label, {title: title || context, context: title ? context : "", label, point});
  }
  return [...matches.values()];
}

function deviceLocation() {
  return new Promise((resolve, reject) => {
    const manager = window.Telegram?.WebApp?.initData && window.Telegram.WebApp.LocationManager;
    const timer = setTimeout(() => reject(new Error("location")), 18000);
    const finish = (lat, lon) => {
      clearTimeout(timer);
      const point = coordinates(lat, lon);
      if (point) resolve(point);
      else reject(new Error("location"));
    };
    const browserLocation = () => {
      if (!navigator.geolocation) return finish();
      navigator.geolocation.getCurrentPosition(
        ({coords}) => finish(coords.latitude, coords.longitude),
        () => finish(),
        {enableHighAccuracy: true, timeout: 12000, maximumAge: 0},
      );
    };
    if (manager?.init && manager.getLocation) {
      manager.init(() => {
        if (!manager.isLocationAvailable) return browserLocation();
        manager.getLocation(value => finish(value?.latitude, value?.longitude));
      });
    } else browserLocation();
  });
}

export function bindLocation(form, t) {
  const dialog = form.querySelector(".location-dialog");
  const open = form.querySelector("[data-location-open]");
  const remove = form.querySelector("[data-location-remove]");
  const lat = form.elements.lat;
  const lon = form.elements.lon;
  const legacy = form.elements.map_url;
  const address = form.elements.address;
  const summary = form.querySelector(".location-summary");
  const message = dialog.querySelector(".location-message");
  const mapContainer = dialog.querySelector(".location-map");
  const query = dialog.querySelector("#location-query");
  const search = dialog.querySelector("[data-location-search]");
  const searchStatus = dialog.querySelector(".location-search-status");
  const results = dialog.querySelector("#location-results");
  const center = dialog.querySelector("[data-location-center]");
  const confirm = dialog.querySelector("[data-location-confirm]");
  const locate = dialog.querySelector("[data-location-device]");
  const addressCache = new Map();
  let map, marker, pending, selectedAddress, request, operation = 0, pointChanges = 0;

  function refresh() {
    const attached = coordinates(lat.value, lon.value) || legacy.value;
    summary.textContent = t(attached ? "location_attached" : "location_optional");
    open.textContent = t(attached ? "location_change" : "location_choose");
    remove.hidden = !attached;
  }

  function selectPoint(point) {
    pointChanges++;
    pending = point;
    confirm.disabled = false;
    message.textContent = t("location_selected");
    if (marker) marker.setLatLng(point);
    else if (map) marker = window.L.circleMarker(point, {radius: 8, weight: 3, color: "#fff", fillColor: "#156252", fillOpacity: 1, interactive: false}).addTo(map);
  }

  function clearResults() {
    results.hidden = true;
    results.replaceChildren();
    searchStatus.textContent = "";
  }

  function cancelSearch() {
    request?.abort();
    request = undefined;
    search.disabled = false;
    clearResults();
  }

  function showResults(matches) {
    searchStatus.textContent = matches.length ? "" : t("location_search_empty");
    for (const {title, context, label, point} of matches) {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "product-option location-result";
      const name = document.createElement("span");
      name.textContent = title;
      button.append(name);
      if (context) {
        const details = document.createElement("span");
        details.className = "hint";
        details.textContent = context;
        button.append(details);
      }
      button.onclick = () => {
        selectedAddress = query.value = label;
        clearResults();
        map?.setView(point, 17);
        selectPoint(point);
        confirm.focus({preventScroll: true});
      };
      item.append(button);
      results.append(item);
    }
    results.hidden = !matches.length;
  }

  search.onclick = async () => {
    if (request) return;
    clearResults();
    const value = query.value.trim().replace(/\s+/g, " ");
    if (value.length < 3) {
      searchStatus.textContent = t("location_search_short");
      query.focus();
      return;
    }
    const cacheKey = value.toLowerCase();
    if (addressCache.has(cacheKey)) {
      showResults(addressCache.get(cacheKey));
      return;
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    request = controller;
    search.disabled = true;
    searchStatus.textContent = t("location_loading");
    try {
      const matches = await searchAddresses(value, controller.signal);
      if (request !== controller || !dialog.open) return;
      addressCache.set(cacheKey, matches);
      showResults(matches);
    } catch {
      if (request === controller && dialog.open) searchStatus.textContent = t("location_search_error");
    } finally {
      clearTimeout(timeout);
      if (request === controller) {
        request = undefined;
        search.disabled = false;
      }
    }
  };
  query.oninput = cancelSearch;
  query.onkeydown = event => {
    if (event.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      search.click();
    } else if (event.key === "ArrowDown" && !results.hidden) {
      event.preventDefault();
      results.querySelector("button")?.focus();
    }
  };

  open.onclick = async () => {
    const attempt = ++operation;
    pending = coordinates(lat.value, lon.value);
    selectedAddress = "";
    query.value = address.value;
    cancelSearch();
    confirm.disabled = !pending;
    locate.disabled = false;
    center.disabled = true;
    message.textContent = t("location_loading");
    dialog.showModal();
    try {
      const L = await loadMap();
      if (!dialog.open || attempt !== operation) return;
      map = L.map(mapContainer, {maxZoom: 19});
      map.attributionControl.setPrefix('<a href="https://leafletjs.com/" target="_blank" rel="noopener noreferrer">Leaflet</a>');
      map.setView(pending || tashkent, pending ? 17 : 12);
      addCoordinateGrid(L,map);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      }).addTo(map).on("tileerror", () => {
        if (!pending) message.textContent = t("location_map_error");
      });
      map.on("click", ({latlng}) => selectPoint([latlng.lat, latlng.wrap().lng]));
      center.disabled = false;
      if (pending) selectPoint(pending);
      else message.textContent = t("location_hint");
    } catch {
      if (dialog.open && attempt === operation && !pending) message.textContent = t("location_map_error");
    }
  };

  locate.onclick = async () => {
    const attempt = operation;
    const before = pointChanges;
    locate.disabled = true;
    message.textContent = t("location_loading");
    try {
      const point = await deviceLocation();
      if (!dialog.open || operation !== attempt || pointChanges !== before) return;
      selectedAddress = "";
      selectPoint(point);
      map?.setView(point, 17);
    } catch {
      if (dialog.open && operation === attempt && pointChanges === before) message.textContent = t("location_device_error");
    } finally {
      if (operation === attempt) locate.disabled = false;
    }
  };
  center.onclick = () => {
    if (!map) return;
    const point = map.getCenter().wrap();
    selectPoint([point.lat, point.lng]);
  };
  dialog.querySelector("[data-location-close]").onclick = () => dialog.close();
  confirm.onclick = () => {
    if (!pending) return;
    lat.value = pending[0].toFixed(6);
    lon.value = pending[1].toFixed(6);
    legacy.value = "";
    if (selectedAddress) address.value = selectedAddress;
    refresh();
    dialog.close();
  };
  remove.onclick = () => {
    lat.value = lon.value = legacy.value = "";
    refresh();
    open.focus();
  };
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    operation++;
    cancelSearch();
    map?.remove();
    map = marker = undefined;
  });
  return refresh;
}
