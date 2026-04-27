import React, { useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { 
  Sprout, Thermometer, Droplets, Mountain, CloudRain, CheckCircle2, 
  AlertTriangle, AlertCircle, TrendingUp, Lightbulb, Activity, ArrowLeft, RefreshCw
} from "lucide-react";
import { 
  AreaChart, Area, BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer 
} from "recharts";

import { usePredictionContext } from "@/lib/prediction-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { storage } from "@/lib/storage";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { prediction, setPrediction } = usePredictionContext();

  useEffect(() => {
    if (!prediction) {
      const history = storage.getHistory();
      if (history.length > 0) {
        setPrediction(history[0].output);
      } else {
        setLocation("/predict");
      }
    }
  }, [prediction, setLocation, setPrediction]);

  if (!prediction) return null;

  const {
    predictedYield, message, score, breakdown, crop, area,
    soilQualityStatus, weatherCondition, riskLevel,
    recommendedCrop, farmingSuggestion, improvementTip,
    yieldVsRainfall, cropComparison
  } = prediction;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-6 md:px-8 space-y-6">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Button variant="ghost" onClick={() => setLocation("/predict")} className="text-muted-foreground hover:text-foreground -ml-4 mb-1">
            <ArrowLeft className="w-4 h-4 mr-2" />
            New Prediction
          </Button>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Yield Dashboard</h1>
          <p className="text-muted-foreground mt-1 text-sm">Comprehensive analysis for {area} acres of {crop}</p>
        </div>
        <Button 
          onClick={() => setLocation("/predict")}
          variant="outline"
          className="rounded-full shadow-sm"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Recalculate
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Hero Highlight */}
        <div className="col-span-1 lg:col-span-8">
          <Card className="bg-white border-border shadow-sm overflow-hidden h-full">
            <div className="h-1 bg-primary w-full" />
            <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-8 h-full">
              <div className="flex-1 w-full text-center md:text-left">
                <Badge 
                  className={`mb-4 px-3 py-1 rounded-full text-xs font-semibold ${
                    message === "Good conditions" 
                      ? "bg-emerald-100 text-emerald-800" 
                      : message === "Moderate conditions"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {message === "Good conditions" && <CheckCircle2 className="w-3 h-3 mr-1.5 inline" />}
                  {message === "Moderate conditions" && <AlertTriangle className="w-3 h-3 mr-1.5 inline" />}
                  {message === "Poor conditions" && <AlertCircle className="w-3 h-3 mr-1.5 inline" />}
                  {message}
                </Badge>
                <p className="text-muted-foreground font-medium tracking-wide uppercase text-xs mb-1">Estimated Yield Output</p>
                <div className="text-5xl md:text-7xl font-extrabold text-foreground tracking-tighter">
                  {predictedYield.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  <span className="text-2xl md:text-3xl text-muted-foreground font-normal ml-2">kg</span>
                </div>
              </div>

              <div className="w-full md:w-56 flex flex-col gap-2 shrink-0">
                <div className="bg-muted rounded-xl p-4 border border-border">
                  <p className="text-muted-foreground text-xs mb-1 font-semibold uppercase">Condition Score</p>
                  <div className="flex items-end justify-between mb-2">
                    <span className="text-2xl font-bold text-foreground">{score}</span>
                    <span className="text-muted-foreground text-xs pb-1">/ 100</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-border overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        score > 75 ? "bg-emerald-500" : score > 40 ? "bg-amber-500" : "bg-red-500"
                      }`}
                      style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Breakdown Stats */}
        <div className="col-span-1 lg:col-span-4">
          <Card className="bg-white border-border shadow-sm h-full flex flex-col">
            <CardHeader className="pb-2 pt-6 px-6">
              <CardTitle className="text-base font-semibold text-foreground flex items-center">
                <Activity className="w-4 h-4 mr-2 text-primary" />
                Yield Drivers
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-center space-y-3 px-6 pb-6">
              <BreakdownRow icon={<Sprout className="w-4 h-4 text-emerald-600" />} label="Base Yield" value={breakdown.baseYield} />
              <BreakdownRow icon={<Droplets className="w-4 h-4 text-blue-500" />} label="Rainfall Effect" value={breakdown.rainfallBonus} isBonus />
              <BreakdownRow icon={<Mountain className="w-4 h-4 text-amber-700" />} label="Soil Effect" value={breakdown.soilBonus} isBonus />
              <BreakdownRow icon={<Thermometer className="w-4 h-4 text-orange-500" />} label="Temp Effect" value={breakdown.temperatureBonus} isBonus />
            </CardContent>
          </Card>
        </div>

        {/* KPI Row */}
        <div className="col-span-1 lg:col-span-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          <KPICard title="Risk Level" value={riskLevel} icon={<AlertTriangle className={`w-5 h-5 ${riskLevel === "Low" ? "text-emerald-600" : riskLevel === "Medium" ? "text-amber-600" : "text-red-600"}`} />} />
          <KPICard title="Soil Status" value={soilQualityStatus} icon={<Mountain className="w-5 h-5 text-amber-600" />} />
          <KPICard title="Weather Condition" value={weatherCondition} icon={<CloudRain className="w-5 h-5 text-blue-500" />} />
          <KPICard title="Target Crop" value={crop} icon={<Sprout className="w-5 h-5 text-emerald-600" />} />
        </div>

        {/* Charts Row */}
        <div className="col-span-1 lg:col-span-6">
          <Card className="bg-white border-border shadow-sm h-[350px] flex flex-col">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold text-foreground flex items-center">
                <TrendingUp className="w-4 h-4 mr-2 text-primary" />
                Yield vs. Rainfall
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 min-h-0 pb-4 pl-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={yieldVsRainfall} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorYield" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="rainfall" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `${val/1000}k`} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="yield" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorYield)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="col-span-1 lg:col-span-6">
          <Card className="bg-white border-border shadow-sm h-[350px] flex flex-col">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold text-foreground flex items-center">
                <Sprout className="w-4 h-4 mr-2 text-accent" />
                Crop Alternatives
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 min-h-0 pb-4 pl-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cropComparison} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="crop" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `${val/1000}k`} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', color: 'hsl(var(--foreground))', borderRadius: '8px', fontSize: '12px' }}
                    cursor={{ fill: 'hsl(var(--muted))' }}
                  />
                  <Bar dataKey="yield" radius={[4, 4, 0, 0]}>
                    {cropComparison.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.crop === crop ? 'hsl(var(--primary))' : 'hsl(var(--secondary))'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Smart Insights Row */}
        <div className="col-span-1 lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
          <InsightCard 
            icon={<Sprout className="w-6 h-6 text-primary" />}
            title="Recommended Crop"
            content={recommendedCrop}
            highlight
          />
          <InsightCard 
            icon={<TrendingUp className="w-6 h-6 text-blue-600" />}
            title="Farming Suggestion"
            content={farmingSuggestion}
          />
          <InsightCard 
            icon={<Lightbulb className="w-6 h-6 text-amber-500" />}
            title="Improvement Tip"
            content={improvementTip}
          />
        </div>

      </div>
    </div>
  );
}

