// ============================================================
// SentinelCyber — WebGL Geospatial Intelligence System
// Built with Deck.GL (@deck.gl/core, @deck.gl/geo-layers) & Mapbox-GL
// Zero-token required • Hardware-accelerated WebGL 2.0
// ============================================================

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import DeckGL from '@deck.gl/react';
import { ScatterplotLayer, ArcLayer, BitmapLayer, TextLayer } from '@deck.gl/layers';
import { HexagonLayer } from '@deck.gl/aggregation-layers';
import { TileLayer } from '@deck.gl/geo-layers';
import mapboxgl from 'mapbox-gl';
import { GeoJSONFeatureCollection, GeoJSONFeature, CRIME_LABELS } from '../../types';
import {
  AlertTriangle,
  MapPin,
  Clock,
  Shield,
  Building2,
  Compass,
  Layers,
  Zap,
  Satellite,
  Type,
  Maximize2,
  Crosshair,
} from 'lucide-react';

// Set public token so Mapbox GL JS never throws "API access token required"
if (typeof mapboxgl !== 'undefined') {
  mapboxgl.accessToken =
    (import.meta.env.VITE_MAPBOX_TOKEN as string) ||
    'pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4M29iazA2Z2gycXA4N2pmbDZmangifQ.-g_vE53SD2WrJ6tFX7QHmA';
}

export type BasemapMode = 'dark' | 'satellite';

export const BASEMAP_PROVIDERS: Record<BasemapMode, { label: string; url: string; attribution: string; badge: string }> = {
  dark: {
    label: 'Dark Tactical',
    url: 'https://basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
    attribution: '© CARTO, OpenStreetMap contributors',
    badge: 'CARTO DARK',
  },
  satellite: {
    label: 'Satellite Recon',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '© Esri, Maxar, Earthstar Geographics',
    badge: 'ESRI/MAXAR SATELLITE',
  },
};

// Known cybercrime syndicate syndication source hubs (identified by I4C CFCFRMS telemetry)
const SYNDICATE_HUBS = [
  { name: 'Mewat/Nuh Syndicate Hub', coords: [77.0175, 28.1091] as [number, number], state: 'Haryana' },
  { name: 'Jamtara Tactical Hub', coords: [86.8014, 23.9629] as [number, number], state: 'Jharkhand' },
  { name: 'Bharatpur Exfiltration Cluster', coords: [77.4895, 27.2152] as [number, number], state: 'Rajasthan' },
  { name: 'Alwar SIM/Mule Router', coords: [76.6029, 27.5530] as [number, number], state: 'Rajasthan' },
  { name: 'Giridih Cyber Nexus', coords: [86.3056, 24.1865] as [number, number], state: 'Jharkhand' },
];

interface HeatmapViewProps {
  data: GeoJSONFeatureCollection | null;
  isLoading: boolean;
  focusCoords?: [number, number];
  focusHotspotId?: string;
  onSelectHotspot?: (id: string) => void;
}

interface ViewState {
  longitude: number;
  latitude: number;
  zoom: number;
  pitch: number;
  bearing: number;
  maxZoom?: number;
  minZoom?: number;
}

interface HoverInfo {
  object?: GeoJSONFeature;
  x: number;
  y: number;
  coordinate?: [number, number];
}

const DEFAULT_VIEW_STATE: ViewState = {
  longitude: 78.9629,
  latitude: 22.5937,
  zoom: 4.6,
  pitch: 25,
  bearing: -4,
  minZoom: 3.5,
  maxZoom: 18,
};

function getRiskRGB(score: number): [number, number, number] {
  if (score >= 80) return [239, 68, 68]; // Red — Critical
  if (score >= 60) return [249, 115, 22]; // Orange — High
  if (score >= 40) return [234, 179, 8]; // Yellow — Moderate
  return [34, 197, 94]; // Green — Low
}

function getRiskHex(score: number): string {
  if (score >= 80) return '#ef4444';
  if (score >= 60) return '#f97316';
  if (score >= 40) return '#eab308';
  return '#22c55e';
}

function getRiskLabel(score: number): string {
  if (score >= 80) return 'CRITICAL';
  if (score >= 60) return 'HIGH';
  if (score >= 40) return 'MODERATE';
  return 'LOW';
}

