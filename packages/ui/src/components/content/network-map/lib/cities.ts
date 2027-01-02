/** A city's weight on the map: hubs pulse, carry traffic and are named first. */
export type NetworkMapCityTier = 'hub' | 'city'

export interface NetworkMapCity {
  /** Name drawn next to the city when labels are on; a city with a built-in name replaces it. */
  name: string
  /** Longitude in degrees, east positive. */
  longitude: number
  /** Latitude in degrees, north positive. */
  latitude: number
  /** `hub` cities pulse, carry traffic and are named first; `city` cities are smaller points. Defaults to `hub`. */
  tier?: NetworkMapCityTier
}

/** A view of the world: the point at its center and how far it is magnified. */
export interface NetworkMapView {
  /** Longitude, in degrees, at the center of the view. */
  longitude: number
  /** Latitude, in degrees, at the center of the view. */
  latitude: number
  /** Magnification; 1 shows the whole globe, or the whole world on the flat map. */
  zoom: number
}

const hub = (name: string, longitude: number, latitude: number): NetworkMapCity => ({
  name,
  longitude,
  latitude,
  tier: 'hub'
})

const city = (name: string, longitude: number, latitude: number): NetworkMapCity => ({
  name,
  longitude,
  latitude,
  tier: 'city'
})

export const NETWORK_MAP_CITIES: readonly NetworkMapCity[] = [
  hub('São Paulo', -46.63, -23.55),
  hub('Rio de Janeiro', -43.2, -22.9),
  hub('Brasília', -47.88, -15.79),
  hub('Salvador', -38.5, -12.97),
  hub('Recife', -34.88, -8.05),
  hub('Fortaleza', -38.54, -3.72),
  hub('Curitiba', -49.27, -25.43),
  hub('Porto Alegre', -51.23, -30.03),
  hub('Belo Horizonte', -43.94, -19.92),
  hub('Manaus', -60.02, -3.12),
  hub('Buenos Aires', -58.38, -34.6),
  hub('Santiago', -70.66, -33.45),
  hub('Lima', -77.04, -12.05),
  hub('Bogotá', -74.07, 4.71),
  hub('Montevideo', -56.16, -34.9),
  hub('Mexico City', -99.13, 19.43),
  hub('Miami', -80.19, 25.76),
  hub('Atlanta', -84.39, 33.75),
  hub('Chicago', -87.63, 41.88),
  hub('New York', -74.0, 40.71),
  hub('Ashburn', -77.49, 39.04),
  hub('Dallas', -96.8, 32.78),
  hub('Los Angeles', -118.24, 34.05),
  hub('San Francisco', -122.42, 37.77),
  hub('Seattle', -122.33, 47.61),
  hub('Toronto', -79.38, 43.65),
  hub('London', -0.13, 51.51),
  hub('Paris', 2.35, 48.86),
  hub('Frankfurt', 8.68, 50.11),
  hub('Amsterdam', 4.9, 52.37),
  hub('Madrid', -3.7, 40.42),
  hub('Lisbon', -9.14, 38.72),
  hub('Milan', 9.19, 45.46),
  hub('Stockholm', 18.07, 59.33),
  hub('Warsaw', 21.01, 52.23),
  hub('Tokyo', 139.69, 35.69),
  hub('Singapore', 103.82, 1.35),
  hub('Sydney', 151.21, -33.87),
  hub('Mumbai', 72.88, 19.08),
  hub('Dubai', 55.27, 25.2),
  hub('Johannesburg', 28.05, -26.2),
  hub('Hong Kong', 114.17, 22.32),
  hub('Seoul', 126.98, 37.57),
  city('Caracas', -66.9, 10.48),
  city('Quito', -78.47, -0.18),
  city('Medellín', -75.56, 6.24),
  city('Asunción', -57.58, -25.26),
  city('La Paz', -68.15, -16.5),
  city('Córdoba', -64.18, -31.42),
  city('Belém', -48.5, -1.46),
  city('Florianópolis', -48.55, -27.6),
  city('Goiânia', -49.25, -16.69),
  city('Panama City', -79.52, 8.98),
  city('San José', -84.09, 9.93),
  city('Guatemala City', -90.51, 14.63),
  city('Santo Domingo', -69.93, 18.49),
  city('San Juan', -66.11, 18.47),
  city('Guadalajara', -103.35, 20.67),
  city('Monterrey', -100.32, 25.69),
  city('Houston', -95.37, 29.76),
  city('Denver', -104.99, 39.74),
  city('Phoenix', -112.07, 33.45),
  city('Boston', -71.06, 42.36),
  city('Montreal', -73.57, 45.5),
  city('Vancouver', -123.12, 49.28),
  city('Dublin', -6.26, 53.35),
  city('Brussels', 4.35, 50.85),
  city('Zurich', 8.54, 47.38),
  city('Munich', 11.58, 48.14),
  city('Berlin', 13.4, 52.52),
  city('Vienna', 16.37, 48.21),
  city('Prague', 14.42, 50.08),
  city('Rome', 12.5, 41.9),
  city('Barcelona', 2.17, 41.39),
  city('Copenhagen', 12.57, 55.68),
  city('Oslo', 10.75, 59.91),
  city('Helsinki', 24.94, 60.17),
  city('Athens', 23.73, 37.98),
  city('Istanbul', 28.98, 41.01),
  city('Bucharest', 26.1, 44.43),
  city('Lagos', 3.38, 6.52),
  city('Nairobi', 36.82, -1.29),
  city('Cairo', 31.24, 30.04),
  city('Cape Town', 18.42, -33.92),
  city('Casablanca', -7.59, 33.57),
  city('Riyadh', 46.68, 24.71),
  city('Tel Aviv', 34.78, 32.09),
  city('Delhi', 77.21, 28.61),
  city('Bangalore', 77.59, 12.97),
  city('Chennai', 80.27, 13.08),
  city('Bangkok', 100.5, 13.76),
  city('Kuala Lumpur', 101.69, 3.14),
  city('Jakarta', 106.85, -6.21),
  city('Manila', 120.98, 14.6),
  city('Taipei', 121.56, 25.03),
  city('Osaka', 135.5, 34.69),
  city('Shanghai', 121.47, 31.23),
  city('Melbourne', 144.96, -37.81),
  city('Auckland', 174.76, -36.85)
]

export const NETWORK_MAP_VIEWS = {
  world: { longitude: -40, latitude: 12, zoom: 1 },
  atlantic: { longitude: -30, latitude: 22, zoom: 1.1 },
  americas: { longitude: -78, latitude: 8, zoom: 1.15 },
  'north-america': { longitude: -98, latitude: 38, zoom: 2 },
  'latin-america': { longitude: -66, latitude: -14, zoom: 1.7 },
  'south-america': { longitude: -60, latitude: -22, zoom: 2.2 },
  brazil: { longitude: -50, latitude: -15, zoom: 2.8 },
  europe: { longitude: 10, latitude: 49, zoom: 3.2 },
  africa: { longitude: 20, latitude: 2, zoom: 1.6 },
  'middle-east': { longitude: 46, latitude: 27, zoom: 3 },
  asia: { longitude: 108, latitude: 24, zoom: 1.6 },
  oceania: { longitude: 145, latitude: -30, zoom: 2.4 }
} as const satisfies Record<string, NetworkMapView>

export const NETWORK_MAP_FLAT_WORLD: NetworkMapView = { longitude: 12, latitude: 10, zoom: 1 }
