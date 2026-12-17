let leaflet;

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
  const summary = form.querySelector(".location-summary");
  const message = dialog.querySelector(".location-message");
  const confirm = dialog.querySelector("[data-location-confirm]");
  const locate = dialog.querySelector("[data-location-device]");
  let map, marker, pending, operation = 0;

  function refresh() {
    const attached = coordinates(lat.value, lon.value) || legacy.value;
    summary.textContent = t(attached ? "location_attached" : "location_optional");
    open.textContent = t(attached ? "location_change" : "location_choose");
    remove.hidden = !attached;
  }

  function selectPoint(point) {
    pending = point;
    confirm.disabled = false;
    message.textContent = t("location_selected");
    if (marker) marker.setLatLng(point);
    else if (map) marker = window.L.circleMarker(point, {radius: 8, weight: 3, color: "#fff", fillColor: "#156252", fillOpacity: 1, interactive: false}).addTo(map);
  }

  open.onclick = async () => {
    const attempt = ++operation;
    pending = coordinates(lat.value, lon.value);
    confirm.disabled = !pending;
    locate.disabled = false;
    message.textContent = t("location_loading");
    dialog.showModal();
    try {
      const L = await loadMap();
      if (!dialog.open || attempt !== operation) return;
      const center = pending || [41.3111, 69.2797];
      map = L.map(dialog.querySelector(".location-map"), {maxZoom: 19});
      map.setView(center, pending ? 16 : 12);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      }).addTo(map).on("tileerror", () => {
        if (!pending) message.textContent = t("location_map_error");
      });
      map.on("click", ({latlng}) => selectPoint([latlng.lat, latlng.wrap().lng]));
      dialog.querySelector("[data-location-center]").disabled = false;
      if (pending) selectPoint(pending);
      else message.textContent = t("location_hint");
    } catch {
      if (dialog.open && attempt === operation) message.textContent = t("location_map_error");
    }
  };

  locate.onclick = async () => {
    const attempt = operation;
    locate.disabled = true;
    message.textContent = t("location_loading");
    try {
      const point = await deviceLocation();
      if (!dialog.open || operation !== attempt) return;
      selectPoint(point);
      map?.setView(point, 17);
    } catch {
      if (dialog.open && operation === attempt) message.textContent = t("location_device_error");
    } finally {
      if (operation === attempt) locate.disabled = false;
    }
  };
  dialog.querySelector("[data-location-center]").onclick = () => {
    if (!map) return;
    const center = map.getCenter().wrap();
    selectPoint([center.lat, center.lng]);
  };
  dialog.querySelector("[data-location-close]").onclick = () => dialog.close();
  confirm.onclick = () => {
    if (!pending) return;
    lat.value = pending[0].toFixed(6);
    lon.value = pending[1].toFixed(6);
    legacy.value = "";
    refresh();
    dialog.close();
  };
  remove.onclick = () => {
    lat.value = lon.value = legacy.value = "";
    refresh();
    open.focus();
  };
  dialog.addEventListener("close", () => {
    operation++;
    map?.remove();
    map = marker = undefined;
    dialog.querySelector("[data-location-center]").disabled = true;
  });
  return refresh;
}
