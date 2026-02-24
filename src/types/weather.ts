export interface WeatherData {
  city: string;
  country: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  description: string;
  icon: string;
  timestamp: number;
}

export interface ForecastDay {
  date: string;
  dayName: string;
  tempMax: number;
  tempMin: number;
  icon: string;
  description: string;
}

export interface CityWeather {
  city: string;
  current: WeatherData | null;
  forecast: ForecastDay[];
  loading: boolean;
  error: string | null;
}
