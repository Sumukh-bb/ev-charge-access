import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { IChargingStation } from '../types/index.js';

interface LeafletMapProps {
  stations: IChargingStation[];
  selectedStation?: IChargingStation | null;
  onSelectStation?: (station: IChargingStation) => void;
  userLocation?: [number, number] | null;
  routePolyline?: [number, number][];
  center?: [number, number];
  zoom?: number;
  className?: string;
}

export const LeafletMap: React.FC<LeafletMapProps> = ({
  stations,
  selectedStation,
  onSelectStation,
  userLocation,
  routePolyline,
  center = [12.9716, 77.5946], // Default Bengaluru
  zoom = 11,
  className = 'h-full w-full',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const userMarkerRef = useRef<L.Marker | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center,
        zoom,
        zoomControl: false,
      });

      // Add clean zoom control at bottom-right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // OpenStreetMap Tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | EV Charge Access',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Center / Zoom updates
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    if (selectedStation) {
      mapInstanceRef.current.setView(
        [selectedStation.latitude, selectedStation.longitude],
        14,
        { animate: true }
      );
    }
  }, [selectedStation]);

  // Update Stations Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear existing station markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current.clear();

    stations.forEach((station) => {
      // Determine marker color and icon
      let bgColor = '#64748B'; // slate unknown
      let pulseRing = '';
      if (station.availabilityStatus === 'Available') {
        bgColor = '#22C55E'; // electric green
        pulseRing = 'ring-4 ring-emerald-400/30';
      } else if (station.availabilityStatus === 'Occupied') {
        bgColor = '#F59E0B'; // amber
      } else if (station.availabilityStatus === 'Maintenance') {
        bgColor = '#EF4444'; // rose
      }

      const isCurrentSelected = selectedStation?._id === station._id;
      const size = isCurrentSelected ? 40 : 32;

      const markerHtml = `
        <div style="background-color: ${bgColor}; width: ${size}px; height: ${size}px;" 
             class="custom-marker-pin ${pulseRing} ${isCurrentSelected ? 'scale-125 z-50 ring-4 ring-white' : ''} flex items-center justify-center text-white font-bold text-[10px] border-2 border-white shadow-lg">
          <svg xmlns="http://www.w3.org/2000/svg" width="${isCurrentSelected ? '18' : '15'}" height="${isCurrentSelected ? '18' : '15'}" viewBox="0 0 24 24" fill="currentColor" stroke="none">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
          </svg>
        </div>
      `;

      const customIcon = L.divIcon({
        html: markerHtml,
        className: 'custom-leaflet-icon',
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -size / 2],
      });

      const marker = L.marker([station.latitude, station.longitude], { icon: customIcon });

      // Popup Content
      const popupHtml = `
        <div style="min-width: 230px; font-family: system-ui, sans-serif; color: #0f172a;">
          <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; color: #0B3D2E; margin-bottom: 2px;">
            ${station.operator} • ${station.chargingPower} kW ${station.chargingType}
          </div>
          <h4 style="font-size: 14px; font-weight: 700; margin: 0 0 4px 0; line-height: 1.3;">
            ${station.name}
          </h4>
          <p style="font-size: 11px; color: #64748b; margin: 0 0 8px 0; line-height: 1.3;">
            ${station.address}
          </p>
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; font-size: 11px;">
            <span style="font-weight: 700; color: #0B3D2E;">₹${station.pricing.pricePerKWh}/kWh</span>
            <span style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px; font-weight: 600;">
              ${station.availabilityStatus}
            </span>
          </div>
          <div style="display: flex; gap: 6px; margin-top: 6px;">
            <a href="/stations/${station._id}" style="flex: 1; text-align: center; background: #0B3D2E; color: white; padding: 5px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; text-decoration: none;">
              Details
            </a>
            <a href="https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}" target="_blank" style="background: #f1f5f9; color: #1e293b; padding: 5px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; text-decoration: none;">
              Navigate
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, { closeButton: false, offset: [0, -6] });

      marker.on('click', () => {
        if (onSelectStation) {
          onSelectStation(station);
        }
      });

      marker.addTo(map);
      markersRef.current.set(station._id, marker);
    });

    // If stations exist and no custom center provided, optionally fit bounds
    if (stations.length > 0 && !selectedStation && !routePolyline) {
      const bounds = L.latLngBounds(stations.map((s) => [s.latitude, s.longitude]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
    }
  }, [stations, selectedStation, onSelectStation]);

  // Update User Location Marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (userLocation) {
      const userIconHtml = `
        <div class="relative flex items-center justify-center">
          <div class="w-6 h-6 rounded-full bg-cyan-500 border-2 border-white shadow-md flex items-center justify-center z-10">
            <div class="w-2 h-2 rounded-full bg-white"></div>
          </div>
          <div class="absolute w-10 h-10 rounded-full bg-cyan-400/40 animate-ping"></div>
        </div>
      `;

      const userIcon = L.divIcon({
        html: userIconHtml,
        className: 'user-location-marker',
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const uMarker = L.marker(userLocation, { icon: userIcon });
      uMarker.bindPopup('<b>Your Current Location</b>');
      uMarker.addTo(map);
      userMarkerRef.current = uMarker;

      map.setView(userLocation, 12, { animate: true });
    }
  }, [userLocation]);

  // Update Route Polyline
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    if (routePolyline && routePolyline.length > 1) {
      const polyline = L.polyline(routePolyline, {
        color: '#0B3D2E',
        weight: 5,
        opacity: 0.85,
        dashArray: '10, 6',
      }).addTo(map);

      polylineRef.current = polyline;
      map.fitBounds(polyline.getBounds(), { padding: [60, 60] });
    }
  }, [routePolyline]);

  return (
    <div className={`relative ${className}`}>
      <div ref={mapContainerRef} className="w-full h-full rounded-2xl shadow-inner z-0" />
    </div>
  );
};
