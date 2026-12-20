/**
 * MapStory — Full Client-Side Flight & Travel Visualizer
 * Inspired by Flightradar24 & Flighty Aviation Models, with 3D Globe Maps and Multi-Aspect Ratios.
 * Powered by MapLibre GL JS, OpenFreeMap vector tiles, Turf.js Geodesics, and MediaRecorder.
 */

// Basemap tiles come from OpenFreeMap's public instance: free, no API key,
// and CORS-enabled, so the WebGL canvas stays export-safe. The TileJSON uses
// the OpenMapTiles schema, matching the source layers styled below.
const BASEMAP_TILEJSON_URL = 'https://tiles.openfreemap.org/planet';
const BASEMAP_SOURCE_ID = 'openmaptiles';
const BASEMAP_ATTRIBUTION = '<a href="https://openfreemap.org">OpenFreeMap</a> © <a href="https://openmaptiles.org">OpenMapTiles</a> Data from <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>';
const BASEMAP_EXPORT_ATTRIBUTION = 'OpenFreeMap © OpenMapTiles Data from OpenStreetMap';
const BASEMAP_THEME_NAMES = {
  'satellite': 'Atlas Hijau',
  'flighty': 'Flighty Dark',
  'dark-matter': 'Flighty Dark',
  'voyager': 'Voyager Atlas',
  'positron': 'Positron Light'
};

// These palettes deliberately target OpenMapTiles source layers (water,
// transportation, place, etc.), not the incompatible Protomaps schema.
const OPENMAPTILES_PALETTES = {
  'flighty': {
    land: '#334A62', water: '#071B33', waterway: '#2D7198',
    park: '#416A62', forest: '#315B50', grass: '#55766A', farmland: '#6B735E',
    industrial: '#49596A', building: '#5D7084', roadMinor: '#9BAEC2',
    roadMajor: '#E2E8F0', highway: '#FBBF24', rail: '#CBD5E1',
    boundary: '#67E8F9', label: '#FFFFFF', labelMuted: '#E2E8F0', halo: '#12263A'
  },
  'satellite': {
    land: '#4F7A58', water: '#124E78', waterway: '#2A77A0',
    park: '#6DAA70', forest: '#2F6743', grass: '#79A96D', farmland: '#929B68',
    industrial: '#6F806F', building: '#78917A', roadMinor: '#D8E7D3',
    roadMajor: '#FFF4C2', highway: '#FFD166', rail: '#F1F5F9',
    boundary: '#F8FAFC', label: '#FFFFFF', labelMuted: '#ECFDF5', halo: '#264E33'
  },
  'voyager': {
    land: '#F3E5C8', water: '#65A9D6', waterway: '#4F95C4',
    park: '#A8D19B', forest: '#78AD72', grass: '#BFD5A6', farmland: '#E6D29C',
    industrial: '#DCCDBD', building: '#D5C1AA', roadMinor: '#FFFFFF',
    roadMajor: '#FFFDF8', highway: '#E85D3F', rail: '#806B5E',
    boundary: '#6D3CC5', label: '#172033', labelMuted: '#334155', halo: '#FFF8EA'
  },
  'positron': {
    land: '#FFFFFF', water: '#D3E8F4', waterway: '#B4D6E8',
    park: '#E5F1E8', forest: '#D7E9DB', grass: '#EDF4E9', farmland: '#F3F0E3',
    industrial: '#F0F1F2', building: '#E2E7EA', roadMinor: '#DDE3E8',
    roadMajor: '#FFFFFF', highway: '#C7D0D8', rail: '#AAB4BD',
    boundary: '#94A3B8', label: '#334155', labelMuted: '#64748B', halo: '#FFFFFF'
  }
};

function openMapTilesLayers(styleKey) {
  const paletteKey = styleKey === 'dark-matter' ? 'flighty' : styleKey;
  const p = OPENMAPTILES_PALETTES[paletteKey] || OPENMAPTILES_PALETTES.voyager;
  const localizedName = ['coalesce', ['get', 'name:id'], ['get', 'name'], ['get', 'name:en']];

  return [
    { id: 'basemap-background', type: 'background', paint: { 'background-color': p.land } },
    {
      id: 'basemap-landcover', type: 'fill', source: BASEMAP_SOURCE_ID,
      'source-layer': 'landcover', minzoom: 7,
      paint: {
        'fill-color': ['match', ['get', 'class'],
          'wood', p.forest, 'grass', p.grass, 'farmland', p.farmland,
          'ice', '#F8FAFC', 'sand', '#E7D59A', p.land],
        'fill-opacity': 0.88
      }
    },
    {
      id: 'basemap-landuse', type: 'fill', source: BASEMAP_SOURCE_ID,
      'source-layer': 'landuse', minzoom: 4,
      paint: {
        'fill-color': ['match', ['get', 'class'],
          'residential', p.land, 'industrial', p.industrial,
          'cemetery', p.park, 'school', p.industrial, 'hospital', p.industrial, p.land],
        'fill-opacity': 0.76
      }
    },
    {
      id: 'basemap-park', type: 'fill', source: BASEMAP_SOURCE_ID,
      'source-layer': 'park', minzoom: 4,
      paint: { 'fill-color': p.park, 'fill-opacity': 0.92 }
    },
    {
      id: 'basemap-water', type: 'fill', source: BASEMAP_SOURCE_ID,
      'source-layer': 'water',
      paint: { 'fill-color': p.water }
    },
    {
      id: 'basemap-waterway', type: 'line', source: BASEMAP_SOURCE_ID,
      'source-layer': 'waterway', minzoom: 8,
      paint: {
        'line-color': p.waterway,
        'line-width': ['interpolate', ['linear'], ['zoom'], 8, 0.5, 14, 2.2]
      }
    },
    {
      id: 'basemap-building', type: 'fill', source: BASEMAP_SOURCE_ID,
      'source-layer': 'building', minzoom: 13,
      paint: { 'fill-color': p.building, 'fill-opacity': 0.82 }
    },
    {
      id: 'basemap-road-casing', type: 'line', source: BASEMAP_SOURCE_ID,
      'source-layer': 'transportation', minzoom: 5,
      filter: ['!=', ['get', 'class'], 'rail'],
      paint: {
        'line-color': p.halo,
        'line-opacity': 0.42,
        'line-width': ['interpolate', ['linear'], ['zoom'], 5, 0.8, 10, 2.5, 14, 8]
      }
    },
    {
      id: 'basemap-roads', type: 'line', source: BASEMAP_SOURCE_ID,
      'source-layer': 'transportation', minzoom: 5,
      filter: ['!=', ['get', 'class'], 'rail'],
      paint: {
        'line-color': ['match', ['get', 'class'],
          'motorway', p.highway, 'trunk', p.highway,
          'primary', p.roadMajor, 'secondary', p.roadMajor,
          'tertiary', p.roadMinor, p.roadMinor],
        'line-opacity': 0.95,
        'line-width': ['interpolate', ['linear'], ['zoom'], 5, 0.35, 8, 0.75, 11, 1.6, 14, 4.8]
      }
    },
    {
      id: 'basemap-rail', type: 'line', source: BASEMAP_SOURCE_ID,
      'source-layer': 'transportation', minzoom: 8,
      filter: ['==', ['get', 'class'], 'rail'],
      paint: {
        'line-color': p.rail, 'line-opacity': 0.8,
        'line-dasharray': [2, 2],
        'line-width': ['interpolate', ['linear'], ['zoom'], 8, 0.5, 14, 2]
      }
    },
    {
      id: 'basemap-boundary', type: 'line', source: BASEMAP_SOURCE_ID,
      'source-layer': 'boundary',
      filter: ['!=', ['get', 'maritime'], 1],
      paint: {
        'line-color': p.boundary, 'line-opacity': 0.9,
        'line-dasharray': [3, 2],
        'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.5, 8, 1.2, 14, 2]
      }
    },
    {
      id: 'basemap-water-label', type: 'symbol', source: BASEMAP_SOURCE_ID,
      'source-layer': 'water_name', minzoom: 3,
      layout: {
        'text-field': localizedName,
        'text-font': ['Noto Sans Italic'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 3, 10, 10, 14],
        'text-letter-spacing': 0.08
      },
      paint: {
        'text-color': p.labelMuted, 'text-halo-color': p.water,
        'text-halo-width': 1.5
      }
    },
    {
      id: 'basemap-country-label', type: 'symbol', source: BASEMAP_SOURCE_ID, 'source-layer': 'place',
      filter: ['==', ['get', 'class'], 'country'],
      minzoom: 0, maxzoom: 8,
      layout: {
        'text-field': ['get', 'name'],
        'text-font': ['Noto Sans Regular'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 0, 12, 3, 15, 6, 19],
        'text-transform': 'uppercase',
        'text-letter-spacing': 0.15,
        'text-padding': 10,
        'text-allow-overlap': false
      },
      paint: {
        'text-color': p.label,
        'text-halo-color': p.halo,
        'text-halo-width': 2.5
      }
    },
    {
      id: 'basemap-place-label', type: 'symbol', source: BASEMAP_SOURCE_ID, 'source-layer': 'place',
      filter: ['!=', ['get', 'class'], 'country'],
      minzoom: 3,
      layout: {
        'text-field': ['get', 'name'],
        'text-font': ['Noto Sans Regular'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 3, 10, 6, 12, 9, 16],
        'text-max-width': 7,
        'text-padding': 6,
        'text-allow-overlap': false
      },
      paint: {
        'text-color': p.labelMuted,
        'text-halo-color': p.halo,
        'text-halo-width': 2.0
      }
    },
    {
      id: 'basemap-road-label', type: 'symbol', source: BASEMAP_SOURCE_ID,
      'source-layer': 'transportation_name', minzoom: 11,
      layout: {
        'symbol-placement': 'line', 'text-field': localizedName,
        'text-font': ['Noto Sans Regular'], 'text-size': 11
      },
      paint: {
        'text-color': p.labelMuted, 'text-halo-color': p.halo,
        'text-halo-width': 1.4
      }
    }
  ];
}

function createBasemapStyle(styleKey) {
  return {
    version: 8,
    name: BASEMAP_THEME_NAMES[styleKey] || BASEMAP_THEME_NAMES.voyager,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      [BASEMAP_SOURCE_ID]: {
        type: 'vector', url: BASEMAP_TILEJSON_URL, attribution: BASEMAP_ATTRIBUTION
      }
    },
    layers: openMapTilesLayers(styleKey)
  };
}

const MAP_STYLES = {
  'satellite': createBasemapStyle('satellite'),
  'flighty': createBasemapStyle('flighty'),
  'dark-matter': createBasemapStyle('dark-matter'),
  'voyager': createBasemapStyle('voyager'),
  'positron': createBasemapStyle('positron')
};

