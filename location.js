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
