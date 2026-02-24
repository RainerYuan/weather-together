import { ForecastDay } from '@/types/weather';

interface ForecastRowProps {
  forecast: ForecastDay[];
}

export default function ForecastRow({ forecast }: ForecastRowProps) {
  return (
    <div className="forecast-row">
      {forecast.map((day) => (
        <div key={day.date} className="forecast-day">
          <span className="forecast-day-name">{day.dayName}</span>
          <img
            src={`https://openweathermap.org/img/wn/${day.icon}.png`}
            alt={day.description}
            className="forecast-icon"
          />
          <span className="forecast-temps">
            <span className="forecast-high">{day.tempMax}°</span>
            <span className="forecast-low">{day.tempMin}°</span>
          </span>
        </div>
      ))}
    </div>
  );
}
