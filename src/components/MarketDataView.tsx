import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Flame, 
  BarChart2, 
  Layers, 
  Activity, 
  Zap, 
  Globe, 
  Coins, 
  ArrowUpRight, 
  ArrowDownRight,
  Filter,
  RefreshCw
} from 'lucide-react';
import { GoogleFinanceWidget } from './GoogleFinanceWidget';
import { SecureWebView } from './SecureWebView';

interface Sector {
  name: string;
  value: string;
  change: string;
  isUp: boolean;
  marketCap: string;
}

const DEFAULT_SECTORS: Sector[] = [
  { name: 'NIFTY BANK', value: '51,440.30', change: '+0.94%', isUp: true, marketCap: '₹38.5L Cr' },
  { name: 'NIFTY IT', value: '38,650.80', change: '+0.45%', isUp: true, marketCap: '₹26.1L Cr' },
  { name: 'NIFTY AUTO', value: '22,890.20', change: '+1.42%', isUp: true, marketCap: '₹14.8L Cr' },
  { name: 'NIFTY METAL', value: '9,340.40', change: '+2.15%', isUp: true, marketCap: '₹8.7L Cr' },
  { name: 'NIFTY ENERGY', value: '40,120.00', change: '+1.25%', isUp: true, marketCap: '₹29.2L Cr' },
  { name: 'NIFTY PHARMA', value: '21,650.60', change: '+0.65%', isUp: true, marketCap: '₹12.1L Cr' },
  { name: 'NIFTY FMCG', value: '56,420.10', change: '+0.32%', isUp: true, marketCap: '₹13.2L Cr' },
  { name: 'NIFTY REALTY', value: '1,085.20', change: '+2.85%', isUp: true, marketCap: '₹2.9L Cr' },
];

interface StockItem {
  symbol: string;
  name: string;
  price: string;
  change: string;
  changeValue: string;
  isUp: boolean;
  volume: string;
  sector: string;
}

type MarketUniverse = 'nifty50' | 'nifty100' | 'nifty500' | 'bse30' | 'allbse';

const UNIVERSE_OPTIONS: { id: MarketUniverse; label: string; badge: string }[] = [
  { id: 'nifty50', label: 'NIFTY 50', badge: 'Large Cap' },
  { id: 'nifty100', label: 'NIFTY 100', badge: 'Top 100' },
  { id: 'nifty500', label: 'NIFTY 500', badge: 'Broad Market' },
  { id: 'bse30', label: 'BSE 30 (Sensex)', badge: 'Sensex' },
  { id: 'allbse', label: 'ALL BSE', badge: 'BSE All' },
];

