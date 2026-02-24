'use client';

import { useState, FormEvent } from 'react';

interface SearchBarProps {
  onAddCity: (city: string) => void;
  error: string | null;
}

export default function SearchBar({ onAddCity, error }: SearchBarProps) {
  const [city, setCity] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (city.trim()) {
      onAddCity(city.trim());
      setCity('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="search-bar">
      <input
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Enter city name..."
        className="search-input"
      />
      <button type="submit" disabled={!city.trim()} className="search-button">
        Add City
      </button>
      {error && <p className="error-message">{error}</p>}
    </form>
  );
}
