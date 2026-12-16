import { useState, useEffect, useMemo } from "react";
import countriesData from "../data/countries.json";
import statesData from "../data/states.json";

// Vite code-splits each country's city JSON into a separate lazy chunk
const cityLoaders = import.meta.glob("../data/cities/*.json");
const cityCache = new Map();

/**
 * Custom hook providing centralized Country -> State -> City cascading data
 * with lazy-loaded country-wise city JSON files and in-memory caching.
 */
export function useLocationData(countryValue = "", stateValue = "") {
  const [citiesMap, setCitiesMap] = useState(null);
  const [loadingCities, setLoadingCities] = useState(false);

  const countries = countriesData;

  const selectedCountry = useMemo(() => {
    const q = (countryValue || "").trim().toLowerCase();
    if (!q) return null;
    return (
      countries.find(
        (c) => c.isoCode.toLowerCase() === q || c.name.toLowerCase() === q
      ) || null
    );
  }, [countryValue, countries]);

  const states = useMemo(() => {
    if (!selectedCountry) return [];
    return statesData[selectedCountry.isoCode] || [];
  }, [selectedCountry]);

  const selectedState = useMemo(() => {
    const q = (stateValue || "").trim().toLowerCase();
    if (!q || states.length === 0) return null;
    return (
      states.find(
        (s) => s.isoCode.toLowerCase() === q || s.name.toLowerCase() === q
      ) || null
    );
  }, [stateValue, states]);

  useEffect(() => {
    if (!selectedCountry) {
      setCitiesMap(null);
      setLoadingCities(false);
      return;
    }

    const iso = selectedCountry.isoCode;
    if (cityCache.has(iso)) {
      setCitiesMap(cityCache.get(iso));
      setLoadingCities(false);
      return;
    }

    const loaderKey = `../data/cities/${iso}.json`;
    const loader = cityLoaders[loaderKey];
    if (!loader) {
      setCitiesMap({});
      setLoadingCities(false);
      return;
    }

    let active = true;
    setLoadingCities(true);
    loader()
      .then((mod) => {
        const data = mod?.default || mod || {};
        cityCache.set(iso, data);
        if (active) setCitiesMap(data);
      })
      .catch(() => {
        if (active) setCitiesMap({});
      })
      .finally(() => {
        if (active) setLoadingCities(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCountry]);

  const cities = useMemo(() => {
    if (!selectedCountry || !citiesMap) return [];
    if (selectedState) {
      return citiesMap[selectedState.isoCode] || [];
    }
    // If a country has no states defined, return root cities under "_"
    if (states.length === 0) {
      return citiesMap["_"] || [];
    }
    return [];
  }, [selectedCountry, selectedState, citiesMap, states.length]);

  return {
    countries,
    states,
    cities,
    selectedCountry,
    selectedState,
    loadingCities,
  };
}