// Application State & Studio Configuration
let map = null;
let mapInitialized = false;
let currentStyle = 'voyager';
let mapStyleChangePending = false;
let trailColor = '#AE5B35';
let vehicleColor = '#FFFFFF';
let vehicleModel = 'commercial-jet'; // 'commercial-jet' | 'business-jet' | 'radar-arrow' | 'car' | 'train' | 'ship'
let vehicleScale = 1.6; // Large default (1.6x)
let cameraMode = 'stable-north'; // 'stable-north' | 'smooth-follow' | 'overview'
let cameraBearing = 0;
let cameraPitch = 45;
let cameraZoom = 4.2;
let showCityLabels = true;
let smoothTransitions = true;

// Video & Export Settings
let aspectRatio = '9:16'; // '9:16' | '1:1' | '16:9'
let videoQuality = '1080p'; // '1080p' | '720p'
let totalAnimationDuration = 18; // Seconds
let isAutoDuration = true;
let journeyTitle = 'MapStory Saya';

// Data & Filter State
let allLoadedSegments = [];
let activeFlightSegments = [];
let allInterpolatedPoints = [];
let activeCityFeatures = [];
let periodFilterMode = 'all'; // 'all' | 'custom'
let startDateFilter = '';
let endDateFilter = '';

// Playback Runtime State (Continuous Normalized Progress 0.0 - 1.0)
let isPlaying = false;
let currentProgress = 0.0;
let animationReqId = null;
let lastTimestamp = 0;
let isExporting = false;
let exportCancelled = false;
let autoPlayAfterImport = false;

// Optimization State to prevent WebWorker GeoJSON Congestion
let lastRenderedLegIndex = -1;
let lastRenderedIdx0 = -1;
let lastRenderedCompletedArcCount = -1;

// Hardware Accelerated DOM Marker for Vehicle (Zero WebWorker Overhead)
let vehicleMarker = null;
let vehicleMarkerElement = null;

// Smooth Camera Follower State
let currentCamPos = { lng: 118.0, lat: 15.0 };
let currentCamBearing = 0;
let currentCamZoom = 4.2;
let currentCamPitch = 45;

// 2. Initialize 3D Spherical Globe Map
function initializeMapRuntime() {
  if (!map || mapInitialized) return;

  mapInitialized = true;
  setupGlobeAtmosphere();
  restoreMapLayersAndData();
  createOrUpdateVehicleDOMMarker();
  startGeneratedJourneyAnimation();
}

function initMap() {
  map = new maplibregl.Map({
    container: 'map',
    style: MAP_STYLES[currentStyle],
    projection: { type: 'globe' },
    center: [118.0, 15.0],
    zoom: cameraZoom,
    pitch: cameraPitch,
    bearing: cameraBearing,
    attributionControl: {
      compact: true
    },
    // MapLibre 4.x option: retain pixels until the export canvas copies them.
    preserveDrawingBuffer: true,
    // Forward-compatible equivalent used by newer MapLibre releases.
    canvasContextAttributes: {
      preserveDrawingBuffer: true
    },
    interactive: false
  });

  map.dragPan.disable();
  map.scrollZoom.disable();
  map.boxZoom.disable();
  map.dragRotate.disable();
  map.touchZoomRotate.disable();
  map.doubleClickZoom.disable();

  // `load` waits for visible tiles; `style.load` is enough to create our
  // runtime sources and keeps playback usable on slow or partial tile loads.
  map.once('style.load', initializeMapRuntime);
  map.once('load', initializeMapRuntime);
}

function applyCurrentMapStyle() {
  if (!map || mapStyleChangePending) return;

  const requestedStyle = currentStyle;
  mapStyleChangePending = true;

  const finishStyleChange = (event) => {
    if (event?.dataType && event.dataType !== 'style') return;
    map.off('styledata', finishStyleChange);
    mapStyleChangePending = false;
    if (requestedStyle === currentStyle) restoreMapLayersAndData();
    if (requestedStyle !== currentStyle) applyCurrentMapStyle();
  };

  // Inline styles emit `styledata` synchronously; listen before `setStyle` so
  // rapid selections cannot leave the style queue permanently locked.
  map.on('styledata', finishStyleChange);
  map.setStyle(MAP_STYLES[requestedStyle]);
}

// Atmosphere & Cosmic Space Sky
function setupGlobeAtmosphere() {
  try {
    if (map && map.setSky) {
      map.setSky({
        'sky-color': '#030712',
        'sky-horizon-blend': 0.6,
        'horizon-color': '#1e293b',
        'horizon-fog-blend': 0.85,
        'fog-color': '#090d16',
        'fog-ground-blend': 0.75
      });
    }
  } catch (err) {
    console.warn('Globe sky styling unsupported in current map renderer:', err);
  }
}

// 3. Hardware-Accelerated Vector SVG Vehicle Marker (Direct GPU Compositor, 60-120 FPS)
function getVehicleSVG(model, sizePx, color = vehicleColor) {
  const strokeColor = color === '#0F172A' || color === '#000000' ? '#64748B' : '#CBD5E1';
  if (model === 'commercial-jet') {
    return `<svg viewBox="0 0 100 100" width="${sizePx}" height="${sizePx}" style="filter: drop-shadow(0px 8px 12px rgba(0,0,0,0.85));">
      <path d="M50 42 L90 62 L87 68 L55 58 L50 58 L45 58 L13 68 L10 62 Z" fill="${color}" stroke="${strokeColor}" stroke-width="1.5" />
      <rect x="62" y="52" width="7" height="15" rx="3.5" fill="#64748B" />
      <rect x="31" y="52" width="7" height="15" rx="3.5" fill="#64748B" />
      <path d="M50 78 L72 88 L70 93 L50 88 L30 93 L28 88 Z" fill="${color}" stroke="${strokeColor}" stroke-width="1.5" />
      <path d="M50 14 C57 22 58 40 57 80 L50 88 L43 80 C42 40 43 22 50 14 Z" fill="${color}" stroke="${strokeColor}" stroke-width="1.5" />
      <path d="M50 20 L54 27 L46 27 Z" fill="#0F172A" />
    </svg>`;
  } else if (model === 'business-jet') {
    return `<svg viewBox="0 0 100 100" width="${sizePx}" height="${sizePx}" style="filter: drop-shadow(0px 8px 12px rgba(0,0,0,0.85));">
      <path d="M50 16 L84 64 L79 72 L50 63 L21 72 L16 64 Z" fill="${color}" stroke="${strokeColor}" stroke-width="1.5" />
      <path d="M50 12 C55 24 55 58 50 82 C45 58 45 24 50 12 Z" fill="${color}" stroke="${strokeColor}" stroke-width="1.5" />
      <path d="M50 18 L53 25 L47 25 Z" fill="#0F172A" />
    </svg>`;
  } else if (model === 'radar-arrow') {
    return `<svg viewBox="0 0 100 100" width="${sizePx}" height="${sizePx}" style="filter: drop-shadow(0px 8px 12px rgba(0,0,0,0.85));">
      <path d="M50 14 L82 78 L50 64 L18 78 Z" fill="${color}" stroke="#0F172A" stroke-width="2.5" />
      <circle cx="50" cy="50" r="6" fill="#06B6D4" />
    </svg>`;
  } else if (model === 'car') {
    return `<svg viewBox="0 0 100 100" width="${sizePx}" height="${sizePx}" style="filter: drop-shadow(0px 8px 12px rgba(0,0,0,0.85));">
      <rect x="33" y="18" width="34" height="64" rx="10" fill="${color}" stroke="${strokeColor}" stroke-width="2" />
      <rect x="37" y="30" width="26" height="12" rx="3" fill="#0F172A" />
      <rect x="39" y="58" width="22" height="9" rx="2" fill="#0F172A" />
    </svg>`;
  } else if (model === 'train') {
    return `<svg viewBox="0 0 100 100" width="${sizePx}" height="${sizePx}" style="filter: drop-shadow(0px 8px 12px rgba(0,0,0,0.85));">
      <path d="M50 12 L64 28 L64 84 L36 84 L36 28 Z" fill="${color}" stroke="${strokeColor}" stroke-width="2" />
      <path d="M50 18 L59 28 L41 28 Z" fill="#0F172A" />
      <rect x="46" y="36" width="8" height="38" fill="#38BDF8" />
    </svg>`;
  } else if (model === 'ship') {
    return `<svg viewBox="0 0 100 100" width="${sizePx}" height="${sizePx}" style="filter: drop-shadow(0px 8px 12px rgba(0,0,0,0.85));">
      <path d="M50 14 C65 32 65 70 60 84 L40 84 C35 70 35 32 50 14 Z" fill="${color}" stroke="${strokeColor}" stroke-width="2" />
      <rect x="42" y="38" width="16" height="18" fill="#0F172A" />
      <rect x="45" y="62" width="10" height="12" fill="#94A3B8" />
    </svg>`;
  }
  return '';
}

function createOrUpdateVehicleDOMMarker() {
  if (!map) return;

  const baseSize = 44;
  const scaledSize = Math.round(baseSize * vehicleScale);

  if (!vehicleMarkerElement) {
    vehicleMarkerElement = document.createElement('div');
    vehicleMarkerElement.className = 'vehicle-dom-marker';
    vehicleMarkerElement.style.pointerEvents = 'none';
    vehicleMarkerElement.style.willChange = 'transform';
    vehicleMarkerElement.style.display = 'flex';
    vehicleMarkerElement.style.alignItems = 'center';
    vehicleMarkerElement.style.justifyContent = 'center';
  }

  vehicleMarkerElement.style.width = `${scaledSize}px`;
  vehicleMarkerElement.style.height = `${scaledSize}px`;
  vehicleMarkerElement.style.display = allInterpolatedPoints.length > 0 ? 'flex' : 'none';
  vehicleMarkerElement.innerHTML = getVehicleSVG(vehicleModel, scaledSize, vehicleColor);

  if (!vehicleMarker) {
    vehicleMarker = new maplibregl.Marker({
      element: vehicleMarkerElement,
      rotationAlignment: 'map',
      pitchAlignment: 'map'
    }).setLngLat([118.0, 15.0]);

    if (mapInitialized) {
      vehicleMarker.addTo(map);
    } else {
      map.once('load', () => vehicleMarker?.addTo(map));
    }
  }
}

