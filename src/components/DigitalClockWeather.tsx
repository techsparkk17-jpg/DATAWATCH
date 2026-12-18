import React, { useState, useEffect, useCallback } from 'react';
import { 
  Sun, 
  Cloud, 
  CloudRain, 
  CloudLightning, 
  CloudSnow,
  ChevronDown, 
  ChevronUp, 
  MapPin,
  RefreshCw,
  Loader2
} from 'lucide-react';
import { WeatherData, WeatherDayForecast } from '../types';

// Map WMO Weather Interpretation Codes to UI metadata
function interpretWmoCode(code: number): { condition: string; icon: 'sun' | 'cloud' | 'rain' | 'lightning' | 'snow'; emoji: string } {
  if (code === 0) return { condition: 'Clear Sky', icon: 'sun', emoji: '☀️' };
  if (code === 1) return { condition: 'Mainly Clear', icon: 'sun', emoji: '🌤️' };
  if (code === 2) return { condition: 'Partly Cloudy', icon: 'cloud', emoji: '⛅' };
  if (code === 3) return { condition: 'Overcast', icon: 'cloud', emoji: '☁️' };
  if (code >= 45 && code <= 48) return { condition: 'Foggy', icon: 'cloud', emoji: '🌫️' };
  if (code >= 51 && code <= 57) return { condition: 'Drizzle', icon: 'rain', emoji: '🌦️' };
  if (code >= 61 && code <= 67) return { condition: 'Rain', icon: 'rain', emoji: '🌧️' };
  if (code >= 71 && code <= 77) return { condition: 'Snow', icon: 'snow', emoji: '🌨️' };
  if (code >= 80 && code <= 82) return { condition: 'Showers', icon: 'rain', emoji: '🌧️' };
  if (code >= 85 && code <= 86) return { condition: 'Snow Showers', icon: 'snow', emoji: '🌨️' };
  if (code >= 95) return { condition: 'Thunderstorm', icon: 'lightning', emoji: '⛈️' };
  return { condition: 'Cloudy', icon: 'cloud', emoji: '⛅' };
}

// Fallback coordinate mappings for common user timezones
const TIMEZONE_COORDS: Record<string, { lat: number; lon: number; city: string; country: string }> = {
  'Asia/Kolkata': { lat: 19.0760, lon: 72.8777, city: 'Mumbai', country: 'IN' },
  'Asia/Calcutta': { lat: 28.6139, lon: 77.2090, city: 'New Delhi', country: 'IN' },
  'Asia/Dubai': { lat: 25.2048, lon: 55.2708, city: 'Dubai', country: 'AE' },
  'Asia/Singapore': { lat: 1.3521, lon: 103.8198, city: 'Singapore', country: 'SG' },
  'Asia/Tokyo': { lat: 35.6762, lon: 139.6503, city: 'Tokyo', country: 'JP' },
  'Asia/Hong_Kong': { lat: 22.3193, lon: 114.1694, city: 'Hong Kong', country: 'HK' },
  'Europe/London': { lat: 51.5074, lon: -0.1278, city: 'London', country: 'GB' },
  'Europe/Paris': { lat: 48.8566, lon: 2.3522, city: 'Paris', country: 'FR' },
  'Europe/Berlin': { lat: 52.5200, lon: 13.4050, city: 'Berlin', country: 'DE' },
  'America/New_York': { lat: 40.7128, lon: -74.0060, city: 'New York', country: 'US' },
  'America/Chicago': { lat: 41.8781, lon: -87.6298, city: 'Chicago', country: 'US' },
  'America/Los_Angeles': { lat: 34.0522, lon: -118.2437, city: 'Los Angeles', country: 'US' },
  'America/Toronto': { lat: 43.6532, lon: -79.3832, city: 'Toronto', country: 'CA' },
  'Australia/Sydney': { lat: -33.8688, lon: 151.2093, city: 'Sydney', country: 'AU' },
};

