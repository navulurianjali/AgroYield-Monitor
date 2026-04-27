import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { CloudRain, Wind, Droplets, MapPin, AlertTriangle, Loader2 } from "lucide-react";
import { useGetWeather, getGetWeatherQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/lib/i18n";
import { storage } from "@/lib/storage";
import { useState, useEffect } from "react";

export default function Weather() {
  const { t } = useT();
  const [coords, setCoords] = useState<{lat: number, lon: number} | null>(null);
  const [asking, setAsking] = useState(true);

  useEffect(() => {
    const saved = storage.getLastWeatherCoords();
    if (saved) {
      setCoords(saved);
      setAsking(false);
    }
  }, []);

  const { data, isLoading, error } = useGetWeather(
    coords ? { lat: coords.lat, lon: coords.lon } : { lat: 0, lon: 0 },
    { query: { enabled: !!coords, queryKey: getGetWeatherQueryKey(coords ? { lat: coords.lat, lon: coords.lon } : { lat: 0, lon: 0 }) } }
  );

  const handleLocationRequest = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newCoords = { lat: pos.coords.latitude, lon: pos.coords.longitude };
          setCoords(newCoords);
          storage.setLastWeatherCoords(newCoords);
          setAsking(false);
        },
        () => {
          // fallback to Bengaluru
          const defaultCoords = { lat: 12.97, lon: 77.59 };
          setCoords(defaultCoords);
          storage.setLastWeatherCoords(defaultCoords);
          setAsking(false);
        }
      );
    }
  };

  const useDemoLocation = () => {
    const defaultCoords = { lat: 12.97, lon: 77.59 };
    setCoords(defaultCoords);
    storage.setLastWeatherCoords(defaultCoords);
    setAsking(false);
  };

  if (asking) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center h-[80vh]">
        <MapPin className="w-16 h-16 text-primary mb-6" />
        <h2 className="text-2xl font-bold mb-2 text-foreground">Local Weather</h2>
        <p className="text-muted-foreground mb-8 max-w-sm">
          We need your location to provide accurate weather forecasts and farming alerts for your specific area.
        </p>
        <div className="flex flex-col gap-4 w-full max-w-xs">
          <Button onClick={handleLocationRequest} className="w-full h-12 text-md">Allow Location Access</Button>
          <Button onClick={useDemoLocation} variant="outline" className="w-full h-12 text-md">Use Demo Location</Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <div className="flex justify-center items-center h-[80vh]"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!data) return null;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 md:px-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-primary" />
            {data.location}
          </h1>
          <p className="text-sm text-muted-foreground">{format(new Date(), "EEEE, MMMM d")}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setAsking(true)} className="text-primary">Change</Button>
      </div>

      {/* Current Weather Hero */}
      <Card className="bg-gradient-to-br from-primary to-emerald-800 text-primary-foreground border-none overflow-hidden relative">
        <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-6">
            <img src={`https://openweathermap.org/img/wn/${data.current.icon}@4x.png`} alt={data.current.condition} className="w-32 h-32 drop-shadow-md" />
            <div>
              <div className="text-6xl font-extrabold">{Math.round(data.current.temp)}°C</div>
              <p className="text-xl capitalize opacity-90">{data.current.condition}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 w-full md:w-auto bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <Droplets className="w-5 h-5 opacity-70" />
              <div>
                <p className="text-xs opacity-70 uppercase tracking-wider">Humidity</p>
                <p className="font-semibold">{data.current.humidity}%</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Wind className="w-5 h-5 opacity-70" />
              <div>
                <p className="text-xs opacity-70 uppercase tracking-wider">Wind</p>
                <p className="font-semibold">{data.current.windSpeed} m/s</p>
              </div>
            </div>
            <div className="flex items-center gap-2 col-span-2">
              <CloudRain className="w-5 h-5 opacity-70" />
              <div>
                <p className="text-xs opacity-70 uppercase tracking-wider">Rainfall Today</p>
                <p className="font-semibold">{data.current.rainfallToday} mm</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Forecast */}
      <div>
        <h3 className="font-bold text-lg mb-3">5-Day Forecast</h3>
        <div className="flex overflow-x-auto pb-4 gap-3 snap-x">
          {data.forecast.map((day, idx) => (
            <Card key={idx} className="min-w[120px] shrink-0 snap-start text-center border-border">
              <CardContent className="p-4 flex flex-col items-center">
                <p className="font-medium text-sm mb-1">{idx === 0 ? "Today" : day.label}</p>
                <img src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`} className="w-12 h-12 my-1" alt={day.condition} />
                <div className="flex gap-2 text-sm font-bold">
                  <span>{Math.round(day.tempMax)}°</span>
                  <span className="text-muted-foreground">{Math.round(day.tempMin)}°</span>
                </div>
                <p className="text-xs text-blue-500 mt-2 flex items-center"><CloudRain className="w-3 h-3 mr-1" />{day.rainfall}mm</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Alerts */}
      {data.alerts && data.alerts.length > 0 && (
        <div>
          <h3 className="font-bold text-lg mb-3">Weather Alerts</h3>
          <div className="space-y-3">
            {data.alerts.map((alert, idx) => (
              <Card key={idx} className={`border ${alert.severity === 'danger' ? 'border-red-200 bg-red-50' : alert.severity === 'warning' ? 'border-amber-200 bg-amber-50' : 'border-blue-200 bg-blue-50'}`}>
                <CardContent className="p-4 flex gap-3">
                  <AlertTriangle className={`w-5 h-5 mt-0.5 shrink-0 ${alert.severity === 'danger' ? 'text-red-600' : alert.severity === 'warning' ? 'text-amber-600' : 'text-blue-600'}`} />
                  <div>
                    <h4 className={`font-semibold text-sm ${alert.severity === 'danger' ? 'text-red-900' : alert.severity === 'warning' ? 'text-amber-900' : 'text-blue-900'}`}>{alert.title}</h4>
                    <p className="text-sm mt-1 opacity-80">{alert.message}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
