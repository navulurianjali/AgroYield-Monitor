import React, { useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sprout, Thermometer, Droplets, Mountain, CloudRain, CheckCircle2, 
  AlertTriangle, AlertCircle, TrendingUp, Lightbulb, Activity, ArrowLeft, RefreshCw
} from "lucide-react";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, Cell 
} from "recharts";

import { usePredictionContext } from "@/lib/prediction-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { prediction } = usePredictionContext();

  useEffect(() => {
    if (!prediction) {
      setLocation("/predict");
    }
  }, [prediction, setLocation]);

  if (!prediction) return null;

  const {
    predictedYield, message, score, breakdown, crop, area,
    soilQualityStatus, weatherCondition, riskLevel,
    recommendedCrop, farmingSuggestion, improvementTip,
    yieldVsRainfall, cropComparison
  } = prediction;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col relative overflow-x-hidden text-slate-100 pb-16">
      {/* Background Image with Dark Gradient Overlay */}
      <div 
        className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/farm-bg.jpg)' }}
      />
      <div className="fixed inset-0 z-[-1] bg-gradient-to-b from-slate-900/95 via-slate-900/90 to-slate-900/95 backdrop-blur-[10px]" />

      <div className="px-6 py-6 md:px-12 max-w-7xl mx-auto w-full z-10 flex-1">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <Button variant="ghost" onClick={() => setLocation("/predict")} className="text-slate-400 hover:text-white hover:bg-white/10 -ml-4 mb-2">
              <ArrowLeft className="w-4 h-4 mr-2" />
              New Prediction
            </Button>
            <h1 className="text-3xl font-bold text-white tracking-tight">Yield Dashboard</h1>
            <p className="text-slate-400 mt-1">Comprehensive analysis for {area} acres of {crop}</p>
          </div>
          <Button 
            onClick={() => setLocation("/predict")}
            className="bg-slate-800 hover:bg-slate-700 text-white border border-white/10 rounded-full px-6"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Recalculate
          </Button>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6"
        >
          {/* Top Hero Highlight */}
          <motion.div variants={itemVariants} className="col-span-1 lg:col-span-8">
            <Card className="bg-slate-900/60 backdrop-blur-2xl border-white/10 shadow-2xl overflow-hidden h-full">
              <div className="h-1 bg-gradient-to-r from-green-500 to-green-300 w-full" />
              <CardContent className="p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8 h-full">
                <div className="flex-1 w-full text-center md:text-left">
                  <Badge 
                    className={`mb-6 px-4 py-1.5 rounded-full text-sm font-medium ${
                      message === "Good conditions" 
                        ? "bg-green-500/20 text-green-300 border border-green-500/30" 
                        : message === "Moderate conditions"
                        ? "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30"
                        : "bg-red-500/20 text-red-300 border border-red-500/30"
                    }`}
                  >
                    {message === "Good conditions" && <CheckCircle2 className="w-4 h-4 mr-2 inline" />}
                    {message === "Moderate conditions" && <AlertTriangle className="w-4 h-4 mr-2 inline" />}
                    {message === "Poor conditions" && <AlertCircle className="w-4 h-4 mr-2 inline" />}
                    {message}
                  </Badge>
                  <p className="text-slate-400 font-medium tracking-wide uppercase text-sm mb-2">Estimated Yield Output</p>
                  <div className="text-6xl md:text-8xl font-extrabold text-white tracking-tighter">
                    {predictedYield.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    <span className="text-3xl md:text-4xl text-slate-500 font-normal ml-3">kg</span>
                  </div>
                </div>

                <div className="w-full md:w-64 flex flex-col gap-3 shrink-0">
                  <div className="bg-slate-800/50 rounded-2xl p-5 border border-white/5">
                    <p className="text-slate-400 text-sm mb-2">Condition Score</p>
                    <div className="flex items-end justify-between mb-3">
                      <span className="text-3xl font-bold text-white">{score}</span>
                      <span className="text-slate-500 text-sm pb-1">/ 100</span>
                    </div>
                    <Progress value={score} className="h-2 bg-slate-700" indicatorClassName={
                      score > 75 ? "bg-green-500" : score > 40 ? "bg-yellow-500" : "bg-red-500"
                    } />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Breakdown Stats */}
          <motion.div variants={itemVariants} className="col-span-1 lg:col-span-4">
            <Card className="bg-slate-900/60 backdrop-blur-2xl border-white/10 shadow-xl h-full flex flex-col">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-semibold text-white flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-blue-400" />
                  Yield Drivers
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col justify-center space-y-4">
                <BreakdownRow icon={<Sprout className="w-5 h-5 text-green-400" />} label="Base Yield" value={breakdown.baseYield} />
                <BreakdownRow icon={<Droplets className="w-5 h-5 text-blue-400" />} label="Rainfall Effect" value={breakdown.rainfallBonus} isBonus />
                <BreakdownRow icon={<Mountain className="w-5 h-5 text-amber-600" />} label="Soil Effect" value={breakdown.soilBonus} isBonus />
                <BreakdownRow icon={<Thermometer className="w-5 h-5 text-orange-400" />} label="Temp Effect" value={breakdown.temperatureBonus} isBonus />
              </CardContent>
            </Card>
          </motion.div>

          {/* KPI Row */}
          <motion.div variants={itemVariants} className="col-span-1 lg:col-span-12 grid grid-cols-2 md:grid-cols-4 gap-4">
            <KPICard title="Risk Level" value={riskLevel} icon={<AlertTriangle className={`w-6 h-6 ${riskLevel === "Low" ? "text-green-400" : riskLevel === "Medium" ? "text-yellow-400" : "text-red-400"}`} />} />
            <KPICard title="Soil Status" value={soilQualityStatus} icon={<Mountain className="w-6 h-6 text-amber-500" />} />
            <KPICard title="Weather Condition" value={weatherCondition} icon={<CloudRain className="w-6 h-6 text-blue-400" />} />
            <KPICard title="Target Crop" value={crop} icon={<Sprout className="w-6 h-6 text-green-400" />} />
          </motion.div>

          {/* Charts Row */}
          <motion.div variants={itemVariants} className="col-span-1 lg:col-span-6">
            <Card className="bg-slate-900/60 backdrop-blur-2xl border-white/10 shadow-xl h-[400px] flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-white flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-green-400" />
                  Yield vs. Rainfall Projection
                </CardTitle>
                <CardDescription className="text-slate-400">Estimated yield across varying rainfall levels.</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 min-h-0 pb-6 pl-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={yieldVsRainfall} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorYield" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="rainfall" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val/1000}k`} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', borderRadius: '8px' }}
                      itemStyle={{ color: '#22c55e' }}
                    />
                    <Area type="monotone" dataKey="yield" stroke="#22c55e" strokeWidth={3} fillOpacity={1} fill="url(#colorYield)" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants} className="col-span-1 lg:col-span-6">
            <Card className="bg-slate-900/60 backdrop-blur-2xl border-white/10 shadow-xl h-[400px] flex flex-col">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-white flex items-center">
                  <Sprout className="w-5 h-5 mr-2 text-yellow-400" />
                  Crop Alternatives
                </CardTitle>
                <CardDescription className="text-slate-400">Yield comparison under current field conditions.</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 min-h-0 pb-6 pl-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cropComparison} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="crop" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${val/1000}k`} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', borderRadius: '8px' }}
                      cursor={{ fill: '#ffffff05' }}
                    />
                    <Bar dataKey="yield" radius={[6, 6, 0, 0]}>
                      {cropComparison.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.crop === crop ? '#22c55e' : '#3b82f6'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Smart Insights Row */}
          <motion.div variants={itemVariants} className="col-span-1 lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
            <InsightCard 
              icon={<Sprout className="w-8 h-8 text-green-400" />}
              title="Recommended Crop"
              content={recommendedCrop}
              highlight
            />
            <InsightCard 
              icon={<TrendingUp className="w-8 h-8 text-blue-400" />}
              title="Farming Suggestion"
              content={farmingSuggestion}
            />
            <InsightCard 
              icon={<Lightbulb className="w-8 h-8 text-yellow-400" />}
              title="Improvement Tip"
              content={improvementTip}
            />
          </motion.div>

        </motion.div>
      </div>
    </div>
  );
}

function KPICard({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) {
  return (
    <Card className="bg-slate-900/60 backdrop-blur-2xl border-white/10 shadow-lg">
      <CardContent className="p-6 flex items-center space-x-4">
        <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center border border-white/5">
          {icon}
        </div>
        <div>
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <p className="text-lg font-bold text-white tracking-wide">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function InsightCard({ title, content, icon, highlight }: { title: string, content: string, icon: React.ReactNode, highlight?: boolean }) {
  return (
    <Card className={`bg-slate-900/60 backdrop-blur-2xl border-white/10 shadow-lg h-full ${highlight ? 'border-green-500/30 bg-slate-800/80 shadow-[0_0_20px_rgba(34,197,94,0.1)]' : ''}`}>
      <CardContent className="p-8">
        <div className="mb-4">{icon}</div>
        <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
        <p className="text-slate-300 leading-relaxed text-sm">{content}</p>
      </CardContent>
    </Card>
  );
}

function BreakdownRow({ icon, label, value, isBonus }: { icon: React.ReactNode, label: string, value: number, isBonus?: boolean }) {
  const isPositive = value >= 0;
  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/50 border border-white/5">
      <div className="flex items-center">
        <div className="mr-3">{icon}</div>
        <span className="text-slate-300 font-medium">{label}</span>
      </div>
      <span className={`font-bold text-lg ${isBonus ? (isPositive ? 'text-green-400' : 'text-red-400') : 'text-white'}`}>
        {isBonus && isPositive ? '+' : ''}{value.toLocaleString()} <span className="text-sm font-normal opacity-70">kg</span>
      </span>
    </div>
  );
}
