import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Leaflet with Vite
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: () => string })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapProps {
  className?: string;
  center?: [number, number];
  zoom?: number;
  gpxData?: string;
  userLocation?: [number, number];
  routeCoordinates?: [number, number][];
  onLocationUpdate?: (lat: number, lng: number) => void;
  showControls?: boolean;
}

const Map: React.FC<MapProps> = ({
  className = '',
  center = [40.7128, -74.0060], // Default to NYC if nothing passed
  zoom = 13,
  gpxData,
  userLocation,
  routeCoordinates,
  onLocationUpdate,
  showControls = true
}) => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const [isTracking, setIsTracking] = useState(false);

  useEffect(() => {
    if (mapRef.current && !mapInstanceRef.current) {
      // Initialize map
      const map = L.map(mapRef.current, {
        center,
        zoom,
        zoomControl: showControls,
      });

      // Add tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);

      mapInstanceRef.current = map;

      // Add custom controls if enabled
      if (showControls) {
        const locationControl = L.Control.extend({
          onAdd: function() {
            const btn = L.DomUtil.create('button', 'bg-primary text-primary-foreground p-2 rounded-lg shadow-nav hover:bg-primary-glow transition-nav');
            btn.innerHTML = '📍';
            btn.title = 'Find My Location';
            btn.style.fontSize = '16px';
            btn.style.border = 'none';
            btn.style.cursor = 'pointer';
            
            L.DomEvent.on(btn, 'click', () => {
              if ('geolocation' in navigator) {
                setIsTracking(true);
                navigator.geolocation.getCurrentPosition(
                  (position) => {
                    const { latitude, longitude } = position.coords;
                    map.setView([latitude, longitude], 16);
                    onLocationUpdate?.(latitude, longitude);
                    setIsTracking(false);
                  },
                  (error) => {
                    console.error('Error getting location:', error);
                    setIsTracking(false);
                  }
                );
              }
            });
            
            return btn;
          }
        });

        new locationControl({ position: 'topright' }).addTo(map);
      }
    }
  }, [center, zoom, showControls, onLocationUpdate]);

  // Update user location marker
  useEffect(() => {
    if (!mapInstanceRef.current || !userLocation) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng(userLocation);
    } else {
      const userIcon = L.divIcon({
        className: 'bg-primary border-2 border-white rounded-full',
        html: '<div class="w-4 h-4 bg-primary rounded-full animate-pulse"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      userMarkerRef.current = L.marker(userLocation, { icon: userIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup('Your location');
    }
  }, [userLocation]);

  // Update route display
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Remove existing route
    if (routeLayerRef.current) {
      mapInstanceRef.current.removeLayer(routeLayerRef.current);
    }

    if (routeCoordinates && routeCoordinates.length > 0) {
      routeLayerRef.current = L.polyline(routeCoordinates, {
        color: 'hsl(var(--route))',
        weight: 5,
        opacity: 0.8,
        smoothFactor: 1
      }).addTo(mapInstanceRef.current);

      // Fit map to show the route
      mapInstanceRef.current.fitBounds(routeLayerRef.current.getBounds(), {
        padding: [20, 20]
      });
    }
  }, [routeCoordinates]);

  // Parse and display GPX data
  useEffect(() => {
    if (!mapInstanceRef.current || !gpxData) return;

    try {
      const parser = new DOMParser();
      const gpxDoc = parser.parseFromString(gpxData, 'application/xml');
      const trackPoints = gpxDoc.querySelectorAll('trkpt');
      
      if (trackPoints.length > 0) {
        const coordinates: [number, number][] = [];
        trackPoints.forEach(point => {
          const lat = parseFloat(point.getAttribute('lat') || '0');
          const lon = parseFloat(point.getAttribute('lon') || '0');
          coordinates.push([lat, lon]);
        });

        if (coordinates.length > 0) {
          const gpxLayer = L.polyline(coordinates, {
            color: 'hsl(var(--route-active))',
            weight: 4,
            opacity: 0.9,
            dashArray: '10, 5'
          }).addTo(mapInstanceRef.current);

          // Add start and end markers
          const startIcon = L.divIcon({
            className: 'bg-success text-success-foreground rounded-full flex items-center justify-center text-xs font-bold',
            html: 'S',
            iconSize: [24, 24],
          });

          const endIcon = L.divIcon({
            className: 'bg-error text-error-foreground rounded-full flex items-center justify-center text-xs font-bold',
            html: 'E',
            iconSize: [24, 24],
          });

          L.marker(coordinates[0], { icon: startIcon })
            .addTo(mapInstanceRef.current)
            .bindPopup('Start Point');

          L.marker(coordinates[coordinates.length - 1], { icon: endIcon })
            .addTo(mapInstanceRef.current)
            .bindPopup('End Point');

          mapInstanceRef.current.fitBounds(gpxLayer.getBounds(), {
            padding: [20, 20]
          });
        }
      }
    } catch (error) {
      console.error('Error parsing GPX data:', error);
    }
  }, [gpxData]);

  useEffect(() => {
    if (mapInstanceRef.current && center) {
      mapInstanceRef.current.setView(center, zoom);
    }
  }, [center, zoom]);

  return (
    <div className={`relative ${className}`}>
      <div 
        ref={mapRef} 
        className="w-full h-full rounded-xl shadow-map overflow-hidden"
        style={{ minHeight: '400px' }}
      />
      {isTracking && (
        <div className="absolute inset-0 bg-background/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
          <div className="bg-card p-4 rounded-lg shadow-float">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-primary rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">Finding your location...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Map;