// Restore & Re-bind All GeoJSON Layers & 3D Globe Projection
function restoreMapLayersAndData() {
  if (!map) return;

  if (map.setProjection) {
    try {
      map.setProjection({ type: 'globe' });
    } catch (e) {}
  }
  setupGlobeAtmosphere();

  // 1. Completed Flight Paths Source
  if (!map.getSource('flight-completed-trails')) {
    map.addSource('flight-completed-trails', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] }
    });
  }

  // Completed Path Glow Layer
  if (!map.getLayer('flight-completed-glow')) {
    map.addLayer({
      id: 'flight-completed-glow',
      type: 'line',
      source: 'flight-completed-trails',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': trailColor,
        'line-width': 4.5,
        'line-opacity': 0.35,
        'line-blur': 3
      }
    });
  }

  // Completed Path Core Layer
  if (!map.getLayer('flight-completed-core')) {
    map.addLayer({
      id: 'flight-completed-core',
      type: 'line',
      source: 'flight-completed-trails',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#FFFFFF',
        'line-width': 1.8,
        'line-opacity': 0.8
      }
    });
  }

  // 2. Active Flight Path Source
  if (!map.getSource('flight-active-trail')) {
    map.addSource('flight-active-trail', {
      type: 'geojson',
      data: { type: 'Feature', geometry: { type: 'LineString', coordinates: [] } }
    });
  }

  // Active Path Glow Layer
  if (!map.getLayer('flight-active-glow')) {
    map.addLayer({
      id: 'flight-active-glow',
      type: 'line',
      source: 'flight-active-trail',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': trailColor,
        'line-width': 7.5,
        'line-opacity': 0.95,
        'line-blur': 2
      }
    });
  }

  // Active Path Core Layer
  if (!map.getLayer('flight-active-core')) {
    map.addLayer({
      id: 'flight-active-core',
      type: 'line',
      source: 'flight-active-trail',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#FFFFFF',
        'line-width': 3.2,
        'line-opacity': 1.0
      }
    });
  }

  // 3. City & Airport Nodes Source
  if (!map.getSource('city-points')) {
    map.addSource('city-points', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] }
    });
  }

  if (!map.getLayer('city-points-pulse')) {
    map.addLayer({
      id: 'city-points-pulse',
      type: 'circle',
      source: 'city-points',
      paint: {
        'circle-radius': 11,
        'circle-color': trailColor,
        'circle-opacity': 0.25,
        'circle-stroke-width': 1.5,
        'circle-stroke-color': trailColor,
        'circle-stroke-opacity': 0.7
      }
    });
  }

  if (!map.getLayer('city-points-core')) {
    map.addLayer({
      id: 'city-points-core',
      type: 'circle',
      source: 'city-points',
      paint: {
        'circle-radius': 4.5,
        'circle-color': '#0F172A',
        'circle-stroke-width': 2.5,
        'circle-stroke-color': trailColor
      }
    });
  }

  updateCityPointsSource();
  createOrUpdateVehicleDOMMarker();

  lastRenderedLegIndex = -1;
  lastRenderedIdx0 = -1;
  lastRenderedCompletedArcCount = -1;

  if (allInterpolatedPoints.length > 0) {
    renderFrame(currentProgress, true);
  }

  startGeneratedJourneyAnimation();
}

// 4. Google Maps Timeline JSON Parser & Normalizer
function parseCoordinate(loc) {
  if (!loc || typeof loc !== 'object') return null;

  // Direct float numbers
  if (Number.isFinite(loc.lat) && Number.isFinite(loc.lng)) {
    return [Number(loc.lng), Number(loc.lat)];
  }
  if (Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude)) {
    return [Number(loc.longitude), Number(loc.latitude)];
  }

  // Integer E7 coordinates
  if (Number.isFinite(loc.latitudeE7) && Number.isFinite(loc.longitudeE7)) {
    return [loc.longitudeE7 / 1e7, loc.latitudeE7 / 1e7];
  }

  // String / geo: URI format
  if (typeof loc.latLng === 'string') {
    const clean = loc.latLng.replace(/^geo:/i, '').trim();
    const parts = clean.split(',').map(Number);
    if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
      return [parts[1], parts[0]];
    }
  }

  return null;
}

function deriveLocationCode(location, fallbackCode) {
  const explicitCodes = [
    location?.iataCode,
    location?.iata,
    location?.airportCode,
    location?.code
  ];

  for (const candidate of explicitCodes) {
    const code = typeof candidate === 'string' ? candidate.trim().toUpperCase() : '';
    if (/^[A-Z0-9]{2,5}$/.test(code)) return code;
  }

  const label = [location?.name, location?.address, location?.displayName]
    .find(value => typeof value === 'string' && value.trim()) || '';
  const taggedCode = label.match(/\(([A-Z0-9]{2,5})\)\s*$/i);
  if (taggedCode) return taggedCode[1].toUpperCase();

  const ignoredWords = new Set([
    'airport', 'bandara', 'international', 'internasional', 'location', 'lokasi'
  ]);
  const words = (label.match(/[A-Z0-9]+/gi) || [])
    .filter(word => !ignoredWords.has(word.toLowerCase()));

  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  if (words.length > 1) return words.slice(0, 3).map(word => word[0]).join('').toUpperCase();
  return fallbackCode;
}

function formatTimelineDate(value) {
  if (typeof value === 'string' && value.includes('T')) return value.split('T')[0];

  const timestamp = Number(value);
  if (Number.isFinite(timestamp) && timestamp > 0) {
    return new Date(timestamp).toISOString().split('T')[0];
  }

  return 'Tanpa tanggal';
}

// Short place label for the HUD: drop facility prefixes and the (CODE) tag,
// e.g. "Bandara Changi Singapura (SIN)" -> "Changi Singapura".
function shortPlaceName(name, fallback) {
  const clean = (name || '').split(' (')[0].split(',')[0].trim()
    .replace(/^(bandara|stasiun|pelabuhan|airport|station)\s+(internasional\s+|international\s+)?/i, '');
  return clean || fallback || '';
}

const HUD_MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function formatHudDate(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate || '');
  if (!m) return isoDate || '';
  return `${Number(m[3])} ${HUD_MONTHS_ID[Number(m[2]) - 1]} ${m[1]}`;
}

function parseTimelineInput(input) {
  const segments = [];
  let skippedCount = 0;

  if (typeof input === 'object' && input !== null) {
    const rawSegments = input.semanticSegments || input.timelineObjects || [];
    if (Array.isArray(rawSegments) && rawSegments.length > 0) {
      for (const seg of rawSegments) {
        const activity = seg.activitySegment || seg.activity || {};
        const startLoc = activity.startLocation || seg.startLocation;
        const endLoc = activity.endLocation || seg.endLocation;

        const fromCoord = parseCoordinate(startLoc);
        const toCoord = parseCoordinate(endLoc);

        if (fromCoord && toCoord) {
          const startTime = seg.startTime || activity.startTime || activity.duration?.startTimestamp || activity.duration?.startTimestampMs;
          const endTime = seg.endTime || activity.endTime || activity.duration?.endTimestamp || activity.duration?.endTimestampMs;
          const activityType = activity.activityType || activity.topCandidate?.type || seg.activityType || 'travel';
          
          // Parse path coordinates if present in timelinePath / waypoints
          const pathCoords = [];
          const rawPath = activity.timelinePath || seg.timelinePath || activity.waypoints || [];
          if (Array.isArray(rawPath)) {
            for (const pt of rawPath) {
              const coord = parseCoordinate(pt.point || pt);
              if (coord) pathCoords.push(coord);
            }
          }

          segments.push({
            type: activityType.toLowerCase(),
            fromCode: deriveLocationCode(startLoc, 'ASAL'),
            toCode: deriveLocationCode(endLoc, 'TUJU'),
            fromName: startLoc.name || startLoc.address || 'Lokasi awal',
            toName: endLoc.name || endLoc.address || 'Lokasi tujuan',
            fromCoord: fromCoord,
            toCoord: toCoord,
            pathCoords: pathCoords.length > 1 ? pathCoords : null,
            startTime: startTime ? new Date(startTime).getTime() : 0,
            endTime: endTime ? new Date(endTime).getTime() : 0,
            date: formatTimelineDate(startTime),
            flightNumber: activityType.toUpperCase()
          });
        } else {
          skippedCount++;
        }
      }

      // Chronological sort by start time if available
      segments.sort((a, b) => (a.startTime || 0) - (b.startTime || 0));
      return { segments, skippedCount };
    }
  }

  return { segments: [], skippedCount };
}

// 5. Filter Segments by Period / Date
function applyPeriodFilter() {
  if (!allLoadedSegments.length) return;

  if (periodFilterMode === 'all') {
    activeFlightSegments = [...allLoadedSegments];
    document.getElementById('period-summary-text').innerText = 'Semua perjalanan';
  } else if (periodFilterMode === 'custom') {
    const start = startDateFilter ? new Date(startDateFilter).getTime() : 0;
    const end = endDateFilter ? new Date(endDateFilter).getTime() + 86400000 : Infinity;

    activeFlightSegments = allLoadedSegments.filter(s => {
      if (!s.date || s.date === 'Tanpa tanggal') return true;
      const segTime = new Date(s.date).getTime();
      return segTime >= start && segTime <= end;
    });
    document.getElementById('period-summary-text').innerText = `${startDateFilter || 'Mulai'} — ${endDateFilter || 'Selesai'}`;
  }

  const { points, totalDistanceKm, uniqueCities } = buildInterpolatedRoute(activeFlightSegments);
  allInterpolatedPoints = points;
  createOrUpdateVehicleDOMMarker();

  // Auto duration computation
  if (isAutoDuration) {
    totalAnimationDuration = computeAutoDuration(totalDistanceKm, activeFlightSegments.length);
    const slider = document.getElementById('duration-slider');
    if (slider) {
      slider.value = totalAnimationDuration;
      updateDurationSliderPresentation(totalAnimationDuration);
    }
    const durVal = document.getElementById('duration-val');
    if (durVal) durVal.innerText = `${totalAnimationDuration}s`;
  }

  updateStatsUI(activeFlightSegments, totalDistanceKm, uniqueCities);
  restartPlayback();
}

function startPlaybackWhenMapReady() {
  if (!autoPlayAfterImport || !allInterpolatedPoints.length || !map) return;

  if (isMapReadyForPlayback()) {
    startGeneratedJourneyAnimation();
  } else if (!mapInitialized) {
    map.once('style.load', startPlaybackWhenMapReady);
  } else if (mapStyleChangePending) {
    map.once('idle', startPlaybackWhenMapReady);
  }
}

// Smart Auto Duration based on journey size & flight hops
function computeAutoDuration(distanceKm, segmentsCount) {
  const baseSec = Math.round(12 + Math.sqrt(distanceKm / 1000) * 2.2 + segmentsCount * 0.2);
  return Math.min(60, Math.max(12, baseSec));
}