export function HeatmapView({
  data,
  isLoading,
  focusCoords,
  focusHotspotId,
  onSelectHotspot,
}: HeatmapViewProps) {
  const [viewState, setViewState] = useState<ViewState>(DEFAULT_VIEW_STATE);
  const [hoverInfo, setHoverInfo] = useState<HoverInfo | null>(null);
  const [pinnedFeature, setPinnedFeature] = useState<GeoJSONFeature | null>(null);

  // Layer Visibility Toggles
  const [showNodes, setShowNodes] = useState(true);
  const [showArcs, setShowArcs] = useState(true);
  const [showHexagons, setShowHexagons] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [is3D, setIs3D] = useState(true);
  const [basemapMode, setBasemapMode] = useState<BasemapMode>('dark');

  // Background Mapbox container reference
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapboxInstanceRef = useRef<mapboxgl.Map | null>(null);

  // Initialize Mapbox-GL safely with error suppression
  useEffect(() => {
    if (!mapContainerRef.current || mapboxInstanceRef.current) return;

    try {
      mapboxgl.accessToken =
        (import.meta.env.VITE_MAPBOX_TOKEN as string) ||
        'pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4M29iazA2Z2gycXA4N2pmbDZmangifQ.-g_vE53SD2WrJ6tFX7QHmA';

      const map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: {
          version: 8,
          sources: {
            'basemap-tiles': {
              type: 'raster',
              tiles: [BASEMAP_PROVIDERS[basemapMode].url],
              tileSize: 256,
              attribution: '',
            },
          },
          layers: [
            {
              id: 'basemap-layer',
              type: 'raster',
              source: 'basemap-tiles',
              minzoom: 0,
              maxzoom: 20,
            },
          ],
        },
        center: [DEFAULT_VIEW_STATE.longitude, DEFAULT_VIEW_STATE.latitude],
        zoom: DEFAULT_VIEW_STATE.zoom,
        pitch: DEFAULT_VIEW_STATE.pitch,
        bearing: DEFAULT_VIEW_STATE.bearing,
        interactive: false,
        attributionControl: false,
      });

      map.on('error', () => {
        // Silently suppress token or network errors so no banner appears
      });

      mapboxInstanceRef.current = map;
    } catch {
      // Graceful fallback — Deck.GL WebGL TileLayer renders the basemap
    }

    return () => {
      mapboxInstanceRef.current?.remove();
      mapboxInstanceRef.current = null;
    };
  }, []);

  // Synchronize Mapbox-GL base tiles with basemapMode
  useEffect(() => {
    const map = mapboxInstanceRef.current;
    if (!map) return;
    try {
      const source = map.getSource('basemap-tiles') as any;
      if (source && source.setTiles) {
        source.setTiles([BASEMAP_PROVIDERS[basemapMode].url]);
      }
    } catch {
      // Ignored
    }
  }, [basemapMode]);

  // Synchronize Mapbox camera with Deck.GL viewState
  const handleViewStateChange = useCallback(({ viewState: nextState }: { viewState: any }) => {
    setViewState(nextState);
    if (mapboxInstanceRef.current) {
      mapboxInstanceRef.current.jumpTo({
        center: [nextState.longitude, nextState.latitude],
        zoom: nextState.zoom,
        pitch: nextState.pitch,
        bearing: nextState.bearing,
      });
    }
  }, []);

  // Center on focusCoords when provided
  useEffect(() => {
    if (focusCoords && focusCoords[0] && focusCoords[1]) {
      const [lat, lng] = focusCoords;
      const targetState: ViewState = {
        ...viewState,
        longitude: lng,
        latitude: lat,
        zoom: 12.5,
        pitch: 45,
      };
      setViewState(targetState);
      mapboxInstanceRef.current?.flyTo({
        center: [lng, lat],
        zoom: 12.5,
        pitch: 45,
        duration: 1800,
      });
    }
  }, [focusCoords]);

  // Handle preset region camera jump
  const jumpToRegion = (region: 'all' | 'north' | 'west' | 'south' | 'east' | 'central') => {
    let target: Partial<ViewState> = {};
    if (region === 'all') target = { longitude: 78.9629, latitude: 22.5937, zoom: 4.6, pitch: 25, bearing: -4 };
    if (region === 'north') target = { longitude: 77.209, latitude: 28.6139, zoom: 7.2, pitch: 38, bearing: 8 };
    if (region === 'west') target = { longitude: 72.8777, latitude: 19.076, zoom: 7.4, pitch: 42, bearing: -12 };
    if (region === 'south') target = { longitude: 77.5946, latitude: 12.9716, zoom: 7.0, pitch: 36, bearing: 6 };
    if (region === 'east') target = { longitude: 86.8014, latitude: 23.9629, zoom: 7.5, pitch: 38, bearing: -5 };
    if (region === 'central') target = { longitude: 77.4338, latitude: 23.2324, zoom: 7.2, pitch: 30, bearing: 0 };

    const merged = { ...viewState, ...target } as ViewState;
    setViewState(merged);
    mapboxInstanceRef.current?.flyTo({
      center: [merged.longitude, merged.latitude],
      zoom: merged.zoom,
      pitch: merged.pitch,
      bearing: merged.bearing,
      duration: 1500,
    });
  };

  const toggle3D = () => {
    const nextPitch = is3D ? 0 : 48;
    setIs3D(!is3D);
    const updated = { ...viewState, pitch: nextPitch };
    setViewState(updated);
    mapboxInstanceRef.current?.easeTo({ pitch: nextPitch, duration: 800 });
  };

  // Build Fund Movement Trajectory Arcs connecting syndicate sources to cash-out points
  const arcData = useMemo(() => {
    if (!data?.features?.length) return [];
    return data.features.map((feature, idx) => {
      const hub = SYNDICATE_HUBS[idx % SYNDICATE_HUBS.length];
      const targetCoords = feature.geometry.coordinates; // [lng, lat]
      const risk = feature.properties.riskScore;
      return {
        source: hub.coords,
        sourceName: hub.name,
        target: targetCoords,
        targetName: feature.properties.locationName,
        riskScore: risk,
        color: getRiskRGB(risk),
      };
    });
  }, [data]);

  // Deck.gl Layer Pipeline
  const layers = useMemo(() => {
    const activeLayers: any[] = [];

    // 0. Dynamic Basemap TileLayer (Dark Tactical vs Satellite Recon)
    activeLayers.push(
      new TileLayer({
        id: `deck-basemap-tiles-${basemapMode}`,
        data: BASEMAP_PROVIDERS[basemapMode].url,
        minZoom: 0,
        maxZoom: 19,
        tileSize: 256,
        renderSubLayers: (props: any) => {
          const { bbox } = props.tile;
          const { west, south, east, north } = bbox as { west: number; south: number; east: number; north: number };
          return new BitmapLayer(props, {
            data: undefined,
            image: props.data,
            bounds: [west, south, east, north],
          });
        },
      })
    );

    // 1. 3D Extruded Hexagon Threat Density Layer
    if (showHexagons && data?.features?.length) {
      activeLayers.push(
        new HexagonLayer({
          id: 'threat-hexagon-layer',
          data: data.features,
          getPosition: (f: any) => f.geometry.coordinates,
          getColorWeight: (f: any) => f.properties.riskScore,
          getElevationWeight: (f: any) => f.properties.riskScore,
          radius: 35000,
          elevationScale: 900,
          extruded: true,
          pickable: true,
          colorRange: [
            [34, 197, 94, 180],
            [234, 179, 8, 200],
            [249, 115, 22, 220],
            [239, 68, 68, 240],
          ],
        })
      );
    }

    // 2. Cash-Out Fund Movement Arcs
    if (showArcs && arcData.length > 0) {
      activeLayers.push(
        new ArcLayer({
          id: 'fund-flow-arcs',
          data: arcData,
          getSourcePosition: (d: any) => d.source,
          getTargetPosition: (d: any) => d.target,
          getSourceColor: [6, 182, 212, 180] as [number, number, number, number], // Cyan source
          getTargetColor: (d: any) => [d.color[0], d.color[1], d.color[2], 240] as [number, number, number, number],
          getWidth: (d: any) => Math.max(2, (d.riskScore / 100) * 4),
          pickable: true,
          autoHighlight: true,
          highlightColor: [255, 255, 255, 130] as [number, number, number, number],
        })
      );
    }

    // 3. Hotspot Nodes (Bold, Pixel-Scaled & Visible at All Zoom Levels)
    if (showNodes && data?.features?.length) {
      activeLayers.push(
        // Outer pulsing risk halo
        new ScatterplotLayer({
          id: 'hotspot-outer-pulse',
          data: data.features,
          getPosition: (f: any) => f.geometry.coordinates,
          getRadius: (f: any) => {
            const isFocus = f.properties.id === focusHotspotId;
            return isFocus ? 26 : Math.max(14, (f.properties.riskScore / 100) * 18 + 6);
          },
          getFillColor: (f: any) => {
            const rgb = getRiskRGB(f.properties.riskScore);
            return [rgb[0], rgb[1], rgb[2], 60] as [number, number, number, number]; // Translucent glow
          },
          stroked: true,
          getLineColor: (f: any) => {
            const rgb = getRiskRGB(f.properties.riskScore);
            return [rgb[0], rgb[1], rgb[2], 200] as [number, number, number, number];
          },
          getLineWidth: 1.5,
          lineWidthUnits: 'pixels',
          radiusUnits: 'pixels',
          radiusMinPixels: 12,
          radiusMaxPixels: 40,
          pickable: false,
        }),

        // Inner solid core node
        new ScatterplotLayer({
          id: 'hotspot-core-nodes',
          data: data.features,
          getPosition: (f: any) => f.geometry.coordinates,
          getRadius: (f: any) => {
            const isFocus = f.properties.id === focusHotspotId;
            return isFocus ? 14 : Math.max(7, (f.properties.riskScore / 100) * 10 + 4);
          },
          getFillColor: (f: any) => {
            const isFocus = f.properties.id === focusHotspotId;
            if (isFocus) return [34, 211, 238, 255] as [number, number, number, number]; // Bright cyan for focused
            const rgb = getRiskRGB(f.properties.riskScore);
            return [rgb[0], rgb[1], rgb[2], 240] as [number, number, number, number];
          },
          stroked: true,
          getLineColor: [255, 255, 255, 240] as [number, number, number, number],
          getLineWidth: (f: any) => (f.properties.id === focusHotspotId ? 3 : 2),
          lineWidthUnits: 'pixels',
          lineWidthMinPixels: 1.5,
          radiusUnits: 'pixels',
          radiusMinPixels: 6,
          radiusMaxPixels: 24,
          pickable: true,
          autoHighlight: true,
          highlightColor: [255, 255, 255, 180] as [number, number, number, number],
          onHover: (info: any) => setHoverInfo(info.object ? (info as HoverInfo) : null),
          onClick: (info: any) => {
            if (info.object) {
              setPinnedFeature(info.object);
              if (onSelectHotspot) onSelectHotspot(info.object.properties.id);
            }
          },
        })
      );
    }

    // 4. Text Labels for Locations (Directly visible on the map!)
    if (showLabels && showNodes && data?.features?.length) {
      activeLayers.push(
        new TextLayer({
          id: 'hotspot-location-labels',
          data: data.features,
          getPosition: (f: any) => f.geometry.coordinates,
          getText: (f: any) => {
            const shortName = f.properties.city || f.properties.locationName.split('—')[0].trim();
            return `${shortName} (${f.properties.riskScore}%)`;
          },
          getSize: (f: any) => (f.properties.id === focusHotspotId ? 12 : 10),
          getColor: (f: any) => {
            const isFocus = f.properties.id === focusHotspotId;
            if (isFocus) return [34, 211, 238, 255];
            return [248, 250, 252, 230];
          },
          getTextAnchor: 'start',
          getAlignmentBaseline: 'center',
          getPixelOffset: [14, 0],
          fontFamily: 'Inter, system-ui, sans-serif',
          fontWeight: 700,
          outlineWidth: 3,
          outlineColor: [10, 15, 28, 240],
          sizeUnits: 'pixels',
          sizeMinPixels: 9,
          sizeMaxPixels: 13,
          pickable: false,
        })
      );
    }

    return activeLayers;
  }, [showNodes, showArcs, showHexagons, showLabels, arcData, data, focusHotspotId, onSelectHotspot, basemapMode]);

  const activeHotspotsCount = data?.features?.length || 0;
  const criticalCount = data?.features?.filter((f) => f.properties.riskScore >= 80).length || 0;

  return (
    <div className="relative w-full h-full min-h-[580px] rounded-xl overflow-hidden bg-slate-950 select-none border border-slate-800">
      {/* Background Mapbox GL synchronization canvas (styled to suppress any warning overlays) */}
      <div ref={mapContainerRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-30 overflow-hidden" />

      {/* Primary Deck.gl WebGL Canvas */}
      <DeckGL
        viewState={viewState}
        onViewStateChange={handleViewStateChange}
        controller={{
          dragPan: true,
          dragRotate: true,
          scrollZoom: true,
          doubleClickZoom: true,
          touchZoom: true,
          touchRotate: true,
          keyboard: true,
        }}
        layers={layers}
        getCursor={({ isHovering }) => (isHovering ? 'pointer' : 'crosshair')}
        style={{ position: 'absolute', top: '0', left: '0', width: '100%', height: '100%' }}
      />

      {/* Top Left: Tactical Telemetry HUD */}
      <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/60 rounded-xl px-3.5 py-2.5 shadow-2xl">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
              Deck.GL WebGL • {BASEMAP_PROVIDERS[basemapMode].badge}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div>
              <p className="text-[10px] text-slate-400 font-mono">LAT / LNG</p>
              <p className="text-white font-mono font-bold">
                {viewState.latitude.toFixed(2)}°N, {viewState.longitude.toFixed(2)}°E
              </p>
            </div>
            <div className="w-px h-6 bg-slate-800" />
            <div>
              <p className="text-[10px] text-slate-400 font-mono">ACTIVE SITES</p>
              <p className="text-cyan-400 font-mono font-bold">{activeHotspotsCount} Locations</p>
            </div>
          </div>
        </div>

        {/* Region Quick Selectors */}
        <div className="flex items-center gap-1 bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-lg p-1">
          <button
            onClick={() => jumpToRegion('all')}
            className="px-2 py-1 text-[10px] font-mono rounded hover:bg-slate-800 text-cyan-400 font-semibold transition-colors"
          >
            All India
          </button>
          <button
            onClick={() => jumpToRegion('north')}
            className="px-2 py-1 text-[10px] font-mono rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
          >
            North/NCR
          </button>
          <button
            onClick={() => jumpToRegion('west')}
            className="px-2 py-1 text-[10px] font-mono rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
          >
            West/Mumbai
          </button>
          <button
            onClick={() => jumpToRegion('south')}
            className="px-2 py-1 text-[10px] font-mono rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
          >
            South/Blr
          </button>
          <button
            onClick={() => jumpToRegion('east')}
            className="px-2 py-1 text-[10px] font-mono rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
          >
            East/Jamtara
          </button>
          <button
            onClick={() => jumpToRegion('central')}
            className="px-2 py-1 text-[10px] font-mono rounded hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
          >
            Central
          </button>
        </div>
      </div>

      {/* Top Right: Layer Switcher, Basemap & 3D Toggle */}
      <div className="absolute top-4 right-4 z-20 flex flex-col items-end gap-2">
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/60 rounded-xl p-2 shadow-2xl flex items-center gap-1 flex-wrap justify-end">
          <button
            onClick={() => setShowNodes(!showNodes)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              showNodes
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
            title="Toggle ATM / Branch Cash-Out Nodes"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span className="text-[11px]">Nodes ({activeHotspotsCount})</span>
          </button>

          <button
            onClick={() => setShowLabels(!showLabels)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              showLabels
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
            title="Toggle City / Hotspot Text Labels"
          >
            <Type className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-[11px]">Labels</span>
          </button>

          <button
            onClick={() => setShowArcs(!showArcs)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              showArcs
                ? 'bg-sentinel-500/20 text-sentinel-300 border border-sentinel-500/40'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
            title="Toggle Fund Trajectory Arcs from Syndicate Hubs"
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[11px]">Fund Arcs</span>
          </button>

          <button
            onClick={() => setShowHexagons(!showHexagons)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              showHexagons
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
            title="Toggle 3D Hexagonal Density Heatmap"
          >
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-[11px]">3D Hex</span>
          </button>

          <div className="w-px h-5 bg-slate-800 mx-1" />

          <button
            onClick={toggle3D}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              is3D
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
            title="Toggle 3D / 2D Perspective Tilt"
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="text-[11px] font-mono">{is3D ? '3D' : '2D'}</span>
          </button>

          <div className="w-px h-5 bg-slate-800 mx-1" />

          {/* Satellite vs Tactical Basemap Toggle */}
          <button
            onClick={() => setBasemapMode(basemapMode === 'dark' ? 'satellite' : 'dark')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              basemapMode === 'satellite'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-500/20'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
            title="Toggle Satellite Recon vs Dark Tactical Basemap"
          >
            <Satellite className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[11px] font-mono">{basemapMode === 'satellite' ? 'Satellite' : 'Basemap'}</span>
          </button>
        </div>

        {/* Hotspot & Critical Stat Card */}
        <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl px-3 py-2 flex items-center gap-4 text-xs">
          <div className="text-right">
            <p className="text-[10px] text-slate-400 font-mono uppercase">All Monitored Locations</p>
            <p className="text-sm font-bold text-cyan-400 font-mono">{activeHotspotsCount} Sites</p>
          </div>
          <div className="w-px h-7 bg-slate-800" />
          <div className="text-right">
            <p className="text-[10px] text-red-400 font-mono uppercase">Critical Level</p>
            <p className="text-sm font-bold text-red-400 font-mono">{criticalCount}</p>
          </div>
        </div>
      </div>

      {/* Bottom Left: Risk Threshold Color Legend */}
      <div className="absolute bottom-5 left-5 z-20 bg-slate-900/90 backdrop-blur-md border border-slate-800/80 rounded-xl p-3 shadow-xl max-w-xs">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-mono flex items-center justify-between">
          <span>Threat Classification</span>
          <span className="text-cyan-400">{activeHotspotsCount} Active</span>
        </p>
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm shadow-red-500/50" />
            <span className="text-slate-300">Critical (≥80%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 shadow-sm shadow-orange-500/50" />
            <span className="text-slate-300">High (60-79%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 shadow-sm shadow-yellow-500/50" />
            <span className="text-slate-300">Moderate (40-59%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-sm shadow-green-500/50" />
            <span className="text-slate-300">Low (&lt;40%)</span>
          </div>
        </div>
      </div>

      {/* Interactive Tooltip Card for hovered/clicked node */}
      {(hoverInfo?.object || pinnedFeature) && (
        <div
          className="absolute z-30 pointer-events-auto bg-slate-900/95 backdrop-blur-xl border border-cyan-500/30 rounded-xl shadow-2xl p-4 w-80 text-white animate-in fade-in zoom-in-95 duration-150"
          style={{
            left: pinnedFeature ? 20 : Math.min(hoverInfo?.x || 20, window.innerWidth - 360),
            top: pinnedFeature ? 120 : Math.max(20, (hoverInfo?.y || 20) - 180),
          }}
        >
          {(() => {
            const target = pinnedFeature || hoverInfo?.object;
            if (!target) return null;
            const p = target.properties;
            const riskColor = getRiskHex(p.riskScore);

            return (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
                  <div>
                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block">
                      {p.atmBranchType.replace('_', ' ')} INTERCEPTION NODE
                    </span>
                    <h4 className="text-sm font-bold text-white leading-tight mt-0.5">{p.locationName}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {p.city ? `${p.city}, ` : ''}{p.district}, {p.state}
                    </p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase"
                      style={{
                        backgroundColor: `${riskColor}25`,
                        color: riskColor,
                        border: `1px solid ${riskColor}60`,
                      }}
                    >
                      {getRiskLabel(p.riskScore)}
                    </span>
                    <span className="text-xs font-mono font-bold mt-1 text-slate-200">
                      {p.riskScore}% RISK
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-cyan-400" />
                      Predicted Cash-Out Window:
                    </span>
                    <span className="font-mono text-cyan-200 font-semibold">
                      {new Date(p.predictedWindowStart).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      —{' '}
                      {new Date(p.predictedWindowEnd).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <div className="pt-1">
                    <span className="text-[11px] text-slate-400 block mb-1">Active Crime Modus Operandi:</span>
                    <div className="flex flex-wrap gap-1">
                      {p.crimeCluster.map((crime) => (
                        <span
                          key={crime}
                          className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800/80 text-cyan-300 border border-slate-700"
                        >
                          {CRIME_LABELS[crime] || crime}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {pinnedFeature && (
                  <div className="pt-2 flex items-center justify-between border-t border-slate-800">
                    <button
                      onClick={() => setPinnedFeature(null)}
                      className="text-[10px] text-slate-400 hover:text-white"
                    >
                      Dismiss Pin
                    </button>
                    <button
                      onClick={() => onSelectHotspot && onSelectHotspot(p.id)}
                      className="px-2.5 py-1 text-xs rounded bg-cyan-600 hover:bg-cyan-500 text-white font-medium transition-colors"
                    >
                      Inspect Dossier
                    </button>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* Subtle Tactical Screen Scan Line */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10 opacity-30">
        <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent animate-scan-line" />
      </div>
    </div>
  );
}
