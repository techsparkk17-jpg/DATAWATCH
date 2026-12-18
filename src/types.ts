export interface UserProfile {
  uid: string;
  email: string;
  username: string;
  createdAt?: string;
  defaultBrokerId?: string;
  defaultBrokerName?: string;
  defaultBrokerUrl?: string;
}

export interface WeatherDayForecast {
  date: string;
  dayName: string;
  condition: string;
  tempMax: number;
  tempMin: number;
  icon: string;
  precipitationProb: number;
  humidity: number;
  windSpeed: number;
}

export interface WeatherData {
  city: string;
  country: string;
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  high: number;
  low: number;
  forecast: WeatherDayForecast[];
}

export type MainMenuItem = 
  | 'Home'
  | 'Market Data'
  | 'Stock Buzz'
  | 'Sentiment'
  | 'Top Picks'
  | 'Thai Learn';

export type UserMenuItem = 
  | 'Watchlist'
  | 'Favourites'
  | 'Portfolio'
  | 'Tradebook'
  | 'Notes';