const UNIVERSE_DATA: Record<MarketUniverse, { gainers: StockItem[]; losers: StockItem[]; breakouts: StockItem[] }> = {
  nifty50: {
    gainers: [
      { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', price: '₹1,045.00', change: '+4.85%', changeValue: '+₹48.35', isUp: true, volume: '14.2M', sector: 'Auto' },
      { symbol: 'ADANIPORTS', name: 'Adani Ports & SEZ', price: '₹1,480.20', change: '+3.92%', changeValue: '+₹55.80', isUp: true, volume: '8.6M', sector: 'Infrastructure' },
      { symbol: 'HINDALCO', name: 'Hindalco Industries', price: '₹685.50', change: '+3.45%', changeValue: '+₹22.85', isUp: true, volume: '11.1M', sector: 'Metals' },
      { symbol: 'RELIANCE', name: 'Reliance Industries', price: '₹2,980.50', change: '+2.65%', changeValue: '+₹76.90', isUp: true, volume: '9.8M', sector: 'Energy' },
      { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', price: '₹1,240.10', change: '+2.18%', changeValue: '+₹26.45', isUp: true, volume: '12.4M', sector: 'Banking' },
      { symbol: 'ONGC', name: 'Oil & Natural Gas Corp', price: '₹325.40', change: '+2.05%', changeValue: '+₹6.55', isUp: true, volume: '15.8M', sector: 'Energy' },
    ],
    losers: [
      { symbol: 'WIPRO', name: 'Wipro Limited', price: '₹485.20', change: '-2.85%', changeValue: '-₹14.20', isUp: false, volume: '6.5M', sector: 'IT' },
      { symbol: 'TECHM', name: 'Tech Mahindra Ltd', price: '₹1,320.00', change: '-2.15%', changeValue: '-₹29.00', isUp: false, volume: '4.2M', sector: 'IT' },
      { symbol: 'INFY', name: 'Infosys Limited', price: '₹1,785.00', change: '-1.65%', changeValue: '-₹29.90', isUp: false, volume: '8.1M', sector: 'IT' },
      { symbol: 'DIVISLAB', name: 'Divis Laboratories', price: '₹4,520.40', change: '-1.22%', changeValue: '-₹55.80', isUp: false, volume: '1.8M', sector: 'Pharma' },
      { symbol: 'HEROMOTOCO', name: 'Hero MotoCorp Ltd', price: '₹5,140.00', change: '-0.95%', changeValue: '-₹49.20', isUp: false, volume: '2.1M', sector: 'Auto' },
    ],
    breakouts: [
      { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', price: '₹1,495.00', change: '+2.90%', changeValue: '+₹42.10', isUp: true, volume: '10.5M', sector: 'Telecom' },
      { symbol: 'SUNPHARMA', name: 'Sun Pharma Ltd', price: '₹1,720.00', change: '+1.95%', changeValue: '+₹32.90', isUp: true, volume: '5.2M', sector: 'Pharma' },
      { symbol: 'TRENT', name: 'Trent Limited', price: '₹6,890.00', change: '+3.80%', changeValue: '+₹252.00', isUp: true, volume: '3.4M', sector: 'Retail' },
      { symbol: 'COALINDIA', name: 'Coal India Ltd', price: '₹512.40', change: '+2.45%', changeValue: '+₹12.25', isUp: true, volume: '18.9M', sector: 'Mining' },
      { symbol: 'ITC', name: 'ITC Limited', price: '₹502.80', change: '+1.75%', changeValue: '+₹8.65', isUp: true, volume: '14.1M', sector: 'FMCG' },
    ],
  },
  nifty100: {
    gainers: [
      { symbol: 'ZOMATO', name: 'Zomato Limited', price: '₹262.50', change: '+6.80%', changeValue: '+₹16.70', isUp: true, volume: '38.4M', sector: 'Internet / Consumer' },
      { symbol: 'TRENT', name: 'Trent Limited', price: '₹6,890.00', change: '+5.40%', changeValue: '+₹352.80', isUp: true, volume: '4.8M', sector: 'Retail' },
      { symbol: 'DIXON', name: 'Dixon Technologies', price: '₹12,450.00', change: '+4.95%', changeValue: '+₹587.00', isUp: true, volume: '2.1M', sector: 'Electronics' },
      { symbol: 'VEDL', name: 'Vedanta Limited', price: '₹448.20', change: '+4.35%', changeValue: '+₹18.70', isUp: true, volume: '22.6M', sector: 'Metals & Mining' },
      { symbol: 'GAIL', name: 'GAIL (India) Ltd', price: '₹238.90', change: '+3.85%', changeValue: '+₹8.85', isUp: true, volume: '16.4M', sector: 'Gas Utilities' },
      { symbol: 'TORNTPHARM', name: 'Torrent Pharmaceuticals', price: '₹3,410.00', change: '+3.60%', changeValue: '+₹118.50', isUp: true, volume: '1.9M', sector: 'Pharma' },
    ],
    losers: [
      { symbol: 'POLYCAB', name: 'Polycab India Ltd', price: '₹6,180.00', change: '-3.45%', changeValue: '-₹220.80', isUp: false, volume: '1.4M', sector: 'Cables & Wire' },
      { symbol: 'BERGEPAINT', name: 'Berger Paints India', price: '₹532.00', change: '-2.80%', changeValue: '-₹15.30', isUp: false, volume: '3.2M', sector: 'Paints' },
      { symbol: 'SRF', name: 'SRF Limited', price: '₹2,380.00', change: '-2.40%', changeValue: '-₹58.60', isUp: false, volume: '1.1M', sector: 'Chemicals' },
      { symbol: 'HAVELLS', name: 'Havells India Ltd', price: '₹1,820.00', change: '-1.95%', changeValue: '-₹36.20', isUp: false, volume: '2.4M', sector: 'Electricals' },
      { symbol: 'INDHOTEL', name: 'Indian Hotels Co.', price: '₹688.50', change: '-1.65%', changeValue: '-₹11.50', isUp: false, volume: '3.9M', sector: 'Hospitality' },
    ],
    breakouts: [
      { symbol: 'BEL', name: 'Bharat Electronics', price: '₹318.40', change: '+3.90%', changeValue: '+₹11.95', isUp: true, volume: '24.2M', sector: 'Defense' },
      { symbol: 'HAL', name: 'Hindustan Aeronautics', price: '₹4,780.00', change: '+3.45%', changeValue: '+₹159.60', isUp: true, volume: '3.8M', sector: 'Aerospace & Defense' },
      { symbol: 'PERSISTENT', name: 'Persistent Systems', price: '₹5,140.00', change: '+2.80%', changeValue: '+₹139.80', isUp: true, volume: '1.7M', sector: 'IT Services' },
      { symbol: 'CUMMINSIND', name: 'Cummins India Ltd', price: '₹3,840.00', change: '+2.65%', changeValue: '+₹99.00', isUp: true, volume: '1.5M', sector: 'Capital Goods' },
    ],
  },
  nifty500: {
    gainers: [
      { symbol: 'MAZDOCK', name: 'Mazagon Dock Shipbuilders', price: '₹4,890.00', change: '+9.45%', changeValue: '+₹422.30', isUp: true, volume: '6.8M', sector: 'Shipbuilding' },
      { symbol: 'SUZLON', name: 'Suzlon Energy Ltd', price: '₹78.40', change: '+7.85%', changeValue: '+₹5.70', isUp: true, volume: '62.4M', sector: 'Renewable Energy' },
      { symbol: 'IREDA', name: 'Indian Renewable Energy', price: '₹242.00', change: '+7.20%', changeValue: '+₹16.25', isUp: true, volume: '34.9M', sector: 'Green Finance' },
      { symbol: 'COCHINSHIP', name: 'Cochin Shipyard Ltd', price: '₹2,140.00', change: '+6.90%', changeValue: '+₹138.10', isUp: true, volume: '5.2M', sector: 'Shipbuilding' },
      { symbol: 'KAYNES', name: 'Kaynes Technology India', price: '₹4,680.00', change: '+6.15%', changeValue: '+₹271.20', isUp: true, volume: '1.6M', sector: 'EMS' },
      { symbol: 'MOTHERSON', name: 'Samvardhana Motherson', price: '₹198.40', change: '+5.75%', changeValue: '+₹10.80', isUp: true, volume: '28.1M', sector: 'Auto Components' },
    ],
    losers: [
      { symbol: 'PAYTM', name: 'One97 Communications', price: '₹620.00', change: '-4.65%', changeValue: '-₹30.25', isUp: false, volume: '7.8M', sector: 'Fintech' },
      { symbol: 'DELHIVERY', name: 'Delhivery Limited', price: '₹378.50', change: '-3.90%', changeValue: '-₹15.35', isUp: false, volume: '4.1M', sector: 'Logistics' },
      { symbol: 'IDEA', name: 'Vodafone Idea Ltd', price: '₹14.20', change: '-3.40%', changeValue: '-₹0.50', isUp: false, volume: '185.0M', sector: 'Telecom' },
      { symbol: 'TEJASNET', name: 'Tejas Networks Ltd', price: '₹1,240.00', change: '-3.10%', changeValue: '-₹39.70', isUp: false, volume: '2.3M', sector: 'Telecom Tech' },
      { symbol: 'NETWORK18', name: 'Network18 Media', price: '₹84.20', change: '-2.75%', changeValue: '-₹2.38', isUp: false, volume: '5.6M', sector: 'Media' },
    ],
    breakouts: [
      { symbol: 'CDSL', name: 'Central Depository Services', price: '₹1,580.00', change: '+5.80%', changeValue: '+₹86.60', isUp: true, volume: '12.4M', sector: 'Capital Markets' },
      { symbol: 'BEML', name: 'BEML Limited', price: '₹4,320.00', change: '+5.10%', changeValue: '+₹209.60', isUp: true, volume: '2.8M', sector: 'Railways & Defense' },
      { symbol: 'RAILTEL', name: 'RailTel Corp of India', price: '₹518.00', change: '+4.85%', changeValue: '+₹23.95', isUp: true, volume: '9.5M', sector: 'Rail Infrastructure' },
      { symbol: 'HUDCO', name: 'Housing & Urban Dev Corp', price: '₹312.00', change: '+4.40%', changeValue: '+₹13.15', isUp: true, volume: '18.7M', sector: 'PSU Finance' },
      { symbol: 'NBCC', name: 'NBCC (India) Limited', price: '₹188.50', change: '+4.10%', changeValue: '+₹7.40', isUp: true, volume: '26.4M', sector: 'Construction' },
    ],
  },
  bse30: {
    gainers: [
      { symbol: 'MARUTI', name: 'Maruti Suzuki India', price: '₹12,850.00', change: '+3.75%', changeValue: '+₹465.00', isUp: true, volume: '1.2M', sector: 'Auto' },
      { symbol: 'TATASTEEL', name: 'Tata Steel Limited', price: '₹168.40', change: '+3.25%', changeValue: '+₹5.30', isUp: true, volume: '32.1M', sector: 'Metals' },
      { symbol: 'SBIN', name: 'State Bank of India', price: '₹848.20', change: '+2.90%', changeValue: '+₹23.90', isUp: true, volume: '19.5M', sector: 'Banking (PSU)' },
      { symbol: 'AXISBANK', name: 'Axis Bank Ltd', price: '₹1,210.00', change: '+2.45%', changeValue: '+₹28.90', isUp: true, volume: '8.4M', sector: 'Banking' },
      { symbol: 'M&M', name: 'Mahindra & Mahindra', price: '₹2,960.00', change: '+2.30%', changeValue: '+₹66.60', isUp: true, volume: '4.6M', sector: 'Auto' },
    ],
    losers: [
      { symbol: 'ASIANPAINT', name: 'Asian Paints Ltd', price: '₹2,840.00', change: '-2.40%', changeValue: '-₹69.80', isUp: false, volume: '2.1M', sector: 'Paints' },
      { symbol: 'HCLTECH', name: 'HCL Technologies', price: '₹1,640.00', change: '-1.85%', changeValue: '-₹30.90', isUp: false, volume: '3.4M', sector: 'IT Services' },
      { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', price: '₹1,760.00', change: '-1.40%', changeValue: '-₹25.00', isUp: false, volume: '4.2M', sector: 'Banking' },
      { symbol: 'TITAN', name: 'Titan Company Ltd', price: '₹3,480.00', change: '-1.15%', changeValue: '-₹40.50', isUp: false, volume: '1.8M', sector: 'Consumer Goods' },
      { symbol: 'NESTLEIND', name: 'Nestle India Ltd', price: '₹2,490.00', change: '-0.85%', changeValue: '-₹21.35', isUp: false, volume: '0.9M', sector: 'FMCG' },
    ],
    breakouts: [
      { symbol: 'LT', name: 'Larsen & Toubro', price: '₹3,790.00', change: '+2.95%', changeValue: '+₹108.60', isUp: true, volume: '3.7M', sector: 'Capital Goods' },
      { symbol: 'NTPC', name: 'NTPC Limited', price: '₹418.50', change: '+2.60%', changeValue: '+₹10.60', isUp: true, volume: '14.8M', sector: 'Power' },
      { symbol: 'POWERGRID', name: 'Power Grid Corp', price: '₹342.00', change: '+2.25%', changeValue: '+₹7.50', isUp: true, volume: '11.6M', sector: 'Power Transmission' },
      { symbol: 'ULTRACEMCO', name: 'UltraTech Cement', price: '₹11,420.00', change: '+2.10%', changeValue: '+₹235.00', isUp: true, volume: '0.8M', sector: 'Cement' },
    ],
  },
  allbse: {
    gainers: [
      { symbol: 'PATELENG', name: 'Patel Engineering Ltd', price: '₹68.50', change: '+14.20%', changeValue: '+₹8.52', isUp: true, volume: '48.2M', sector: 'Civil Infrastructure' },
      { symbol: 'JINDALSAW', name: 'Jindal Saw Ltd', price: '₹648.00', change: '+11.80%', changeValue: '+₹68.40', isUp: true, volume: '14.1M', sector: 'Pipes & Steel' },
      { symbol: 'RCF', name: 'Rashtriya Chemicals & Fert', price: '₹218.40', change: '+10.45%', changeValue: '+₹20.65', isUp: true, volume: '22.8M', sector: 'Fertilizers' },
      { symbol: 'FACT', name: 'Fertilizers & Chemicals Travancore', price: '₹892.00', change: '+9.80%', changeValue: '+₹79.60', isUp: true, volume: '8.4M', sector: 'Agri-Chemicals' },
      { symbol: 'UGARSUGAR', name: 'Ugar Sugar Works', price: '₹98.20', change: '+8.90%', changeValue: '+₹8.02', isUp: true, volume: '11.5M', sector: 'Sugar / Bio-Fuel' },
      { symbol: 'NFL', name: 'National Fertilizers Ltd', price: '₹138.60', change: '+8.45%', changeValue: '+₹10.80', isUp: true, volume: '19.4M', sector: 'Fertilizers' },
    ],
    losers: [
      { symbol: 'GTLINFRA', name: 'GTL Infrastructure', price: '₹2.45', change: '-4.90%', changeValue: '-₹0.13', isUp: false, volume: '84.0M', sector: 'Telecom Infra' },
      { symbol: 'JPASSOCIAT', name: 'Jaiprakash Associates', price: '₹8.10', change: '-4.70%', changeValue: '-₹0.40', isUp: false, volume: '16.5M', sector: 'Real Estate' },
      { symbol: 'UNITECH', name: 'Unitech Limited', price: '₹11.20', change: '-4.30%', changeValue: '-₹0.50', isUp: false, volume: '9.2M', sector: 'Realty' },
      { symbol: 'RCOM', name: 'Reliance Communications', price: '₹1.95', change: '-3.95%', changeValue: '-₹0.08', isUp: false, volume: '12.8M', sector: 'Telecom' },
      { symbol: 'SUNDARAM', name: 'Sundaram Multi Pap', price: '₹4.80', change: '-3.60%', changeValue: '-₹0.18', isUp: false, volume: '6.4M', sector: 'Paper' },
    ],
    breakouts: [
      { symbol: 'APARINDS', name: 'Apar Industries Ltd', price: '₹9,450.00', change: '+7.40%', changeValue: '+₹651.00', isUp: true, volume: '1.2M', sector: 'Cables & Conductors' },
      { symbol: 'CENTURYPLY', name: 'Century Plyboards', price: '₹842.00', change: '+6.80%', changeValue: '+₹53.60', isUp: true, volume: '3.9M', sector: 'Building Materials' },
      { symbol: 'GNFC', name: 'Gujarat Narmada Valley Fert', price: '₹748.00', change: '+5.90%', changeValue: '+₹41.65', isUp: true, volume: '6.8M', sector: 'Chemicals' },
      { symbol: 'JKPAPER', name: 'JK Paper Limited', price: '₹532.00', change: '+5.45%', changeValue: '+₹27.50', isUp: true, volume: '4.6M', sector: 'Paper & Forest' },
    ],
  },
};

export const MarketDataView: React.FC = () => {
  const [selectedUniverse, setSelectedUniverse] = useState<MarketUniverse>('nifty50');
  const [activeSubTab, setActiveSubTab] = useState<'gainers' | 'losers' | '52whigh'>('gainers');
  const [dataSource, setDataSource] = useState<'live_exchange' | 'moneycontrol'>('live_exchange');
  const [sectors, setSectors] = useState<Sector[]>(DEFAULT_SECTORS);
  const [universeData, setUniverseData] = useState(UNIVERSE_DATA);
  const [marketBreadth, setMarketBreadth] = useState({ advances: 1482, declines: 840, unchanged: 78, advPct: 62, decPct: 35 });
  const [isLiveSyncing, setIsLiveSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');
  const [sourceLabel, setSourceLabel] = useState<string>('Live Exchange (Yahoo & Google Finance)');
  const [liveTvUrl, setLiveTvUrl] = useState<string>('https://www.cnbctv18.com/live-tv/');
  const [showLiveTv, setShowLiveTv] = useState<boolean>(true);

  const fetchLiveMarketData = async () => {
    setIsLiveSyncing(true);
    try {
      const res = await fetch(`/api/finance/market-movers?universe=${selectedUniverse}&source=${dataSource}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          if (data.gainers && data.losers) {
            setUniverseData(prev => ({
              ...prev,
              [selectedUniverse]: {
                gainers: data.gainers,
                losers: data.losers,
                breakouts: data.breakouts || prev[selectedUniverse].breakouts,
              }
            }));
          }

          if (data.sectors && data.sectors.length > 0) {
            setSectors(data.sectors);
          }

          if (data.advances !== undefined && data.declines !== undefined) {
            const tot = data.advances + data.declines + (data.unchanged || 0);
            const advPct = tot > 0 ? Math.round((data.advances / tot) * 100) : 60;
            const decPct = tot > 0 ? Math.round((data.declines / tot) * 100) : 35;
            setMarketBreadth({
              advances: data.advances,
              declines: data.declines,
              unchanged: data.unchanged || 0,
              advPct,
              decPct
            });
          }

          if (data.timestamp) {
            setLastSyncTime(data.timestamp);
          }
          if (data.source) {
            setSourceLabel(data.source);
          }
        }
      }
    } catch (err) {
      console.warn('Live market movers fetch failed:', err);
    } finally {
      setIsLiveSyncing(false);
    }
  };

  // Poll live quotes for active universe stocks
  useEffect(() => {
    fetchLiveMarketData();
    const timer = setInterval(fetchLiveMarketData, 25000);
    return () => clearInterval(timer);
  }, [selectedUniverse, dataSource]);

  const currentUniverseData = universeData[selectedUniverse] || UNIVERSE_DATA[selectedUniverse];
  const activeStockList = 
    activeSubTab === 'gainers' ? currentUniverseData.gainers :
    activeSubTab === 'losers' ? currentUniverseData.losers : currentUniverseData.breakouts;

  return (
    <div id="market-data-view" className="w-full space-y-5">
      
      {/* Top Header Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <TrendingUp className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white flex items-center gap-2 flex-wrap">
              <span>Live Market Data & Sector Pulse</span>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Feed Active
              </span>
            </h2>
          </div>
          <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400 flex-wrap">
            <span>Real-time market breadth, sector heatmaps, dynamic top gainers, losers, and breakouts.</span>
            {lastSyncTime && (
              <span className="text-slate-400 font-mono text-[11px] bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-700/50">
                Last Synced: <span className="text-sky-300 font-semibold">{lastSyncTime}</span>
              </span>
            )}
          </div>
        </div>

        {/* Market Breadth Summary & Source Selector */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          {/* Data Source Selector */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-1.5 flex items-center gap-1 text-[11px]">
            <span className="text-slate-400 text-[10px] uppercase font-semibold px-1.5">Feed:</span>
            <button
              onClick={() => setDataSource('live_exchange')}
              className={`px-2 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                dataSource === 'live_exchange'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Yahoo / Google
            </button>
            <button
              onClick={() => setDataSource('moneycontrol')}
              className={`px-2 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                dataSource === 'moneycontrol'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Moneycontrol / NSE
            </button>
          </div>

          {/* Breadth Numbers */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-2.5 sm:p-3 text-xs flex items-center justify-between sm:justify-start gap-2 sm:gap-4 shrink-0">
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Advances</div>
              <div className="text-xs sm:text-sm font-bold font-mono text-emerald-400">
                {marketBreadth.advances} ({marketBreadth.advPct}%)
              </div>
            </div>
            <div className="w-px h-7 sm:h-8 bg-slate-800" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Declines</div>
              <div className="text-xs sm:text-sm font-bold font-mono text-rose-400">
                {marketBreadth.declines} ({marketBreadth.decPct}%)
              </div>
            </div>
            <div className="w-px h-7 sm:h-8 bg-slate-800" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Unchanged</div>
              <div className="text-xs sm:text-sm font-bold font-mono text-slate-300">
                {marketBreadth.unchanged}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CNBC TV18 Live TV Embed Section */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping inline-block mr-1" />
              <Globe className="w-4 h-4 inline" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span>CNBC TV18 Live Stream</span>
                <span className="text-[10px] bg-red-500/20 text-red-400 font-mono font-bold px-2 py-0.5 rounded border border-red-500/30">
                  LIVE TV
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">Watch live financial market coverage & news directly from CNBC TV18</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Presets */}
            <button
              onClick={() => setLiveTvUrl('https://www.cnbctv18.com/live-tv/')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                liveTvUrl.includes('cnbctv18.com')
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                  : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
            >
              CNBC TV18
            </button>
            <button
              onClick={() => setLiveTvUrl('https://www.moneycontrol.com/tv/')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                liveTvUrl.includes('moneycontrol.com')
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
            >
              Moneycontrol TV
            </button>

            {/* Toggle Visibility */}
            <button
              onClick={() => setShowLiveTv(prev => !prev)}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-medium border border-slate-700 transition-colors cursor-pointer"
            >
              {showLiveTv ? 'Collapse TV' : 'Expand TV'}
            </button>
          </div>
        </div>

        {/* Embedded Secure WebView */}
        {showLiveTv && (
          <SecureWebView
            url={liveTvUrl}
            title="CNBC TV18 Live Stream"
            height="500px"
            showToolbar={true}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-autoplay allow-presentation"
          />
        )}
      </div>

      {/* Sector Performance Grid */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-xl">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-400" />
            <span>Sectoral Heatmap & Indices (Live Rates)</span>
          </h3>
          <span className="text-[11px] text-slate-400 font-mono">NSE & BSE Sectoral Indices</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {sectors.map((sector) => (
            <div
              key={sector.name}
              className={`p-3 rounded-xl border transition-all flex flex-col justify-between ${
                sector.isUp 
                  ? 'bg-emerald-950/15 border-emerald-500/20 hover:border-emerald-500/40' 
                  : 'bg-rose-950/15 border-rose-500/20 hover:border-rose-500/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-extrabold text-slate-200 tracking-wider uppercase truncate">{sector.name}</span>
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                  sector.isUp ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                }`}>
                  {sector.change}
                </span>
              </div>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-sm font-bold font-mono text-white">{sector.value}</span>
                <span className="text-[10px] text-slate-500">{sector.marketCap}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stock Movers: Gainers / Losers / 52W Highs */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 backdrop-blur-md shadow-xl space-y-4">
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Real-Time Market Movers</span>
            </h3>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20">
              {UNIVERSE_OPTIONS.find(u => u.id === selectedUniverse)?.label}
            </span>
            <button
              onClick={fetchLiveMarketData}
              disabled={isLiveSyncing}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer flex items-center gap-1 text-xs"
              title="Refresh Live Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-sky-400 ${isLiveSyncing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline text-[10px]">Refresh</span>
            </button>
          </div>

          {/* Controls: Universe Dropdown Selector + Gainers/Losers Sub-tabs */}
          <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
            {/* Universe Selection Dropdown (placed just before Top Gainers) */}
            <div className="relative flex items-center">
              <label htmlFor="market-universe-select" className="sr-only">Select Market Universe</label>
              <div className="relative">
                <select
                  id="market-universe-select"
                  value={selectedUniverse}
                  onChange={(e) => setSelectedUniverse(e.target.value as MarketUniverse)}
                  className="appearance-none bg-slate-950 hover:bg-slate-900 border border-sky-500/40 hover:border-sky-400 text-sky-300 font-semibold text-xs rounded-xl py-1.5 pl-3 pr-8 shadow-sm transition-colors cursor-pointer focus:outline-none focus:ring-1 focus:ring-sky-400"
                >
                  {UNIVERSE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id} className="bg-slate-900 text-slate-100 py-1">
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-sky-400">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                    <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Tab Filter: Gainers / Losers / 52W High */}
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto no-scrollbar">
              <button
                id="tab-top-gainers"
                onClick={() => setActiveSubTab('gainers')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeSubTab === 'gainers' 
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Top Gainers
              </button>
              <button
                id="tab-top-losers"
                onClick={() => setActiveSubTab('losers')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeSubTab === 'losers' 
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Top Losers
              </button>
              <button
                id="tab-52w-high"
                onClick={() => setActiveSubTab('52whigh')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeSubTab === '52whigh' 
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                52W High Breakouts
              </button>
            </div>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full min-w-[600px] text-left text-xs text-slate-200">
            <thead>
              <tr className="border-b border-slate-800/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-2.5 px-3">Stock Symbol</th>
                <th className="py-2.5 px-3">Sector</th>
                <th className="py-2.5 px-3 text-right">LTP Price</th>
                <th className="py-2.5 px-3 text-right">Change (₹)</th>
                <th className="py-2.5 px-3 text-right">Change (%)</th>
                <th className="py-2.5 px-3 text-right">Volume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {activeStockList.map((stock) => (
                <tr key={stock.symbol} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex flex-col">
                      <span className="font-bold text-white font-mono text-sm">{stock.symbol}</span>
                      <span className="text-[10px] text-slate-400">{stock.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300 font-medium">
                      {stock.sector}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-white">{stock.price}</td>
                  <td className={`py-3 px-3 text-right font-mono font-semibold ${stock.isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {stock.changeValue}
                  </td>
                  <td className="py-3 px-3 text-right font-mono">
                    <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded font-bold text-[11px] ${
                      stock.isUp ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {stock.isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      {stock.change}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-slate-400">{stock.volume}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

      {/* Google Finance Live Sync Widget */}
      <GoogleFinanceWidget />

    </div>
  );
};

