import { IChargingStation } from '../types/index.js';

interface OSMNode {
  id: number;
  lat: number;
  lon: number;
  tags?: Record<string, string>;
}

// Bounding boxes for major Indian cities: [minLat, minLon, maxLat, maxLon]
const CITY_BBOXES: Record<string, [number, number, number, number]> = {
  Bengaluru: [12.834, 77.46, 13.14, 77.78],
  Chennai: [12.92, 80.12, 13.20, 80.32],
  Hyderabad: [17.28, 78.30, 17.55, 78.60],
  Mumbai: [18.90, 72.78, 19.28, 73.02],
  Pune: [18.42, 73.75, 18.65, 73.98],
};

export class ExternalDataService {
  /**
   * Fetches real charging stations from OpenStreetMap Overpass API
   * Free, open-access, zero private API key required.
   */
  public static async fetchOSMStations(cityName: string): Promise<Partial<IChargingStation>[]> {
    const bbox = CITY_BBOXES[cityName];
    if (!bbox) {
      throw new Error(`City "${cityName}" does not have a configured bounding box.`);
    }

    const [minLat, minLon, maxLat, maxLon] = bbox;
    const overpassQuery = `
      [out:json][timeout:15];
      (
        node["amenity"="charging_station"](${minLat},${minLon},${maxLat},${maxLon});
        node["amenity"="ev_charging"](${minLat},${minLon},${maxLat},${maxLon});
      );
      out body 15;
    `;

    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`;

    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'EVChargeAccess-India/1.0 (accessibility-platform)',
        },
        signal: AbortSignal.timeout(10000), // 10s timeout
      });

      if (!response.ok) {
        throw new Error(`Overpass API responded with status ${response.status}`);
      }

      const json = await response.json();
      const nodes: OSMNode[] = json.elements || [];

      return nodes.map((node) => {
        const tags = node.tags || {};
        const name = tags.name || tags.operator || tags.brand || `EV Charging Station #${node.id}`;
        const operator = tags.operator || tags.brand || 'Independent Network';
        const wheelchair = tags.wheelchair;

        // Detect connector types from OSM tags
        const connectors: string[] = [];
        if (tags['socket:type2_combo'] === 'yes' || tags['socket:type2_combo:output']) {
          connectors.push('CCS2');
        }
        if (tags['socket:type2'] === 'yes' || tags['socket:type2:output']) {
          connectors.push('Type 2');
        }
        if (tags['socket:chademo'] === 'yes') {
          connectors.push('CHAdeMO');
        }
        if (tags['socket:gbt'] === 'yes') {
          connectors.push('GB/T');
        }
        if (connectors.length === 0) {
          connectors.push('CCS2', 'Type 2');
        }

        const capacity = tags.capacity ? parseInt(tags.capacity, 10) : 2;
        const powerKw = tags.max_power ? parseInt(tags.max_power, 10) : 50;

        return {
          name,
          operator,
          address: tags['addr:street']
            ? `${tags['addr:street']}, ${tags['addr:suburb'] || cityName}`
            : `${cityName} Municipal Area`,
          city: cityName,
          state: 'India',
          pinCode: tags['addr:postcode'] || '560001',
          latitude: node.lat,
          longitude: node.lon,
          connectorTypes: connectors,
          chargingPower: powerKw,
          chargingType: powerKw >= 50 ? 'DC' : 'AC',
          totalConnectors: capacity,
          availableConnectors: null, // Telemetry not available on OSM
          availabilityStatus: 'Status unknown', // Honest status
          pricing: {
            pricePerKWh: 18.0,
            currency: 'INR',
            parkingFee: tags.fee === 'no' ? 'Free' : 'Standard parking rates apply',
            tariffDetails: tags.fee || 'OpenStreetMap public node listing',
          },
          openingHours: tags.opening_hours || '24/7',
          accessibilityAttributes: {
            wheelchairAccessibleParking: wheelchair === 'yes' ? true : wheelchair === 'no' ? false : null,
            accessibleEntryAndPathways: wheelchair === 'yes' ? true : null,
            accessibleRestrooms: null,
            clearSignage: true,
            adequateLightingAndSafety: null,
            stationScreenHeightAccessible: null,
            cableManagementAssistance: null,
            notes: wheelchair === 'yes' ? 'OSM Tagged: Wheelchair accessible.' : 'Accessibility audit pending.',
          },
          nearbyAmenities: ['Urban area'],
          contact: { phone: tags.phone || '', email: '', helpline: tags.phone || '' },
          isVerified: false,
          isSampleData: false,
          dataSource: 'OpenStreetMap (OSM) Live Overpass Feed',
          lastVerified: new Date().toISOString(),
        };
      });
    } catch (error: any) {
      console.warn(`External OSM fetch failed for ${cityName}:`, error.message);
      return [];
    }
  }

  /**
   * Fetches live driving route distance & geometry from OSRM
   */
  public static async fetchOSRMRoute(
    startCoords: [number, number],
    endCoords: [number, number]
  ): Promise<{ distanceKm: number; waypoints: [number, number][] } | null> {
    const [startLat, startLng] = startCoords;
    const [endLat, endLng] = endCoords;

    // OSRM expects coordinates in lng,lat format
    const url = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;

    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'EVChargeAccess-India/1.0' },
        signal: AbortSignal.timeout(4000), // 4s timeout for fast fallback
      });

      if (!response.ok) return null;

      const data = await response.json();
      if (!data.routes || data.routes.length === 0) return null;

      const route = data.routes[0];
      const distanceKm = Math.round(route.distance / 1000);
      // GeoJSON coordinates are [lng, lat], convert to Leaflet [lat, lng]
      const waypoints: [number, number][] = route.geometry.coordinates.map(
        (c: [number, number]) => [c[1], c[0]]
      );

      return { distanceKm, waypoints };
    } catch (err: any) {
      // Gracefully fall back to pre-mapped corridor calculation
      return null;
    }
  }
}
