"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";

export default function OSMMap({
  center,
  zoom = 13,
  markers = [],
  polylines = [],
  onClick,
  className = "w-full h-64 rounded-2xl",
}) {
  const mapRef = useRef(null);
  const leafletRef = useRef({ map: null, L: null });
  const markersInstances = useRef([]); // eslint-disable-line @typescript-eslint/no-explicit-any
  const polylinesInstances = useRef([]); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [isReady, setIsReady] = useState(false);

  // Lazy-load Leaflet only on the client
  const initMap = useCallback(async () => {
    if (!mapRef.current || leafletRef.current.map) return;
    const L = await import("leaflet");
    const { default: leaflet } = L;

    const map = leaflet
      .map(mapRef.current, { zoomControl: false })
      .setView(center, zoom);

    leaflet
      .tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
          maxZoom: 20,
        },
      )
      .addTo(map);

    leafletRef.current = { map, L: leaflet };
    setIsReady(true);

    if (onClick) {
      map.on("click", (e) => {
        // eslint-disable-line @typescript-eslint/no-explicit-any
        onClick(e.latlng.lat, e.latlng.lng);
      });
    }

    return () => {
      map.remove();
      leafletRef.current = { map: null, L: null };
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    initMap();
  }, [initMap]);

  // Sync markers
  useEffect(() => {
    const { map, L } = leafletRef.current;
    if (!isReady || !map || !L) return;

    markersInstances.current.forEach((m) => m.remove());
    markersInstances.current = [];

    markers.forEach((mInfo) => {
      const marker = L.marker([mInfo.lat, mInfo.lng], {
        draggable: !!mInfo.draggable,
      }).addTo(map);

      if (mInfo.popupText) {
        const popupContent = `<div style="font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 700; font-size: 12px; padding: 4px; color: #0c2e1a; line-height: 1.4;">${mInfo.popupText}</div>`;
        marker.bindPopup(popupContent);
        if (markers.length === 1) marker.openPopup();
      }

      if (mInfo.draggable && mInfo.onDragEnd) {
        marker.on("dragend", (e) => {
          // eslint-disable-line @typescript-eslint/no-explicit-any
          const pos = e.target.getLatLng();
          mInfo.onDragEnd?.(pos.lat, pos.lng);
        });
      }

      if (mInfo.onClick) {
        marker.on("click", () => mInfo.onClick?.());
      }

      markersInstances.current.push(marker);
    });
  }, [isReady, markers]);

  // Sync polylines
  useEffect(() => {
    const { map, L } = leafletRef.current;
    if (!isReady || !map || !L) return;

    polylinesInstances.current.forEach((p) => p.remove());
    polylinesInstances.current = [];

    polylines.forEach((polyInfo) => {
      const poly = L.polyline(polyInfo.positions, {
        color: polyInfo.color || "#10b981",
        weight: polyInfo.weight || 3,
        opacity: polyInfo.opacity || 0.8,
      }).addTo(map);
      polylinesInstances.current.push(poly);
    });
  }, [isReady, polylines]);

  // Pan on center change
  useEffect(() => {
    const { map } = leafletRef.current;
    if (!isReady || !map) return;
    map.panTo(center);
  }, [isReady, center]);

  return (
    <div className={className}>
      {!isReady && (
        <div className="w-full h-full bg-foreground/[0.01] border border-card-border/60 rounded-3xl flex flex-col items-center justify-center text-xs font-semibold text-foreground/45 gap-3.5">
          <span className="w-4 h-4 rounded-full border-2 border-emerald-base border-t-transparent animate-spin" />
          <span>Syncing Palm Beach GIS maps...</span>
        </div>
      )}
      <div ref={mapRef} className="w-full h-full min-h-[inherit] z-10" />
    </div>
  );
}
