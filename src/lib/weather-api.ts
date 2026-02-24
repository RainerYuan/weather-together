import { WeatherData, ForecastDay } from '@/types/weather';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

interface GeocodingResult {
  results?: Array<{
    name: string;
    country: string;
    latitude: number;
    longitude: number;
  }>;
}

interface WeatherResponse {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    wind_speed_10m: number;
    weather_code: number;
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
  };
}

const weatherCodeMap: Record<number, { description: string; icon: string }> = {
  0: { description: 'Clear sky', icon: '01d' },
  1: { description: 'Mainly clear', icon: '01d' },
  2: { description: 'Partly cloudy', icon: '02d' },
  3: { description: 'Overcast', icon: '03d' },
  45: { description: 'Foggy', icon: '50d' },
  48: { description: 'Foggy', icon: '50d' },
  51: { description: 'Light drizzle', icon: '09d' },
  53: { description: 'Moderate drizzle', icon: '09d' },
  55: { description: 'Dense drizzle', icon: '09d' },
  61: { description: 'Slight rain', icon: '10d' },
  63: { description: 'Moderate rain', icon: '10d' },
  65: { description: 'Heavy rain', icon: '10d' },
  71: { description: 'Slight snow', icon: '13d' },
  73: { description: 'Moderate snow', icon: '13d' },
  75: { description: 'Heavy snow', icon: '13d' },
  80: { description: 'Slight showers', icon: '09d' },
  81: { description: 'Moderate showers', icon: '09d' },
  82: { description: 'Violent showers', icon: '09d' },
  95: { description: 'Thunderstorm', icon: '11d' },
  96: { description: 'Thunderstorm with hail', icon: '11d' },
  99: { description: 'Thunderstorm with hail', icon: '11d' },
};

async function geocodeCity(city: string) {
  const res = await fetch(`${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
  if (!res.ok) throw new Error('City not found');
  
  const data: GeocodingResult = await res.json();
  if (!data.results || data.results.length === 0) {
    throw new Error('City not found');
  }
  return data.results[0];
}

export async function fetchCurrentWeather(city: string): Promise<WeatherData> {
  const location = await geocodeCity(city);
  
  const res = await fetch(
    `${WEATHER_URL}?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&timezone=auto`
  );
  
  if (!res.ok) throw new Error('Weather not available');
  
  const data: WeatherResponse = await res.json();
  const weather = weatherCodeMap[data.current.weather_code] || { description: 'Unknown', icon: '01d' };
  
  return {
    city: location.name,
    country: location.country,
    temp: Math.round(data.current.temperature_2m),
    feelsLike: Math.round(data.current.apparent_temperature),
    humidity: data.current.relative_humidity_2m,
    windSpeed: Math.round(data.current.wind_speed_10m * 10) / 10,
    description: weather.description,
    icon: weather.icon,
    timestamp: Date.now(),
  };
}

export async function fetchForecast(city: string): Promise<ForecastDay[]> {
  const location = await geocodeCity(city);
  
  const res = await fetch(
    `${WEATHER_URL}?latitude=${location.latitude}&longitude=${location.longitude}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=6`
  );
  
  if (!res.ok) throw new Error('Forecast not available');
  
  const data: WeatherResponse = await res.json();
  
  const forecast: ForecastDay[] = data.daily.time.slice(1).map((date, i) => {
    const weather = weatherCodeMap[data.daily.weather_code[i + 1]] || { description: 'Unknown', icon: '01d' };
    const dateObj = new Date(date);
    
    return {
      date,
      dayName: dateObj.toLocaleDateString('en-US', { weekday: 'short' }),
      tempMax: Math.round(data.daily.temperature_2m_max[i + 1]),
      tempMin: Math.round(data.daily.temperature_2m_min[i + 1]),
      icon: weather.icon,
      description: weather.description,
    };
  });
  
  return forecast.slice(0, 5);
}
