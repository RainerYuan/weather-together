'use client';

import { Suspense, useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import SearchBar from '@/components/SearchBar';
import WeatherCard from '@/components/WeatherCard';
import ShareButton from '@/components/ShareButton';
import { CityWeather } from '@/types/weather';
import { fetchCurrentWeather, fetchForecast } from '@/lib/weather-api';

const REFRESH_INTERVAL = 10 * 60 * 1000;

function WeatherApp() {
  const searchParams = useSearchParams();
  const [cities, setCities] = useState<string[]>([]);
  const [weatherData, setWeatherData] = useState<Map<string, CityWeather>>(new Map());
  const [addError, setAddError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const initialLoadDone = useRef(false);

  useEffect(() => {
    if (initialLoadDone.current) return;
    initialLoadDone.current = true;

    const urlCities = searchParams.get('cities');
    let loadedCities: string[] = [];

    if (urlCities) {
      loadedCities = urlCities.split(',').filter(Boolean);
    } else if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('weather-cities');
      if (stored) {
        try {
          loadedCities = JSON.parse(stored);
        } catch {
          loadedCities = [];
        }
      }
    }

    setCities(loadedCities);
    setIsInitialized(true);

    if (loadedCities.length > 0) {
      const fetchInitialWeather = async () => {
        setIsRefreshing(true);
        await Promise.all(loadedCities.map(async (city) => {
          try {
            const [current, forecast] = await Promise.all([
              fetchCurrentWeather(city),
              fetchForecast(city),
            ]);
            setWeatherData((prev) => {
              const updated = new Map(prev);
              updated.set(city, { city, current, forecast, loading: false, error: null });
              return updated;
            });
          } catch (error) {
            setWeatherData((prev) => {
              const updated = new Map(prev);
              updated.set(city, {
                city,
                current: null,
                forecast: [],
                loading: false,
                error: error instanceof Error ? error.message : 'Failed to fetch weather',
              });
              return updated;
            });
          }
        }));
        setLastUpdated(new Date());
        setIsRefreshing(false);
      };
      fetchInitialWeather();
    }
  }, [searchParams]);

  useEffect(() => {
    if (!isInitialized) return;

    localStorage.setItem('weather-cities', JSON.stringify(cities));

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (cities.length > 0) {
        url.searchParams.set('cities', cities.join(','));
      } else {
        url.searchParams.delete('cities');
      }
      window.history.replaceState({}, '', url.toString());
    }
  }, [cities, isInitialized]);

  const fetchWeatherForCity = useCallback(async (city: string) => {
    setWeatherData((prev) => {
      const updated = new Map(prev);
      updated.set(city, { city, current: null, forecast: [], loading: true, error: null });
      return updated;
    });

    try {
      const [current, forecast] = await Promise.all([
        fetchCurrentWeather(city),
        fetchForecast(city),
      ]);

      setWeatherData((prev) => {
        const updated = new Map(prev);
        updated.set(city, { city, current, forecast, loading: false, error: null });
        return updated;
      });
    } catch (error) {
      setWeatherData((prev) => {
        const updated = new Map(prev);
        updated.set(city, {
          city,
          current: null,
          forecast: [],
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to fetch weather',
        });
        return updated;
      });
    }
  }, []);

  const refreshAllCities = useCallback(async () => {
    if (cities.length === 0) {
      setWeatherData(new Map());
      return;
    }
    
    setIsRefreshing(true);
    await Promise.all(cities.map((city) => fetchWeatherForCity(city)));
    setLastUpdated(new Date());
    setIsRefreshing(false);
  }, [cities, fetchWeatherForCity]);

  useEffect(() => {
    if (!isInitialized) return;
    
    const interval = setInterval(() => {
      refreshAllCities();
    }, REFRESH_INTERVAL);
    
    return () => clearInterval(interval);
  }, [refreshAllCities, isInitialized]);

  const handleAddCity = (city: string) => {
    const normalizedCity = city.trim().charAt(0).toUpperCase() + city.trim().slice(1).toLowerCase();
    
    if (cities.map((c) => c.toLowerCase()).includes(normalizedCity.toLowerCase())) {
      setAddError(`${normalizedCity} is already in your list`);
      return;
    }

    setAddError(null);
    setCities((prev) => [...prev, normalizedCity]);
    fetchWeatherForCity(normalizedCity);
  };

  const handleRemoveCity = (city: string) => {
    setCities((prev) => prev.filter((c) => c !== city));
    setWeatherData((prev) => {
      const updated = new Map(prev);
      updated.delete(city);
      return updated;
    });
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">WeatherTogether</h1>
        <div className="header-actions">
          {lastUpdated && (
            <span className="last-updated">
              Updated {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button 
            onClick={refreshAllCities} 
            disabled={isRefreshing || cities.length === 0}
            className={`refresh-button ${isRefreshing ? 'spinning' : ''}`}
          >
            ↻
          </button>
          <ShareButton />
        </div>
      </header>

      <SearchBar onAddCity={handleAddCity} error={addError} />

      <main className="weather-grid">
        {!isInitialized ? (
          <div className="empty-state">
            <div className="spinner"></div>
            <p>Loading...</p>
          </div>
        ) : cities.length === 0 ? (
          <div className="empty-state">
            <p>No cities added yet.</p>
            <p>Search for a city above to get started!</p>
          </div>
        ) : (
          cities.map((city) => (
            <WeatherCard
              key={city}
              weather={weatherData.get(city) || { city, current: null, forecast: [], loading: true, error: null }}
              onRemove={handleRemoveCity}
            />
          ))
        )}
      </main>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">WeatherTogether</h1>
      </header>
      <div className="weather-grid">
        <div className="empty-state">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <WeatherApp />
    </Suspense>
  );
}
