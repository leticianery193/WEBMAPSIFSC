const imageBounds = [
  [-27.5959721, -48.5444433],
  [-27.5914537, -48.5396285],
];

const map = L.map("map", {
  crs: L.CRS.EPSG3857,
  zoomControl: true,
  maxZoom: 24,
  zoomSnap: 1,
});

const orthophotoBounds = L.latLngBounds(imageBounds);

const orthophotoOverviewPane = map.createPane("orthophotoOverviewPane");
orthophotoOverviewPane.style.zIndex = "410";
const orthophotoDetailPane = map.createPane("orthophotoDetailPane");
orthophotoDetailPane.style.zIndex = "420";

map.fitBounds(orthophotoBounds, {
  padding: [120, 120],
  maxZoom: 17,
});

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxNativeZoom: 19,
  maxZoom: 24,
  attribution:
    '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
}).addTo(map);

const orthophotoOverview = L.imageOverlay(
  "./dados/ortofoto-ifsc-3857.png",
  orthophotoBounds,
  {
    alt: "Ortofoto do câmpus Florianópolis do IFSC",
    opacity: 0.92,
    pane: "orthophotoOverviewPane",
  },
).addTo(map);

orthophotoOverview.on("error", (event) => {
  console.error("Não foi possível carregar a ortofoto web.", event);
});

const orthophotoDetails = L.tileLayer(
  "./dados/ortofoto-tiles/{z}/{x}/{y}.webp",
  {
    pane: "orthophotoDetailPane",
    minZoom: 18,
    maxNativeZoom: 22,
    maxZoom: 24,
    bounds: orthophotoBounds,
    opacity: 0.92,
    attribution: "Ortofoto: IFSC",
  },
).addTo(map);

orthophotoDetails.on("tileerror", (event) => {
  console.error("Não foi possível carregar um tile da ortofoto.", event);
});

const areaPane = map.createPane("areaPane");
areaPane.style.zIndex = "470";
const quadraPane = map.createPane("quadraPane");
quadraPane.style.zIndex = "450";
const blocosPane = map.createPane("blocosPane");
blocosPane.style.zIndex = "460";

const layerControl = L.control
  .layers({}, {}, { collapsed: false })
  .addTo(map);

const vectorLayers = [
  {
    name: "Área geral",
    url: "./dados/vetores/ifsc_area.geojson",
    pane: "areaPane",
    style: {
      color: "#17352b",
      weight: 2.5,
      opacity: 0.95,
      dashArray: "7 4",
      fill: false,
    },
  },
  {
    name: "Quadra",
    url: "./dados/vetores/quadra_ifsc.geojson",
    pane: "quadraPane",
    style: {
      color: "#006d91",
      weight: 1.8,
      fillColor: "#50c8ed",
      fillOpacity: 0.24,
    },
  },
  {
    name: "Blocos",
    url: "./dados/vetores/ifsc_blocos.geojson",
    pane: "blocosPane",
    style: {
      color: "#8a3d08",
      weight: 1.2,
      fillColor: "#ffb703",
      fillOpacity: 0.3,
    },
  },
];

async function loadVectorLayer({ name, url, pane, style }) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ao carregar ${url}`);
    }

    const data = await response.json();
    if (data.type !== "FeatureCollection" || !Array.isArray(data.features)) {
      throw new Error(`Formato GeoJSON inválido em ${url}`);
    }

    const layer = L.geoJSON(data, { pane, style }).addTo(map);
    layerControl.addOverlay(layer, `${name} (${data.features.length})`);
    console.info(`Camada ${name} carregada: ${data.features.length} feições.`);
  } catch (error) {
    console.error(`Não foi possível carregar a camada ${name}.`, error);
  }
}

vectorLayers.forEach((layer) => loadVectorLayer(layer));

L.control
  .scale({
    position: "bottomleft",
    metric: true,
    imperial: false,
    maxWidth: 160,
  })
  .addTo(map);
