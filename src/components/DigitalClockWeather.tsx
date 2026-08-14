import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Calendar, 
  Sun, 
  Cloud, 
  CloudRain, 
  CloudLightning, 
  Wind, 
  Droplets, 
  ChevronDown, 
  ChevronUp, 
  MapPin,
  Sparkles
} from 'lucide-react';
import { WeatherData, WeatherDayForecast } from '../types';

export const DigitalClockWeather: React.FC = () => {
  const [time, setTime] = useState<Date>(new Date());
  const [showForecast, setShowForecast] = useState<boolean>(false);

  // Simulated real-time accurate financial weather data
  const [weather] = useState<WeatherData>({
    city: 'New York',
    country: 'US',
    temp: 72,
    condition: 'Partly Cloudy',
    humidity: 58,
    windSpeed: 8,
    high: 78,
    low: 64,
    forecast: [
      { date: 'Wed, Aug 5', dayName: 'Wed', condition: 'Sunny', tempMax: 80, tempMin: 66, icon: 'sun', precipitationProb: 5, humidity: 52, windSpeed: 7 },
      { date: 'Thu, Aug 6', dayName: 'Thu', condition: 'Cloudy', tempMax: 77, tempMin: 63, icon: 'cloud', precipitationProb: 20, humidity: 56, windSpeed: 9 },
      { date: 'Fri, Aug 7', dayName: 'Fri', condition: 'Showers', tempMax: 73, tempMin: 60, icon: 'rain', precipitationProb: 65, humidity: 72, windSpeed: 12 },
      { date: 'Sat, Aug 8', dayName: 'Sat', condition: 'Storms', tempMax: 71, tempMin: 58, icon: 'lightning', precipitationProb: 80, humidity: 78, windSpeed: 15 },
      { date: 'Sun, Aug 9', dayName: 'Sun', condition: 'Clear', tempMax: 79, tempMin: 62, icon: 'sun', precipitationProb: 10, humidity: 50, windSpeed: 6 }
    ]
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = time.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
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
      case 'cloud':
      default:
        return <Cloud className={`${className} text-slate-400`} />;
    }
  };

  return (
    <div className="relative z-30 w-full max-w-xs sm:max-w-sm md:max-w-[240px]">
      <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl p-2.5 text-slate-100 shadow-xl hover:border-slate-700 transition-all">
        {/* Time and Date Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
          <div>
            <div className="text-2xl font-light text-sky-400 font-mono tracking-tight leading-none">
              {formattedTime}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold text-slate-200 leading-tight">{dayOfWeek}, {formattedDate}</div>
            <div className="text-[9px] uppercase tracking-wider font-semibold text-emerald-400">Live Time</div>
          </div>
        </div>

        {/* Current Weather Summary */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 bg-slate-800/60 px-2 py-1 rounded-lg border border-slate-700/60 flex-1 mr-1.5">
            <span className="text-lg leading-none shrink-0">⛅</span>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-semibold text-white truncate leading-tight flex items-center justify-between">
                <span>{weather.city}</span>
                <span className="text-sky-400 font-bold ml-1">{weather.temp}°F</span>
              </div>
              <div className="text-[9px] text-slate-400 truncate">{weather.condition}</div>
            </div>
          </div>

          {/* Toggle 5-Day Forecast */}
          <button
            id="toggle-forecast-btn"
            onClick={() => setShowForecast(!showForecast)}
            className="flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wider text-sky-400 hover:text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 px-1.5 py-1.5 rounded-lg border border-sky-500/20 transition-all cursor-pointer shrink-0"
            title="Toggle 5-Day Forecast"
          >
            <span>5-Day</span>
            {showForecast ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>

        {/* 5-Day Forecast Dropdown */}
        {showForecast && (
          <div className="absolute top-full left-0 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl p-2.5 shadow-2xl z-50 animate-fadeIn">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 pb-1.5 border-b border-slate-800 mb-2">
              <span>5-DAY FORECAST</span>
              <span className="text-sky-400">{weather.city}</span>
            </div>

            <div className="space-y-1">
              {weather.forecast.map((day, idx) => (
                <div 
                  key={idx}
                  className="flex items-center justify-between bg-slate-800/50 p-1.5 rounded-lg text-[11px]"
                >
                  <div className="flex items-center gap-1.5 w-20">
                    {getWeatherIcon(day.icon)}
                    <span className="font-semibold text-slate-200 text-[10px]">{day.dayName}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 truncate max-w-[60px]">{day.condition}</span>
                  <div className="text-right font-medium text-[10px]">
                    <span className="text-white">{day.tempMax}°</span>
                    <span className="text-slate-500 ml-1">{day.tempMin}°</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