// 6. High-Density Route Arc & Path Generator with Lookahead Tangent Smoothing
function buildInterpolatedRoute(segments) {
  const points = [];
  let totalDistanceKm = 0;
  const uniqueCitiesSet = new Set();
  const cityFeatures = [];

  const completedArcs = [];

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const from = seg.fromCoord;
    const to = seg.toCoord;

    uniqueCitiesSet.add(seg.fromName);
    uniqueCitiesSet.add(seg.toName);

    cityFeatures.push({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: from },
      properties: { name: seg.fromName, code: seg.fromCode }
    });
    cityFeatures.push({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: to },
      properties: { name: seg.toName, code: seg.toCode }
    });

    const hopDist = turf.distance(turf.point(from), turf.point(to), { units: 'kilometers' });
    totalDistanceKm += hopDist;

    let arcCoords = [];
    if (seg.pathCoords && seg.pathCoords.length >= 2) {
      arcCoords = seg.pathCoords;
    } else {
      const arcPointsCount = Math.max(120, Math.min(360, Math.round(hopDist / 12)));
      try {
        const greatCircle = turf.greatCircle(turf.point(from), turf.point(to), { npoints: arcPointsCount });
        if (greatCircle.geometry.type === 'MultiLineString') {
          arcCoords = greatCircle.geometry.coordinates.flat();
        } else {
          arcCoords = greatCircle.geometry.coordinates;
        }
      } catch (e) {
        arcCoords = [from, to];
      }
    }

    const currentArcTrack = [];

    // In-Flight Hop with Lookahead Tangents
    for (let j = 0; j < arcCoords.length; j++) {
      const coord = arcCoords[j];
      currentArcTrack.push(coord);

      const lookAhead = Math.min(arcCoords.length - 1, j + 3);
      const lookBehind = Math.max(0, j - 3);
      let bearing = 0;
      if (lookAhead > j) {
        bearing = turf.bearing(turf.point(coord), turf.point(arcCoords[lookAhead]));
      } else if (lookBehind < j) {
        bearing = turf.bearing(turf.point(arcCoords[lookBehind]), turf.point(coord));
      }
      bearing = normalizeAngle(bearing);

      const fraction = (arcCoords.length > 1) ? j / (arcCoords.length - 1) : 1;
      const currentSegmentDistance = hopDist * fraction;

      points.push({
        lng: coord[0],
        lat: coord[1],
        bearing: bearing,
        distanceKmSoFar: totalDistanceKm - hopDist + currentSegmentDistance,
        flightNumber: seg.flightNumber,
        fromCode: seg.fromCode,
        toCode: seg.toCode,
        fromName: seg.fromName,
        toName: seg.toName,
        date: seg.date,
        legIndex: i,
        legTotal: segments.length,
        legProgress: fraction,
        showVehicle: true,
        phase: 'flying',
        activeArcCoords: [...currentArcTrack],
        completedArcs: [...completedArcs]
      });
    }

    completedArcs.push(arcCoords);

    // Smooth Continuous Bridge Between Consecutive Hops
    if (smoothTransitions && i < segments.length - 1) {
      const nextSeg = segments[i + 1];
      const transitFrom = to;
      const transitTo = nextSeg.fromCoord;
      const transitDist = turf.distance(turf.point(transitFrom), turf.point(transitTo), { units: 'kilometers' });

      // If already at the same coordinate (connecting flight), create a tiny smooth pause keeping the vehicle visible
      if (transitDist < 0.5) {
        const pauseSteps = 12;
        const lastBearing = points.length ? points[points.length - 1].bearing : 0;
        const nextBearing = turf.bearing(turf.point(transitTo), turf.point(nextSeg.toCoord));
        for (let t = 1; t <= pauseSteps; t++) {
          const frac = t / pauseSteps;
          points.push({
            lng: transitFrom[0],
            lat: transitFrom[1],
            bearing: normalizeAngle(lerpAngle(lastBearing, nextBearing, frac)),
            distanceKmSoFar: totalDistanceKm,
            flightNumber: seg.flightNumber,
            fromCode: seg.toCode,
            toCode: nextSeg.toCode,
            fromName: seg.toName,
            toName: nextSeg.toName,
            date: seg.date,
            legIndex: i,
            legTotal: segments.length,
            legProgress: 1,
            showVehicle: true,
            phase: 'transit',
            activeArcCoords: [...arcCoords],
            completedArcs: [...completedArcs]
          });
        }
      } else {
        const transitSteps = Math.max(24, Math.min(80, Math.round(transitDist / 20)));
        let bridgeCoords = [];
        try {
          const transitCircle = turf.greatCircle(turf.point(transitFrom), turf.point(transitTo), { npoints: transitSteps });
          if (transitCircle.geometry.type === 'MultiLineString') {
            bridgeCoords = transitCircle.geometry.coordinates.flat();
          } else {
            bridgeCoords = transitCircle.geometry.coordinates;
          }
        } catch (e) {
          bridgeCoords = [transitFrom, transitTo];
        }

        const activeBridgeCoords = [transitFrom];

        for (let t = 1; t < bridgeCoords.length; t++) {
          const c0 = bridgeCoords[t - 1];
          const c1 = bridgeCoords[t];
          activeBridgeCoords.push(c1);
          const bridgeBearing = normalizeAngle(turf.bearing(turf.point(c0), turf.point(c1)));

          points.push({
            lng: c1[0],
            lat: c1[1],
            bearing: bridgeBearing,
            distanceKmSoFar: totalDistanceKm,
            flightNumber: `Transit (${nextSeg.fromCode})`,
            fromCode: seg.toCode,
            toCode: nextSeg.fromCode,
            fromName: seg.toName,
            toName: nextSeg.fromName,
            date: seg.date,
            legIndex: i,
            legTotal: segments.length,
            legProgress: 1,
            showVehicle: true,
            phase: 'transit',
            activeArcCoords: [...activeBridgeCoords],
            completedArcs: [...completedArcs]
          });
        }
      }
    }
  }

  const uniqueMap = new Map();
  cityFeatures.forEach(f => {
    const key = `${f.geometry.coordinates[0].toFixed(3)},${f.geometry.coordinates[1].toFixed(3)}`;
    if (!uniqueMap.has(key)) uniqueMap.set(key, f);
  });
  activeCityFeatures = Array.from(uniqueMap.values());
  updateCityPointsSource();

  return { points, totalDistanceKm, uniqueCities: uniqueCitiesSet.size };
}

function updateCityPointsSource() {
  if (!map) return;

  const cityPointsSource = map.getSource('city-points');
  if (cityPointsSource) {
    cityPointsSource.setData({
      type: 'FeatureCollection',
      features: activeCityFeatures
    });
  }
}

function updateCompletedRouteSource(point) {
  const completedTrailsSource = map?.getSource('flight-completed-trails');
  if (!completedTrailsSource) return;

  const completedFeatures = (point.completedArcs || []).map((coordinates) => ({
    type: 'Feature',
    geometry: { type: 'LineString', coordinates }
  }));

  completedTrailsSource.setData({
    type: 'FeatureCollection',
    features: completedFeatures
  });
}

function updateActiveRouteSource(point) {
  const activeTrailSource = map?.getSource('flight-active-trail');
  if (!activeTrailSource) return;

  const activeTrack = (point.activeArcCoords || []).slice();
  activeTrailSource.setData({
    type: 'Feature',
    geometry: {
      type: 'LineString',
      coordinates: activeTrack.length >= 2 ? activeTrack : []
    }
  });
}

// 7. Update UI Badges and Statistics
function updateStatsUI(segments, totalDistanceKm, uniqueCities) {
  const summaryPill = document.getElementById('route-summary-pill');
  if (summaryPill) {
    summaryPill.innerText = `${segments.length} segmen · ~${Math.round(totalDistanceKm).toLocaleString('id-ID')} km`;
  }

  const timeTotal = document.getElementById('player-time-total');
  if (timeTotal) timeTotal.innerText = formatTime(totalAnimationDuration);
}

function updateDurationSliderPresentation(value) {
  const slider = document.getElementById('duration-slider');
  if (!slider) return;

  const min = Number(slider.min);
  const max = Number(slider.max);
  const progress = ((Number(value) - min) / (max - min)) * 100;
  const sliderTrack = slider.closest('.duration-slider-track');

  if (sliderTrack) sliderTrack.style.setProperty('--duration-progress', `${progress}%`);
  slider.setAttribute('aria-valuetext', `${value} detik`);
}

// 8. Core Playback Engine with Delta-Time Continuous Precision
function isMapReadyForPlayback() {
  return Boolean(map && mapInitialized && !mapStyleChangePending);
}

function startPlayback() {
  if (allInterpolatedPoints.length === 0 || isExporting || isPlaying || !isMapReadyForPlayback()) {
    return false;
  }

  isPlaying = true;
  lastTimestamp = performance.now();

  const playIcon = document.getElementById('play-icon');
  if (playIcon) playIcon.setAttribute('data-lucide', 'pause');

  const playBtnText = document.getElementById('play-btn-text');
  if (playBtnText) playBtnText.innerText = 'Jeda';

  const pulseDot = document.getElementById('island-pulse-dot');
  if (pulseDot) pulseDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse';

  const statusText = document.getElementById('island-status-text');
  if (statusText) statusText.innerText = 'BERJALAN';

  const emptyOverlay = document.getElementById('empty-state-overlay');
  if (emptyOverlay) emptyOverlay.classList.add('opacity-0', 'pointer-events-none');

  const hudOverlay = document.getElementById('hud-overlay');
  if (hudOverlay) hudOverlay.classList.remove('opacity-0');

  lucide.createIcons();
  animationReqId = requestAnimationFrame(animationTick);
  return true;
}

function pausePlayback() {
  isPlaying = false;
  if (animationReqId) {
    cancelAnimationFrame(animationReqId);
    animationReqId = null;
  }

  const playIcon = document.getElementById('play-icon');
  if (playIcon) playIcon.setAttribute('data-lucide', 'play');

  const playBtnText = document.getElementById('play-btn-text');
  if (playBtnText) playBtnText.innerText = 'Putar';

  const pulseDot = document.getElementById('island-pulse-dot');
  if (pulseDot) pulseDot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping-slow';

  const statusText = document.getElementById('island-status-text');
  if (statusText) statusText.innerText = 'DIJEDA';

  lucide.createIcons();
}

function togglePlayPause(showFeedback = false) {
  if (isPlaying) {
    pausePlayback();
    if (showFeedback) showTapFeedback('pause');
  } else {
    if (currentProgress >= 1) {
      currentProgress = 0.0;
      lastRenderedLegIndex = -1;
      lastRenderedIdx0 = -1;
      lastRenderedCompletedArcCount = -1;
    }
    const started = startPlayback();
    if (started && showFeedback) showTapFeedback('play');
  }
}

function showTapFeedback(type) {
  const overlay = document.getElementById('tap-feedback-overlay');
  const icon = document.getElementById('tap-feedback-icon');
  if (!overlay || !icon) return;

  icon.setAttribute('data-lucide', type === 'play' ? 'play' : 'pause');
  lucide.createIcons();

  overlay.classList.remove('opacity-0', 'scale-75');
  overlay.classList.add('opacity-100', 'scale-100');

  setTimeout(() => {
    overlay.classList.remove('opacity-100', 'scale-100');
    overlay.classList.add('opacity-0', 'scale-75');
  }, 450);
}

function restartPlayback() {
  pausePlayback();
  currentProgress = 0.0;
  lastRenderedLegIndex = -1;
  lastRenderedIdx0 = -1;
  lastRenderedCompletedArcCount = -1;
  if (allInterpolatedPoints.length > 0) renderFrame(0.0, true);
}