function KPICard({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) {
  return (
    <Card className="bg-white border-border shadow-sm">
      <CardContent className="p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase">{title}</p>
          <p className="text-base font-bold text-foreground">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function InsightCard({ title, content, icon, highlight }: { title: string, content: string, icon: React.ReactNode, highlight?: boolean }) {
  return (
    <Card className={`shadow-sm h-full ${highlight ? 'border-primary/40 bg-primary/5' : 'bg-white border-border'}`}>
      <CardContent className="p-6 flex flex-col h-full">
        <div className="flex items-center gap-2 mb-3">
          {icon}
          <h3 className="text-sm font-bold text-foreground">{title}</h3>
        </div>
        <p className="text-muted-foreground text-sm leading-relaxed flex-1">{content}</p>
      </CardContent>
    </Card>
  );
}

function BreakdownRow({ icon, label, value, isBonus }: { icon: React.ReactNode, label: string, value: number, isBonus?: boolean }) {
  const isPositive = value >= 0;
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
      <div className="flex items-center">
        <div className="mr-2">{icon}</div>
        <span className="text-foreground text-sm font-medium">{label}</span>
      </div>
      <span className={`font-bold text-sm ${isBonus ? (isPositive ? 'text-emerald-600' : 'text-red-600') : 'text-foreground'}`}>
        {isBonus && isPositive ? '+' : ''}{value.toLocaleString()} <span className="font-normal opacity-70 text-xs">kg</span>
      </span>
    </div>
  );
}
