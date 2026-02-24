'use client';

import { CityWeather } from '@/types/weather';
import ForecastRow from './ForecastRow';

interface WeatherCardProps {
  weather: CityWeather;
  onRemove: (city: string) => void;
}

export default function WeatherCard({ weather, onRemove }: WeatherCardProps) {
  const { city, current, forecast, loading, error } = weather;

  return (
    <div className="weather-card">
      <div className="card-header">
        <h2 className="city-name">
          {current?.city || city}
          {current?.country && <span className="country-code">{current.country}</span>}
        </h2>
        <button onClick={() => onRemove(city)} className="remove-button" title="Remove city">
          ×
        </button>
      </div>

      {loading && (
        <div className="card-loading">
          <div className="spinner"></div>
          <p>Loading weather...</p>
        </div>
      )}

      {error && !loading && (
        <div className="card-error">
          <p>{error}</p>
        </div>
      )}

      {current && !loading && !error && (
        <>
          <div className="current-weather">
            <div className="temp-container">
              <img
                src={`https://openweathermap.org/img/wn/${current.icon}@2x.png`}
                alt={current.description}
                className="weather-icon"
              />
              <span className="temperature">{current.temp}°C</span>
            </div>
            <p className="description">{current.description}</p>
            <div className="weather-details">
              <div className="detail">
                <span className="detail-label">Feels like</span>
                <span className="detail-value">{current.feelsLike}°C</span>
              </div>
              <div className="detail">
                <span className="detail-label">Humidity</span>
                <span className="detail-value">{current.humidity}%</span>
              </div>
              <div className="detail">
                <span className="detail-label">Wind</span>
                <span className="detail-value">{current.windSpeed} m/s</span>
              </div>
            </div>
          </div>

          {forecast.length > 0 && (
            <div className="forecast-section">
              <h3 className="forecast-title">5-Day Forecast</h3>
              <ForecastRow forecast={forecast} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