function startGeneratedJourneyAnimation() {
  if (!autoPlayAfterImport || !allInterpolatedPoints.length || !isMapReadyForPlayback()) return false;

  if (!startPlayback()) return false;
  autoPlayAfterImport = false;
  return true;
}

function animationTick(now) {
  if (!isPlaying) return;

  const delta = Math.min(0.08, (now - lastTimestamp) / 1000);
  lastTimestamp = now;

  currentProgress += delta / totalAnimationDuration;

  if (currentProgress >= 1.0) {
    currentProgress = 1.0;
    renderFrame(1.0, false);
    pausePlayback();
    return;
  }

  renderFrame(currentProgress, false);
  animationReqId = requestAnimationFrame(animationTick);
}

// 9. Frame Renderer with Hardware-Accelerated DOM Marker & Zero-Lag GeoJSON Caching
function renderFrame(progress, isImmediate = false) {
  const totalPts = allInterpolatedPoints.length;
  if (!totalPts || !map || mapStyleChangePending) return;

  const clampedProgress = Math.max(0, Math.min(1, progress));
  const floatIdx = clampedProgress * (totalPts - 1);
  const idx0 = Math.floor(floatIdx);
  const idx1 = Math.min(totalPts - 1, idx0 + 1);
  const frac = floatIdx - idx0;

  const pt0 = allInterpolatedPoints[idx0];
  const pt1 = allInterpolatedPoints[idx1];

  // 1. Sub-frame Coordinate & Circular Bearing Interpolation
  const curLng = lerp(pt0.lng, pt1.lng, frac);
  const curLat = lerp(pt0.lat, pt1.lat, frac);
  const curBearing = lerpAngle(pt0.bearing, pt1.bearing, frac);
  const curDistance = lerp(pt0.distanceKmSoFar, pt1.distanceKmSoFar || pt0.distanceKmSoFar, frac);

  // 2. Hardware-Accelerated DOM Marker Update (Native GPU 60-120 FPS, Zero WebWorker Lag)
  if (vehicleMarker) {
    vehicleMarker.setLngLat([curLng, curLat]);
    vehicleMarker.setRotation(curBearing);
    if (vehicleMarkerElement) {
      vehicleMarkerElement.style.display = pt0.showVehicle ? 'flex' : 'none';
    }
  }

  // 3. Smart GeoJSON Updates (Prevents WebWorker Traffic Jams)
  // A completed arc is added when a transit bridge begins, before the next leg.
  const completedArcCount = (pt0.completedArcs || []).length;
  if (isImmediate || pt0.legIndex !== lastRenderedLegIndex || completedArcCount !== lastRenderedCompletedArcCount) {
    lastRenderedLegIndex = pt0.legIndex;
    lastRenderedCompletedArcCount = completedArcCount;
    updateCompletedRouteSource(pt0);
  }

  // Only update the active flight trail when entering a new waypoint or immediately.
  if (isImmediate || idx0 !== lastRenderedIdx0) {
    lastRenderedIdx0 = idx0;
    updateActiveRouteSource(pt0);
  }

  // 4. Stable Smooth Camera Follower
  let targetBearing = cameraBearing;
  let targetPitch = cameraPitch;
  let targetZoom = cameraZoom;
  const targetCenter = [curLng, curLat];

  switch (cameraMode) {
    case 'stable-north':
      targetBearing = cameraBearing;
      break;

    case 'smooth-follow':
      if (isExporting) {
        targetBearing = cameraBearing;
      } else {
        targetBearing = normalizeAngle(curBearing * 0.25);
      }
      break;

    case 'overview':
      if (activeCityFeatures && activeCityFeatures.length >= 2) {
        let minLng = Infinity, maxLng = -Infinity, minLat = Infinity, maxLat = -Infinity;
        for (const feat of activeCityFeatures) {
          const c = feat.geometry.coordinates;
          if (c[0] < minLng) minLng = c[0];
          if (c[0] > maxLng) maxLng = c[0];
          if (c[1] < minLat) minLat = c[1];
          if (c[1] > maxLat) maxLat = c[1];
        }
        targetCenter[0] = (minLng + maxLng) / 2;
        targetCenter[1] = (minLat + maxLat) / 2;
        const span = Math.max(maxLng - minLng, (maxLat - minLat) * 1.5);
        targetZoom = Math.max(1.5, Math.min(6.5, 8.5 - Math.log2(span + 1)));
      } else {
        targetZoom = Math.max(3.0, cameraZoom - 1.0);
      }
  }

  currentCamPos.lng = lerp(currentCamPos.lng, targetCenter[0], 0.20);
  currentCamPos.lat = lerp(currentCamPos.lat, targetCenter[1], 0.20);
  currentCamBearing = lerpAngle(currentCamBearing, targetBearing, 0.12);
  currentCamZoom = lerp(currentCamZoom, targetZoom, 0.15);
  currentCamPitch = lerp(currentCamPitch, targetPitch, 0.15);

  map.jumpTo({
    center: [currentCamPos.lng, currentCamPos.lat],
    zoom: currentCamZoom,
    pitch: currentCamPitch,
    bearing: currentCamBearing
  });

  // 5. Update journey HUD overlay
  const setHudText = (id, text) => {
    const el = document.getElementById(id);
    if (el && el.innerText !== text) el.innerText = text;
  };
  setHudText('hud-from-code', pt0.fromCode || '---');
  setHudText('hud-to-code', pt0.toCode || '---');
  setHudText('hud-from-city', shortPlaceName(pt0.fromName, pt0.fromCode));
  setHudText('hud-to-city', shortPlaceName(pt0.toName, pt0.toCode));
  setHudText('hud-date', formatHudDate(pt0.date));
  setHudText('hud-leg-counter', `Segmen ${pt0.legIndex + 1} dari ${pt0.legTotal}`);
  setHudText('hud-distance-live', `${Math.round(curDistance).toLocaleString('id-ID')} km`);
  const legPct = Math.round(Math.min(1, Math.max(0, pt0.legProgress ?? 0)) * 1000) / 10;
  const hudFill = document.getElementById('hud-progress-fill');
  if (hudFill) hudFill.style.width = `${legPct}%`;
  const hudDot = document.getElementById('hud-progress-dot');
  if (hudDot) hudDot.style.left = `${legPct}%`;

  // 6. Update Scrubber Progress Bar
  const progressPercent = clampedProgress * 100;
  const progressFill = document.getElementById('timeline-progress-fill');
  if (progressFill) {
    progressFill.style.transform = `scaleX(${clampedProgress})`;
    progressFill.parentElement?.setAttribute('aria-valuenow', String(Math.round(progressPercent)));
  }

  const currSec = Math.floor(clampedProgress * totalAnimationDuration);
  const timeCurr = document.getElementById('player-time-curr');
  if (timeCurr) timeCurr.innerText = formatTime(currSec);

  const timeTotal = document.getElementById('player-time-total');
  if (timeTotal) timeTotal.innerText = formatTime(totalAnimationDuration);
}

async function copyRenderedMapFrame(mapCanvas, ctx, sourceRect, targetRect) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(mapCanvas);
      ctx.drawImage(
        bitmap,
        sourceRect.x,
        sourceRect.y,
        sourceRect.width,
        sourceRect.height,
        targetRect.x,
        targetRect.y,
        targetRect.width,
        targetRect.height
      );
      bitmap.close();
      return;
    } catch (error) {
      console.warn('ImageBitmap map capture unavailable; using direct canvas copy:', error);
    }
  }

  ctx.drawImage(
    mapCanvas,
    sourceRect.x,
    sourceRect.y,
    sourceRect.width,
    sourceRect.height,
    targetRect.x,
    targetRect.y,
    targetRect.width,
    targetRect.height
  );
}

// 10. Video Exporter (Multi-Aspect Ratio 9:16, 1:1, 16:9 and 1080p/720p)
// Prefer MP4/H.264: it uploads cleanly to TikTok/Reels and is the only
// MediaRecorder format Safari offers. WebM stays as the Firefox fallback.
function pickExportFormat() {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return null;
  const candidates = [
    { mimeType: 'video/mp4;codecs=avc1.640028', extension: 'mp4', label: 'MP4' },
    { mimeType: 'video/mp4', extension: 'mp4', label: 'MP4' },
    { mimeType: 'video/webm;codecs=vp9', extension: 'webm', label: 'WebM' },
    { mimeType: 'video/webm;codecs=vp8', extension: 'webm', label: 'WebM' },
    { mimeType: 'video/webm', extension: 'webm', label: 'WebM' }
  ];
  return candidates.find(c => MediaRecorder.isTypeSupported(c.mimeType)) || null;
}