export const DigitalClockWeather: React.FC = () => {
  const [time, setTime] = useState<Date>(new Date());
  const [showForecast, setShowForecast] = useState<boolean>(false);
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [weatherEmoji, setWeatherEmoji] = useState<string>('⛅');
  
  // Localized timezone code (e.g., IST, EDT, GMT+5:30)
  const [timeZoneDisplay, setTimeZoneDisplay] = useState<string>('');

  const [weather, setWeather] = useState<WeatherData>({
    city: 'Detecting...',
    country: '',
    temp: 0,
    condition: 'Loading weather...',
    humidity: 50,
    windSpeed: 0,
    high: 0,
    low: 0,
    forecast: []
  });

  // Keep digital clock ticking every second
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    // Compute localized timezone short name
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(new Date());
      const tz = parts.find(p => p.type === 'timeZoneName')?.value;
      setTimeZoneDisplay(tz || Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local');
    } catch {
      setTimeZoneDisplay('Local');
    }

    return () => clearInterval(timer);
  }, []);

  // Fetch weather and reverse geocoded city using coordinates
  const fetchWeatherForCoords = useCallback(async (lat: number, lon: number, cityName?: string, countryName?: string) => {
    setIsLoading(true);
    try {
      // 1. Resolve city name if not already provided
      let finalCity = cityName;
      let finalCountry = countryName;

      if (!finalCity) {
        try {
          const geoRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
          if (geoRes.ok) {
            const geoData = await geoRes.json();
            finalCity = geoData.city || geoData.locality || geoData.principalSubdivision || 'Current Location';
            finalCountry = geoData.countryCode || '';
          }
        } catch (e) {
          console.warn('Reverse geocode lookup error:', e);
        }
      }

      if (!finalCity) {
        finalCity = 'Local Area';
      }

      // 2. Fetch live weather & 5-day forecast from Open-Meteo
      const tempParam = unit === 'F' ? '&temperature_unit=fahrenheit&wind_speed_unit=mph' : '&temperature_unit=celsius&wind_speed_unit=kmh';
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto${tempParam}`;
      
      const res = await fetch(weatherUrl);
      if (!res.ok) throw new Error('Weather API error');

      const data = await res.json();
      const currentCode = data.current?.weather_code ?? 0;
      const parsedCurrent = interpretWmoCode(currentCode);
      setWeatherEmoji(parsedCurrent.emoji);

      // Build 5-day forecast array
      const dailyDates: string[] = data.daily?.time || [];
      const dailyCodes: number[] = data.daily?.weather_code || [];
      const dailyMax: number[] = data.daily?.temperature_2m_max || [];
      const dailyMin: number[] = data.daily?.temperature_2m_min || [];
      const dailyPrecip: number[] = data.daily?.precipitation_probability_max || [];

      const forecastList: WeatherDayForecast[] = dailyDates.slice(0, 5).map((dateStr, idx) => {
        const d = new Date(dateStr + 'T12:00:00');
        const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
        const formattedDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const conditionInfo = interpretWmoCode(dailyCodes[idx] ?? 0);

        return {
          date: formattedDate,
          dayName,
          condition: conditionInfo.condition,
          tempMax: Math.round(dailyMax[idx] ?? 0),
          tempMin: Math.round(dailyMin[idx] ?? 0),
          icon: conditionInfo.icon,
          precipitationProb: dailyPrecip[idx] ?? 0,
          humidity: Math.round(data.current?.relative_humidity_2m ?? 50),
          windSpeed: Math.round(data.current?.wind_speed_10m ?? 0)
        };
      });

      setWeather({
        city: finalCity,
        country: finalCountry || '',
        temp: Math.round(data.current?.temperature_2m ?? 0),
        condition: parsedCurrent.condition,
        humidity: Math.round(data.current?.relative_humidity_2m ?? 50),
        windSpeed: Math.round(data.current?.wind_speed_10m ?? 0),
        high: Math.round(dailyMax[0] ?? data.current?.temperature_2m ?? 0),
        low: Math.round(dailyMin[0] ?? data.current?.temperature_2m ?? 0),
        forecast: forecastList
      });
    } catch (err) {
      console.error('Failed to fetch real-time weather:', err);
      // Fallback display
      setWeather(prev => ({
        ...prev,
        city: cityName || 'Current Location',
        condition: 'Weather unavailable'
      }));
    } finally {
      setIsLoading(false);
    }
  }, [unit]);

  // Main location detection: GPS -> IP-based fallback -> Timezone default
  const detectLocationAndWeather = useCallback(async () => {
    setIsLoading(true);

    const fallbackToIpOrTimezone = async () => {
      try {
        // Fast IP geolocation lookup
        const ipRes = await fetch('https://api.bigdatacloud.net/data/reverse-geocode-client');
        if (ipRes.ok) {
          const ipData = await ipRes.json();
          if (ipData.latitude && ipData.longitude) {
            const cityName = ipData.city || ipData.locality || ipData.principalSubdivision;
            await fetchWeatherForCoords(ipData.latitude, ipData.longitude, cityName, ipData.countryCode);
            return;
          }
        }
      } catch (err) {
        console.warn('IP location fetch failed:', err);
      }

      // Final fallback: Browser resolved timezone
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const tzMatch = TIMEZONE_COORDS[tz] || { lat: 28.6139, lon: 77.2090, city: 'Local Area', country: '' };
      await fetchWeatherForCoords(tzMatch.lat, tzMatch.lon, tzMatch.city, tzMatch.country);
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          await fetchWeatherForCoords(latitude, longitude);
        },
        async (error) => {
          console.warn('Geolocation permission not granted or unavailable, using IP fallback:', error.message);
          await fallbackToIpOrTimezone();
        },
        { timeout: 8000, enableHighAccuracy: false, maximumAge: 300000 }
      );
    } else {
      await fallbackToIpOrTimezone();
    }
  }, [fetchWeatherForCoords]);

  // Initial load
  useEffect(() => {
    detectLocationAndWeather();
  }, [detectLocationAndWeather]);

  const formattedTime = time.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  const formattedDate = time.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const dayOfWeek = time.toLocaleDateString('en-US', {
    weekday: 'short'
  });

  const getWeatherIcon = (iconType: string, className: string = "w-3.5 h-3.5") => {
    switch (iconType) {
      case 'sun':
        return <Sun className={`${className} text-amber-400`} />;
      case 'rain':
        return <CloudRain className={`${className} text-sky-400`} />;
      case 'lightning':
        return <CloudLightning className={`${className} text-purple-400`} />;
      case 'snow':
        return <CloudSnow className={`${className} text-blue-200`} />;
      case 'cloud':
      default:
        return <Cloud className={`${className} text-slate-400`} />;
    }
  };

  return (
    <div className="relative z-30 w-full max-w-xs sm:max-w-sm md:max-w-[260px]">
      <div className="bg-[#131722]/85 backdrop-blur-[2px] border border-[#2A2E39] rounded-xl p-2.5 text-[#D1D4DC] hover:border-[#363C4E] transition-colors">
        
        {/* Time and Date Bar with Local Timezone */}
        <div className="flex items-center justify-between border-b border-[#2A2E39] pb-2 mb-2">
          <div>
            <div className="text-xl sm:text-2xl font-medium text-[#F0F3FA] font-mono tabular-nums tracking-tight leading-none">
              {formattedTime}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold text-[#D1D4DC] leading-tight">
              {dayOfWeek}, {formattedDate}
            </div>
            <div className="flex items-center justify-end gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-sm bg-[#089981]" />
              <span className="text-[9px] uppercase tracking-wider font-mono font-semibold text-[#089981]">
                {timeZoneDisplay}
              </span>
            </div>
          </div>
        </div>

        {/* Current Weather Summary */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 bg-[#1A1F2E] px-2 py-1 rounded-lg border border-[#2A2E39] flex-1 mr-1.5 min-w-0">
            <span className="text-base sm:text-lg leading-none shrink-0" role="img" aria-label="weather">
              {isLoading ? '⏳' : weatherEmoji}
            </span>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-semibold text-[#F0F3FA] truncate leading-tight flex items-center justify-between gap-1">
                <span className="flex items-center gap-0.5 truncate text-[#D1D4DC]" title={`${weather.city}${weather.country ? ', ' + weather.country : ''}`}>
                  <MapPin className="w-2.5 h-2.5 text-[#2962FF] shrink-0 inline" />
                  <span className="truncate">{weather.city}{weather.country ? ` (${weather.country})` : ''}</span>
                </span>
                
                {/* Clickable Temperature with Unit Toggle */}
                <button
                  type="button"
                  onClick={() => setUnit(prev => prev === 'C' ? 'F' : 'C')}
                  title="Click to switch °C / °F"
                  className="text-[#F0F3FA] font-mono tabular-nums font-bold ml-1 hover:text-[#2962FF] transition-colors shrink-0 text-[11px] bg-[#131722] border border-[#2A2E39] px-1.5 py-0.5 rounded cursor-pointer"
                >
                  {isLoading ? '--' : `${weather.temp}°${unit}`}
                </button>
              </div>

              <div className="text-[9px] text-[#787B86] truncate flex items-center justify-between">
                <span className="truncate">{isLoading ? 'Detecting location...' : weather.condition}</span>
                {weather.high !== 0 && !isLoading && (
                  <span className="text-[#787B86] font-mono tabular-nums text-[8px] shrink-0 ml-1">
                    H:{weather.high}° L:{weather.low}°
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action buttons: Refresh location & Toggle Forecast */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => detectLocationAndWeather()}
              disabled={isLoading}
              className="p-1.5 rounded-lg border border-[#2A2E39] bg-[#1A1F2E] text-[#787B86] hover:text-[#F0F3FA] hover:border-[#363C4E] transition-colors cursor-pointer disabled:opacity-50"
              title="Refresh / Re-detect current location"
            >
              {isLoading ? (
                <Loader2 className="w-3 h-3 animate-spin text-[#2962FF]" />
              ) : (
                <RefreshCw className="w-3 h-3" />
              )}
            </button>

            {/* Toggle 5-Day Forecast */}
            <button
              id="toggle-forecast-btn"
              onClick={() => setShowForecast(!showForecast)}
              className="flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wider text-[#D1D4DC] hover:text-white bg-[#1A1F2E] hover:bg-[#22283A] px-1.5 py-1.5 rounded-lg border border-[#2A2E39] transition-colors cursor-pointer"
              title="Toggle 5-Day Forecast"
            >
              <span>5-Day</span>
              {showForecast ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* 5-Day Forecast Dropdown */}
        {showForecast && (
          <div className="absolute top-full left-0 mt-2 w-64 bg-[#131722] border border-[#2A2E39] rounded-xl p-2.5 shadow-2xl z-50">
            <div className="flex items-center justify-between text-[10px] font-bold text-[#787B86] pb-1.5 border-b border-[#2A2E39] mb-2">
              <span className="flex items-center gap-1">
                <MapPin className="w-2.5 h-2.5 text-[#2962FF]" />
                <span>5-DAY FORECAST</span>
              </span>
              <span className="text-[#F0F3FA] truncate max-w-[110px]">{weather.city}</span>
            </div>

            {weather.forecast.length === 0 ? (
              <div className="text-[10px] text-[#787B86] text-center py-2">
                Loading forecast data...
              </div>
            ) : (
              <div className="space-y-1">
                {weather.forecast.map((day, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center justify-between bg-[#1A1F2E] border border-[#2A2E39] p-1.5 rounded-lg text-[11px]"
                  >
                    <div className="flex items-center gap-1.5 w-20">
                      {getWeatherIcon(day.icon)}
                      <div>
                        <span className="font-semibold text-[#F0F3FA] text-[10px] block leading-tight">{day.dayName}</span>
                        <span className="text-[8px] text-[#787B86] block leading-tight">{day.date}</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-[#9598A1] truncate max-w-[65px]">{day.condition}</span>
                    <div className="text-right font-mono tabular-nums font-medium text-[10px]">
                      <span className="text-[#F0F3FA]">{day.tempMax}°</span>
                      <span className="text-[#787B86] ml-1">{day.tempMin}°</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div className="mt-2 pt-1 border-t border-[#2A2E39] flex items-center justify-between text-[8px] text-[#787B86]">
              <span>Open-Meteo</span>
              <span>Unit: °{unit}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

