import Mapbox from '@rnmapbox/maps';

// Initialize Mapbox with access token
export const initializeMapbox = () => {
  const mapboxAccessToken = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;
  
  if (!mapboxAccessToken) {
    throw new Error('Mapbox access token is required. Please set EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN in your environment variables.');
  }
  
  Mapbox.setAccessToken(mapboxAccessToken);
};

// Default map style
export const DEFAULT_MAP_STYLE = 'mapbox://styles/mapbox/streets-v12';

// Helper function to create map markers
export const createMarker = (id: string, coordinate: [number, number], title: string) => ({
  id,
  coordinate,
  title,
});

// Map configuration
export const MAP_CONFIG = {
  defaultZoom: 10,
  defaultCenter: [13.4050, 52.5200] as [number, number], // Berlin coordinates
  minZoom: 5,
  maxZoom: 18,
};