async function exportVideo916() {
  if (isExporting || allInterpolatedPoints.length === 0) return;

  pausePlayback();
  isExporting = true;
  exportCancelled = false;

  const exportBox = document.getElementById('export-status-box');
  const exportProgress = document.getElementById('export-progress-fill');
  const exportPercent = document.getElementById('export-percent');
  const exportStatusTitle = document.getElementById('export-status-title');
  const exportButton = document.getElementById('btn-export-mp4');
  if (exportBox) exportBox.classList.remove('hidden');
  const exportFormat = pickExportFormat();
  if (exportButton) exportButton.disabled = true;

  let targetWidth = 1080;
  let targetHeight = 1920;

  if (aspectRatio === '9:16') {
    targetWidth = videoQuality === '1080p' ? 1080 : 720;
    targetHeight = videoQuality === '1080p' ? 1920 : 1280;
  } else if (aspectRatio === '1:1') {
    targetWidth = videoQuality === '1080p' ? 1080 : 720;
    targetHeight = videoQuality === '1080p' ? 1080 : 720;
  } else if (aspectRatio === '16:9') {
    targetWidth = videoQuality === '1080p' ? 1920 : 1280;
    targetHeight = videoQuality === '1080p' ? 1080 : 720;
  }

  const canvas = document.getElementById('offscreen-video-canvas') || document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!exportFormat || typeof canvas.captureStream !== 'function') {
    isExporting = false;
    if (exportButton) exportButton.disabled = false;
    if (exportStatusTitle) exportStatusTitle.lastChild.textContent = ' Browser ini belum mendukung ekspor video. Coba Chrome atau Safari versi terbaru.';
    restartPlayback();
    return;
  }
  if (exportStatusTitle) exportStatusTitle.lastChild.textContent = ` Merender video ${exportFormat.label}...`;

  const stream = canvas.captureStream(30);
  const videoTrack = stream.getVideoTracks()[0];
  const recordedBlobs = [];
  const frameIntervalMs = 1000 / 30;
  let previousFrameTime = performance.now();

  const options = { mimeType: exportFormat.mimeType, videoBitsPerSecond: 10000000 };

  const mediaRecorder = new MediaRecorder(stream, options);
  mediaRecorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) recordedBlobs.push(e.data);
  };

  const recordingStopped = new Promise((resolve, reject) => {
    mediaRecorder.addEventListener('stop', resolve, { once: true });
    mediaRecorder.addEventListener('error', (event) => {
      reject(event.error || new Error('Perekam video gagal.'));
    }, { once: true });
  });

  mediaRecorder.start();

  const targetTotalExportFrames = Math.round(totalAnimationDuration * 30);
  const mapCanvas = map.getCanvas();
  const firstPoint = allInterpolatedPoints[0];

  // Start export from the route instead of easing in from the app's default globe center.
  currentCamPos = { lng: firstPoint.lng, lat: firstPoint.lat };
  currentCamBearing = cameraBearing;
  currentCamZoom = cameraZoom;
  currentCamPitch = cameraPitch;
  lastRenderedLegIndex = -1;
  lastRenderedIdx0 = -1;
  lastRenderedCompletedArcCount = -1;

  for (let f = 0; f <= targetTotalExportFrames; f++) {
    if (exportCancelled) {
      mediaRecorder.stop();
      await recordingStopped;
      stream.getTracks().forEach(track => track.stop());
      if (exportBox) exportBox.classList.add('hidden');
      isExporting = false;
      return;
    }

    const prog = f / targetTotalExportFrames;
    renderFrame(prog, true);

    map.triggerRepaint();
    await new Promise(resolve => {
      let resolved = false;
      const onRender = () => {
        if (!resolved) {
          resolved = true;
          resolve();
        }
      };
      map.once('render', onRender);
      setTimeout(onRender, 40);
    });

    const totalPts = allInterpolatedPoints.length;
    const floatIdx = prog * (totalPts - 1);
    const idx0 = Math.floor(floatIdx);
    const idx1 = Math.min(totalPts - 1, idx0 + 1);
    const frac = floatIdx - idx0;
    const pt0 = allInterpolatedPoints[idx0];
    const pt1 = allInterpolatedPoints[idx1];
    const curLng = lerp(pt0.lng, pt1.lng, frac);
    const curLat = lerp(pt0.lat, pt1.lat, frac);
    const curBearing = lerpAngle(pt0.bearing, pt1.bearing, frac);
    const curDistance = lerp(pt0.distanceKmSoFar, pt1.distanceKmSoFar || pt0.distanceKmSoFar, frac);

    // 1. Draw Background
    ctx.fillStyle = '#090D16';
    ctx.fillRect(0, 0, targetWidth, targetHeight);

    // 2. Draw Map
    let scaleX = 1, scaleY = 1, offsetX = 0, offsetY = 0;
    if (mapCanvas && mapCanvas.width > 0 && mapCanvas.height > 0) {
      const canvasAspect = mapCanvas.width / mapCanvas.height;
      const targetAspect = targetWidth / targetHeight;

      let sx = 0, sy = 0, sw = mapCanvas.width, sh = mapCanvas.height;
      if (canvasAspect > targetAspect) {
        sw = mapCanvas.height * targetAspect;
        sx = (mapCanvas.width - sw) / 2;
      } else {
        sh = mapCanvas.width / targetAspect;
        sy = (mapCanvas.height - sh) / 2;
      }
      await copyRenderedMapFrame(
        mapCanvas,
        ctx,
        { x: sx, y: sy, width: sw, height: sh },
        { x: 0, y: 0, width: targetWidth, height: targetHeight }
      );

      scaleX = targetWidth / sw;
      scaleY = targetHeight / sh;
      offsetX = -sx * scaleX;
      offsetY = -sy * scaleY;
    }

    // 3. Draw Aircraft Silhouette in Export Frame at Projected Coordinates
    if (pt0.showVehicle && map) {
      const screenPos = map.project([curLng, curLat]);
      const exportScreenX = screenPos.x * (mapCanvas.width / map.getContainer().clientWidth) * scaleX + offsetX;
      const exportScreenY = screenPos.y * (mapCanvas.height / map.getContainer().clientHeight) * scaleY + offsetY;

      ctx.save();
      ctx.translate(exportScreenX, exportScreenY);
      ctx.rotate((curBearing * Math.PI) / 180);

      const renderVehicleScale = (targetWidth / 1080) * vehicleScale * 1.2;
      ctx.scale(renderVehicleScale, renderVehicleScale);

      // Draw Selected Vehicle Silhouette in Offscreen Canvas
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 8;

      ctx.fillStyle = vehicleColor;
      ctx.strokeStyle = vehicleColor === '#0F172A' || vehicleColor === '#000000' ? '#64748B' : '#CBD5E1';
      ctx.lineWidth = 2;

      if (vehicleModel === 'car') {
        ctx.beginPath();
        ctx.roundRect(-16, -26, 32, 52, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(-12, -14, 24, 10);
        ctx.fillRect(-11, 10, 22, 8);
      } else if (vehicleModel === 'train') {
        ctx.beginPath();
        ctx.moveTo(0, -30);
        ctx.lineTo(12, -16);
        ctx.lineTo(12, 30);
        ctx.lineTo(-12, 30);
        ctx.lineTo(-12, -16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(-8, -10, 16, 26);
      } else if (vehicleModel === 'ship') {
        ctx.beginPath();
        ctx.moveTo(0, -32);
        ctx.bezierCurveTo(16, -14, 16, 18, 12, 30);
        ctx.lineTo(-12, 30);
        ctx.bezierCurveTo(-16, 18, -16, -14, 0, -32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (vehicleModel === 'radar-arrow') {
        ctx.beginPath();
        ctx.moveTo(0, -30);
        ctx.lineTo(24, 24);
        ctx.lineTo(0, 14);
        ctx.lineTo(-24, 24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        // Airplane (Commercial / Jet)
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(34, 10);
        ctx.lineTo(32, 16);
        ctx.lineTo(5, 7);
        ctx.lineTo(0, 7);
        ctx.lineTo(-5, 7);
        ctx.lineTo(-32, 16);
        ctx.lineTo(-34, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#64748B';
        ctx.fillRect(12, 1, 6, 14);
        ctx.fillRect(-18, 1, 6, 14);

        ctx.fillStyle = vehicleColor;
        ctx.beginPath();
        ctx.moveTo(0, 20);
        ctx.lineTo(18, 29);
        ctx.lineTo(16, 33);
        ctx.lineTo(0, 29);
        ctx.lineTo(-16, 33);
        ctx.lineTo(-18, 29);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = vehicleColor;
        ctx.beginPath();
        ctx.moveTo(0, -32);
        ctx.bezierCurveTo(6, -26, 7, -10, 6, 26);
        ctx.lineTo(0, 32);
        ctx.lineTo(-6, 26);
        ctx.bezierCurveTo(-7, -10, -6, -26, 0, -32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.moveTo(0, -26);
        ctx.lineTo(3.5, -20);
        ctx.lineTo(-3.5, -20);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }

    // 4. Draw journey HUD card (mirrors the on-screen HUD)
    const scale = targetWidth / 1080;
    const padX = 50 * scale;
    const cardW = targetWidth - padX * 2;
    const cardH = 196 * scale;

    // In landscape (16:9) and square (1:1), place HUD at bottom with safe margin
    let padY = 60 * scale;
    if (aspectRatio === '16:9' || aspectRatio === '1:1') {
      padY = targetHeight - cardH - (50 * scale);
    }

    const hudInk = '#F5F1E8';
    const hudMuted = 'rgba(245, 241, 232, 0.62)';
    const hudAccent = '#E07856';
    const innerX = padX + 44 * scale;
    const innerRight = padX + cardW - 44 * scale;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 30 * scale;
    ctx.shadowOffsetY = 10 * scale;
    ctx.fillStyle = 'rgba(16, 19, 24, 0.90)';
    ctx.beginPath();
    ctx.roundRect(padX, padY, cardW, cardH, 36 * scale);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = 2 * scale;
    ctx.stroke();
    ctx.restore();

    // Route codes
    ctx.fillStyle = hudInk;
    ctx.font = `800 ${Math.round(54 * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(pt0.fromCode || '---', innerX, padY + 74 * scale);
    ctx.textAlign = 'right';
    ctx.fillText(pt0.toCode || '---', innerRight, padY + 74 * scale);

    // City names under the codes
    ctx.fillStyle = hudMuted;
    ctx.font = `500 ${Math.round(27 * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(shortPlaceName(pt0.fromName, pt0.fromCode), innerX, padY + 112 * scale);
    ctx.textAlign = 'right';
    ctx.fillText(shortPlaceName(pt0.toName, pt0.toCode), innerRight, padY + 112 * scale);

    // Leg progress track between the codes
    const trackY = padY + 56 * scale;
    const trackX0 = innerX + 190 * scale;
    const trackX1 = innerRight - 190 * scale;
    const legFrac = Math.min(1, Math.max(0, pt0.legProgress ?? 0));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 4 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(trackX0, trackY);
    ctx.lineTo(trackX1, trackY);
    ctx.stroke();
    if (legFrac > 0) {
      ctx.strokeStyle = hudAccent;
      ctx.beginPath();
      ctx.moveTo(trackX0, trackY);
      ctx.lineTo(trackX0 + (trackX1 - trackX0) * legFrac, trackY);
      ctx.stroke();
    }
    ctx.fillStyle = hudAccent;
    ctx.beginPath();
    ctx.arc(trackX0 + (trackX1 - trackX0) * legFrac, trackY, 11 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#101318';
    ctx.lineWidth = 4 * scale;
    ctx.stroke();

    // Meta line: date + segment on the left, distance on the right
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(innerX, padY + 140 * scale);
    ctx.lineTo(innerRight, padY + 140 * scale);
    ctx.stroke();

    ctx.fillStyle = hudMuted;
    ctx.font = `500 ${Math.round(28 * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(`${formatHudDate(pt0.date)} · Segmen ${pt0.legIndex + 1} dari ${pt0.legTotal}`, innerX, padY + 176 * scale);

    ctx.fillStyle = hudInk;
    ctx.font = `700 ${Math.round(32 * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(curDistance).toLocaleString('id-ID')} km`, innerRight, padY + 176 * scale);
    ctx.textAlign = 'left';

    // Map attribution remains visible in the exported video.
    const attrText = BASEMAP_EXPORT_ATTRIBUTION;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = `${Math.round(13 * scale)}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(attrText, targetWidth - 24 * scale, targetHeight - 20 * scale);
    ctx.textAlign = 'left';

    // Explicitly submit this completed frame when the browser supports manual capture.
    if (typeof videoTrack?.requestFrame === 'function') videoTrack.requestFrame();

    // MediaRecorder timestamps frames in real time, so pace fast frames at 30 fps.
    const frameElapsedMs = performance.now() - previousFrameTime;
    if (frameElapsedMs < frameIntervalMs) {
      await new Promise(resolve => setTimeout(resolve, frameIntervalMs - frameElapsedMs));
    }
    previousFrameTime = performance.now();

    // Update Progress UI
    const pct = Math.round((f / targetTotalExportFrames) * 100);
    if (exportProgress) exportProgress.style.transform = `scaleX(${pct / 100})`;
    if (exportPercent) exportPercent.innerText = `${pct}%`;
  }

  mediaRecorder.stop();
  await recordingStopped;
  stream.getTracks().forEach(track => track.stop());

  if (exportProgress) exportProgress.style.transform = 'scaleX(1)';
  if (exportPercent) exportPercent.innerText = '100%';

  const blob = new Blob(recordedBlobs, { type: mediaRecorder.mimeType || exportFormat.mimeType });
  const url = URL.createObjectURL(blob);
  const cleanTitle = (journeyTitle || 'mapstory').toLowerCase().replace(/[^a-z0-9]/g, '_');
  const downloadName = `${cleanTitle}_${aspectRatio.replace(':', 'x')}_${videoQuality}.${exportFormat.extension}`;

  if (exportStatusTitle) exportStatusTitle.lastChild.textContent = ' Video siap diunduh';
  if (exportButton) {
    exportButton.disabled = false;
    exportButton.dataset.downloadUrl = url;
    exportButton.dataset.downloadName = downloadName;
    const exportLabel = document.getElementById('export-btn-label');
    if (exportLabel) exportLabel.innerText = `Unduh ${exportFormat.label}`;
  }

  isExporting = false;
  restartPlayback();
}

function downloadPreparedVideo(button) {
  const url = button?.dataset.downloadUrl;
  if (!url) return false;

  const a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = button.dataset.downloadName || 'mapstory.webm';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  setTimeout(() => window.URL.revokeObjectURL(url), 30000);
  delete button.dataset.downloadUrl;
  delete button.dataset.downloadName;
  const exportLabel = document.getElementById('export-btn-label');
  if (exportLabel) exportLabel.innerText = 'Ekspor';
  const exportBox = document.getElementById('export-status-box');
  if (exportBox) exportBox.classList.add('hidden');
  return true;
}

function setFileStatus(message, tone = 'neutral') {
  const badge = document.getElementById('file-status-badge');
  if (!badge) return;
  badge.textContent = message;
  badge.dataset.tone = tone;
}

// 12. UI Wiring & Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons();

  // Keep keyboard traversal aligned with the mobile reading order.
  const studioMain = document.querySelector('main[data-layout="studio"]');
  const previewArea = studioMain?.querySelector('[data-area="preview"]');
  const settingsArea = studioMain?.querySelector('[data-area="settings"]');
  if (studioMain && previewArea && settingsArea) studioMain.insertBefore(previewArea, settingsArea);

  initMap();

  function syncPressedState(selector, selectedButton) {
    document.querySelectorAll(selector).forEach((button) => {
      button.setAttribute('aria-pressed', String(button === selectedButton));
    });
  }

  ['.period-btn', '.aspect-btn', '.quality-btn', '.camera-mode-btn', '.style-option',
    '.vehicle-model-btn', '.vehicle-size-btn'].forEach((selector) => {
    document.querySelectorAll(selector).forEach((button) => {
      button.setAttribute('aria-pressed', String(button.classList.contains('active')));
    });
  });

  // File Upload Handlers
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const btnBrowse = document.getElementById('btn-browse-files');

  if (btnBrowse) {
    btnBrowse.addEventListener('click', (e) => {
      e.stopPropagation();
      if (fileInput) {
        fileInput.value = '';
        fileInput.click();
      }
    });
  }

  if (dropZone) {
    dropZone.addEventListener('click', (e) => {
      if (e.target.closest('#btn-browse-files')) return;
      if (fileInput) {
        fileInput.value = '';
        fileInput.click();
      }
    });
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('border-brand-500', 'bg-brand-500/5');
    });
    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('border-brand-500', 'bg-brand-500/5');
    });
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('border-brand-500', 'bg-brand-500/5');
      if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
    });
  }

  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length) handleFile(e.target.files[0]);
    });
  }

  function handleFile(file) {
    if (!file.name.toLowerCase().endsWith('.json')) {
      setFileStatus('Pilih file Timeline Google Maps berformat JSON.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      const content = evt.target.result;
      try {
        const parsed = JSON.parse(content);

        const { segments: parsedSegs, skippedCount } = parseTimelineInput(parsed);
        if (parsedSegs.length > 0) {
          allLoadedSegments = parsedSegs;
          autoPlayAfterImport = true;
          applyPeriodFilter();
          const skipMsg = skippedCount > 0 ? `, ${skippedCount} dilewati` : '';
          setFileStatus(`${file.name} (${allLoadedSegments.length} segmen rute${skipMsg})`, 'success');
          startPlaybackWhenMapReady();
        } else {
          setFileStatus('File Timeline tidak berisi perjalanan yang bisa digunakan.', 'error');
        }
      } catch (error) {
        console.warn('Unable to process timeline file:', error);
        setFileStatus('File Timeline tidak dapat diproses. Periksa format JSON-nya.', 'error');
      }
    };
    reader.onerror = () => setFileStatus('File gagal dibaca. Coba pilih file lain.', 'error');
    reader.readAsText(file);
  }

  // Collapsible Guide Toggle
  const toggleGuideBtn = document.getElementById('toggle-guide-btn');
  const guideContent = document.getElementById('guide-content');
  const guideChevron = document.getElementById('guide-chevron');
  const headerGuideLink = document.getElementById('header-guide-link');

  function setGuideExpanded(expanded) {
    if (!toggleGuideBtn || !guideContent) return;
    guideContent.classList.toggle('hidden', !expanded);
    if (guideChevron) guideChevron.style.transform = expanded ? 'rotate(180deg)' : 'rotate(0deg)';
    toggleGuideBtn.setAttribute('aria-expanded', String(expanded));
  }

  if (toggleGuideBtn && guideContent) {
    toggleGuideBtn.addEventListener('click', () => {
      setGuideExpanded(guideContent.classList.contains('hidden'));
    });
  }

  if (headerGuideLink && toggleGuideBtn && guideContent) {
    headerGuideLink.addEventListener('click', () => {
      setGuideExpanded(true);
    });
  }

  // Period / Date Range Buttons
  document.getElementById('btn-period-all').addEventListener('click', () => {
    setPeriodActive('btn-period-all', 'all');
  });
  document.getElementById('btn-period-custom').addEventListener('click', () => {
    setPeriodActive('btn-period-custom', 'custom');
  });

  function setPeriodActive(btnId, mode) {
    document.querySelectorAll('.period-btn').forEach(b => {
      b.classList.remove('active', 'border-brand-500', 'bg-brand-500/10', 'text-white');
      b.classList.add('border-slate-800', 'bg-slate-900/60', 'text-slate-300');
    });
    const target = document.getElementById(btnId);
    if (target) {
      target.classList.add('active', 'border-brand-500', 'bg-brand-500/10', 'text-white');
      target.classList.remove('border-slate-800', 'bg-slate-900/60', 'text-slate-300');
      syncPressedState('.period-btn', target);
    }

    periodFilterMode = mode;
    const customInputs = document.getElementById('custom-date-inputs');
    if (customInputs) {
      if (mode === 'custom') customInputs.classList.remove('hidden');
      else customInputs.classList.add('hidden');
    }
    applyPeriodFilter();
  }

  const inputStartDate = document.getElementById('input-start-date');
  const inputEndDate = document.getElementById('input-end-date');
  if (inputStartDate && inputEndDate) {
    inputStartDate.addEventListener('change', (e) => {
      startDateFilter = e.target.value;
      if (periodFilterMode === 'custom') applyPeriodFilter();
    });
    inputEndDate.addEventListener('change', (e) => {
      endDateFilter = e.target.value;
      if (periodFilterMode === 'custom') applyPeriodFilter();
    });
  }

  // Aspect Ratio Selector
  document.querySelectorAll('.aspect-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.aspect-btn').forEach(b => {
        b.classList.remove('active', 'border-brand-500', 'bg-brand-500/10', 'text-white');
        b.classList.add('border-slate-800', 'bg-slate-900/60', 'text-slate-300');
      });
      btn.classList.add('active', 'border-brand-500', 'bg-brand-500/10', 'text-white');
      btn.classList.remove('border-slate-800', 'bg-slate-900/60', 'text-slate-300');
      syncPressedState('.aspect-btn', btn);

      aspectRatio = btn.getAttribute('data-aspect');
      const frame = document.getElementById('phone-frame-box');
      const island = document.getElementById('dynamic-island');
      const homeBar = document.getElementById('ios-home-bar');

      if (frame) {
        frame.classList.remove('mockup-916', 'mockup-11', 'mockup-169');
        if (aspectRatio === '9:16') {
          frame.classList.add('mockup-916');
          if (island) island.classList.remove('hidden');
          if (homeBar) homeBar.classList.remove('hidden');
        } else if (aspectRatio === '1:1') {
          frame.classList.add('mockup-11');
          if (island) island.classList.add('hidden');
          if (homeBar) homeBar.classList.add('hidden');
        } else if (aspectRatio === '16:9') {
          frame.classList.add('mockup-169');
          if (island) island.classList.remove('hidden');
          if (homeBar) homeBar.classList.remove('hidden');
        }
      }

      if (map) {
        requestAnimationFrame(() => map.resize());
      }
    });
  });

  // Quality Selector
  document.querySelectorAll('.quality-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.quality-btn').forEach(b => {
        b.classList.remove('active', 'border-brand-500', 'bg-brand-500/10', 'text-white');
        b.classList.add('border-slate-800', 'bg-slate-900/60', 'text-slate-300');
      });
      btn.classList.add('active', 'border-brand-500', 'bg-brand-500/10', 'text-white');
      btn.classList.remove('border-slate-800', 'bg-slate-900/60', 'text-slate-300');
      syncPressedState('.quality-btn', btn);
      videoQuality = btn.getAttribute('data-quality');
    });
  });

  // Duration Controls
  const durationSlider = document.getElementById('duration-slider');
  const durationVal = document.getElementById('duration-val');
  const btnDurationAuto = document.getElementById('btn-duration-auto');

  if (durationSlider) updateDurationSliderPresentation(durationSlider.value);

  if (durationSlider) {
    durationSlider.addEventListener('input', (e) => {
      isAutoDuration = false;
      totalAnimationDuration = parseInt(e.target.value);
      updateDurationSliderPresentation(totalAnimationDuration);
      if (btnDurationAuto) btnDurationAuto.setAttribute('aria-pressed', 'false');
      if (durationVal) durationVal.innerText = `${totalAnimationDuration}s`;
      const timeTotal = document.getElementById('player-time-total');
      if (timeTotal) timeTotal.innerText = formatTime(totalAnimationDuration);
      if (btnDurationAuto) {
        btnDurationAuto.classList.remove('bg-brand-500/20', 'text-brand-300', 'border-brand-500/40');
        btnDurationAuto.classList.add('bg-slate-800', 'text-slate-400', 'border-slate-700');
      }
    });
  }

  if (btnDurationAuto) {
    btnDurationAuto.addEventListener('click', () => {
      isAutoDuration = true;
      btnDurationAuto.setAttribute('aria-pressed', 'true');
      btnDurationAuto.classList.add('bg-brand-500/20', 'text-brand-300', 'border-brand-500/40');
      btnDurationAuto.classList.remove('bg-slate-800', 'text-slate-400', 'border-slate-700');
      applyPeriodFilter();
    });
  }

  // Camera Style Buttons
  document.querySelectorAll('.camera-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.camera-mode-btn').forEach(b => {
        b.classList.remove('active', 'border-brand-500', 'bg-brand-500/10');
        b.classList.add('border-slate-800', 'bg-slate-900/60');
      });
      btn.classList.add('active', 'border-brand-500', 'bg-brand-500/10');
      btn.classList.remove('border-slate-800', 'bg-slate-900/60');
      syncPressedState('.camera-mode-btn', btn);
      cameraMode = btn.getAttribute('data-cam');
      if (allInterpolatedPoints.length) renderFrame(currentProgress, true);
    });
  });

  // Map Themes
  document.querySelectorAll('.style-option').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.style-option').forEach(b => {
        b.classList.remove('active', 'border-brand-500', 'bg-brand-500/10');
        b.classList.add('border-slate-800', 'bg-slate-900/60');
        const icon = b.querySelector('.check-icon');
        if (icon) icon.classList.add('hidden');
      });
      btn.classList.add('active', 'border-brand-500', 'bg-brand-500/10');
      btn.classList.remove('border-slate-800', 'bg-slate-900/60');
      syncPressedState('.style-option', btn);
      const icon = btn.querySelector('.check-icon');
      if (icon) icon.classList.remove('hidden');

      const styleKey = btn.getAttribute('data-style');
      currentStyle = styleKey;
      const currentStyleLabel = document.getElementById('current-style-label');
      if (currentStyleLabel) currentStyleLabel.textContent = btn.querySelector('.font-bold').textContent.trim();

      applyCurrentMapStyle();
    });
  });

  // Vehicle Model Buttons (Flightradar24 / Flighty Style)
  document.querySelectorAll('.vehicle-model-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.vehicle-model-btn').forEach(b => {
        b.classList.remove('active', 'border-brand-500', 'bg-brand-500/20');
        b.classList.add('border-slate-700', 'bg-slate-800');
        const nameSpan = b.querySelector('span');
        if (nameSpan) {
          nameSpan.classList.remove('text-white', 'font-bold');
          nameSpan.classList.add('text-slate-400');
        }
      });
      btn.classList.add('active', 'border-brand-500', 'bg-brand-500/20');
      btn.classList.remove('border-slate-700', 'bg-slate-800');
      syncPressedState('.vehicle-model-btn', btn);
      const nameSpan = btn.querySelector('span');
      if (nameSpan) {
        nameSpan.classList.add('text-white', 'font-bold');
        nameSpan.classList.remove('text-slate-400');
      }

      vehicleModel = btn.getAttribute('data-model');
      const modelName = btn.getAttribute('data-name') || 'Pesawat komersial';
      const disp = document.getElementById('current-vehicle-display');
      if (disp) disp.innerText = modelName;

      createOrUpdateVehicleDOMMarker();
      if (allInterpolatedPoints.length) renderFrame(currentProgress, true);
    });
  });

  // Vehicle Pointer Size Buttons
  document.querySelectorAll('.vehicle-size-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      document.querySelectorAll('.vehicle-size-btn').forEach(b => {
        b.classList.remove('active', 'border-brand-500', 'bg-brand-500/20', 'text-brand-300', 'font-bold');
        b.classList.add('border-slate-700', 'bg-slate-800', 'text-slate-400', 'font-medium');
      });
      btn.classList.add('active', 'border-brand-500', 'bg-brand-500/20', 'text-brand-300', 'font-bold');
      btn.classList.remove('border-slate-700', 'bg-slate-800', 'text-slate-400', 'font-medium');
      syncPressedState('.vehicle-size-btn', btn);

      vehicleScale = parseFloat(btn.getAttribute('data-size')) || 1.6;
      const sizeLabel = btn.getAttribute('data-label') || `${vehicleScale}x`;
      const disp = document.getElementById('current-size-display');
      if (disp) disp.innerText = sizeLabel;

      createOrUpdateVehicleDOMMarker();
      if (allInterpolatedPoints.length) renderFrame(currentProgress, true);
    });
  });

  // Color Pickers (Strictly for Line & Glowing Trails)
  function clearColorButtonSelection() {
    document.querySelectorAll('.color-btn:not(.vehicle-color-btn)').forEach((button) => {
      button.classList.remove('ring-2', 'ring-white', 'ring-offset-2', 'ring-offset-slate-900', 'active', 'opacity-100');
      button.classList.add('opacity-85');
      button.setAttribute('aria-pressed', 'false');
      const check = button.querySelector('.check-icon');
      if (check) check.classList.add('hidden');
    });
  }

  document.querySelectorAll('.color-btn:not(.vehicle-color-btn)').forEach(btn => {
    btn.addEventListener('click', () => {
      clearColorButtonSelection();
      btn.classList.add('ring-2', 'ring-white', 'ring-offset-2', 'ring-offset-slate-900', 'active', 'opacity-100');
      btn.classList.remove('opacity-85');
      btn.setAttribute('aria-pressed', 'true');
      const check = btn.querySelector('.check-icon');
      if (check) check.classList.remove('hidden');
      trailColor = btn.getAttribute('data-color');
      const disp = document.getElementById('route-color-val');
      if (disp) disp.innerText = trailColor;
      updateLayerColors();
    });
  });

  const customColorPicker = document.getElementById('custom-color-picker');
  if (customColorPicker) {
    customColorPicker.addEventListener('input', (e) => {
      clearColorButtonSelection();
      trailColor = e.target.value;
      const disp = document.getElementById('route-color-val');
      if (disp) disp.innerText = trailColor;
      updateLayerColors();
    });
  }

  // Vehicle Color Pickers (Separate Vehicle Palette)
  function clearVehicleColorButtonSelection() {
    document.querySelectorAll('.vehicle-color-btn').forEach((button) => {
      button.classList.remove('ring-2', 'ring-brand-500', 'ring-offset-2', 'ring-offset-slate-900', 'active', 'opacity-100');
      button.classList.add('opacity-85');
      button.setAttribute('aria-pressed', 'false');
      const check = button.querySelector('.check-icon');
      if (check) check.classList.add('hidden');
    });
  }

  document.querySelectorAll('.vehicle-color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      clearVehicleColorButtonSelection();
      btn.classList.add('ring-2', 'ring-brand-500', 'ring-offset-2', 'ring-offset-slate-900', 'active', 'opacity-100');
      btn.classList.remove('opacity-85');
      btn.setAttribute('aria-pressed', 'true');
      const check = btn.querySelector('.check-icon');
      if (check) check.classList.remove('hidden');
      vehicleColor = btn.getAttribute('data-vehicle-color');
      const disp = document.getElementById('vehicle-color-val');
      if (disp) disp.innerText = vehicleColor;
      createOrUpdateVehicleDOMMarker();
      if (allInterpolatedPoints.length) renderFrame(currentProgress, true);
    });
  });

  const customVehicleColorPicker = document.getElementById('custom-vehicle-color-picker');
  if (customVehicleColorPicker) {
    customVehicleColorPicker.addEventListener('input', (e) => {
      clearVehicleColorButtonSelection();
      vehicleColor = e.target.value;
      const disp = document.getElementById('vehicle-color-val');
      if (disp) disp.innerText = vehicleColor;
      createOrUpdateVehicleDOMMarker();
      if (allInterpolatedPoints.length) renderFrame(currentProgress, true);
    });
  }

  function updateLayerColors() {
    if (!map) return;
    if (map.getLayer('flight-completed-glow')) map.setPaintProperty('flight-completed-glow', 'line-color', trailColor);
    if (map.getLayer('flight-active-glow')) map.setPaintProperty('flight-active-glow', 'line-color', trailColor);
    if (map.getLayer('city-points-pulse')) {
      map.setPaintProperty('city-points-pulse', 'circle-color', trailColor);
      map.setPaintProperty('city-points-pulse', 'circle-stroke-color', trailColor);
    }
    if (map.getLayer('city-points-core')) map.setPaintProperty('city-points-core', 'circle-stroke-color', trailColor);
    if (allInterpolatedPoints.length) renderFrame(currentProgress, true);
  }

  // Journey Title
  const journeyTitleInput = document.getElementById('journey-title-input');
  if (journeyTitleInput) {
    journeyTitleInput.addEventListener('input', (e) => {
      journeyTitle = e.target.value || 'MapStory Saya';
    });
  }

  // Tap Mockup Screen to Play / Pause
  const mapViewport = document.getElementById('map-viewport');
  if (mapViewport) {
    mapViewport.addEventListener('click', (e) => {
      if (isExporting) return;
      if (e.target.closest('button') || e.target.closest('input')) return;
      togglePlayPause(true);
    });
    mapViewport.addEventListener('keydown', (event) => {
      if (isExporting) return;
      if (event.repeat) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        togglePlayPause(false);
      }
    });
  }

  // Controls Bar
  document.getElementById('btn-play-pause').addEventListener('click', () => togglePlayPause(true));
  document.getElementById('btn-restart').addEventListener('click', restartPlayback);
  document.getElementById('btn-export-mp4').addEventListener('click', (event) => {
    const button = event.currentTarget;
    if (button.dataset.downloadUrl) {
      downloadPreparedVideo(button);
      return;
    }
    exportVideo916();
  });

  const btnCancelExport = document.getElementById('btn-cancel-export');
  if (btnCancelExport) {
    btnCancelExport.addEventListener('click', () => {
      exportCancelled = true;
    });
  }

  // Seek Bar
  const seekBar = document.getElementById('timeline-seek-bar');
  if (seekBar) {
    const seekTo = (nextProgress) => {
      if (!allInterpolatedPoints.length) return;
      currentProgress = Math.max(0, Math.min(1, nextProgress));
      lastRenderedLegIndex = -1;
      lastRenderedIdx0 = -1;
      lastRenderedCompletedArcCount = -1;
      renderFrame(currentProgress, true);
    };

    seekBar.addEventListener('click', (e) => {
      const rect = seekBar.getBoundingClientRect();
      seekTo((e.clientX - rect.left) / rect.width);
    });
    seekBar.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
        event.preventDefault();
        seekTo(currentProgress - 0.01);
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
        event.preventDefault();
        seekTo(currentProgress + 0.01);
      } else if (event.key === 'Home') {
        event.preventDefault();
        seekTo(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        seekTo(1);
      }
    });
  }
});

// Utility Helpers
function lerp(start, end, amt) {
  return (1 - amt) * start + amt * end;
}

function lerpAngle(a, b, amt) {
  let diff = (b - a) % 360;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return normalizeAngle(a + diff * amt);
}

function normalizeAngle(ang) {
  return ((ang % 360) + 360) % 360;
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}
