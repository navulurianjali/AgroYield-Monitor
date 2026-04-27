import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Calculator as CalcIcon, DollarSign, Sprout } from "lucide-react";
import { storage, CalcData } from "@/lib/storage";

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#6366f1', '#64748b'];

export default function Calculator() {
  const [data, setData] = useState<CalcData>({
    seedCost: 0,
    fertilizerCost: 0,
    labourCost: 0,
    irrigationCost: 0,
    otherCost: 0,
    expectedYieldKg: 0,
    pricePerKg: 0
  });

  useEffect(() => {
    const saved = storage.getLastCalc();
    if (saved) setData(saved);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setData(prev => ({ ...prev, [name]: Number(value) }));
  };

  const calculate = () => {
    storage.setLastCalc(data);
  };

  const totalCost = data.seedCost + data.fertilizerCost + data.labourCost + data.irrigationCost + data.otherCost;
  const grossRevenue = data.expectedYieldKg * data.pricePerKg;
  const netProfit = grossRevenue - totalCost;

  const chartData = [
    { name: 'Seeds', value: data.seedCost },
    { name: 'Fertilizer', value: data.fertilizerCost },
    { name: 'Labour', value: data.labourCost },
    { name: 'Irrigation', value: data.irrigationCost },
    { name: 'Other', value: data.otherCost }
  ].filter(item => item.value > 0);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-6 md:px-8 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-purple-100 p-2 rounded-lg"><CalcIcon className="w-6 h-6 text-purple-600" /></div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Profit Calculator</h1>
          <p className="text-sm text-muted-foreground">Estimate your input costs and potential returns</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <Card className="bg-white">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-lg">Input Costs (₹)</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="seedCost">Seeds</Label>
                <Input id="seedCost" name="seedCost" type="number" value={data.seedCost || ""} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fertilizerCost">Fertilizers & Pesticides</Label>
                <Input id="fertilizerCost" name="fertilizerCost" type="number" value={data.fertilizerCost || ""} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="labourCost">Labour & Machinery</Label>
                <Input id="labourCost" name="labourCost" type="number" value={data.labourCost || ""} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="irrigationCost">Irrigation</Label>
                <Input id="irrigationCost" name="irrigationCost" type="number" value={data.irrigationCost || ""} onChange={handleChange} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="otherCost">Other Costs</Label>
                <Input id="otherCost" name="otherCost" type="number" value={data.otherCost || ""} onChange={handleChange} />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-lg">Expected Returns</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="expectedYieldKg">Expected Yield (kg)</Label>
                <Input id="expectedYieldKg" name="expectedYieldKg" type="number" value={data.expectedYieldKg || ""} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pricePerKg">Market Price (₹/kg)</Label>
                <Input id="pricePerKg" name="pricePerKg" type="number" value={data.pricePerKg || ""} onChange={handleChange} />
              </div>
              <div className="sm:col-span-2 pt-2">
                <Button className="w-full h-12" onClick={calculate}>Calculate & Save</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <Card className="bg-slate-900 text-white overflow-hidden border-none shadow-lg relative">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <DollarSign className="w-32 h-32" />
            </div>
            <CardContent className="p-6 relative z-10 space-y-6">
              <div>
                <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-1">Gross Revenue</p>
                <p className="text-3xl font-bold">₹{grossRevenue.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-1">Total Cost</p>
                <p className="text-2xl font-semibold text-red-400">- ₹{totalCost.toLocaleString()}</p>
              </div>
              <div className="pt-4 border-t border-white/10">
                <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-1">Net Profit</p>
                <p className={`text-4xl font-extrabold ${netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  ₹{netProfit.toLocaleString()}
                </p>
              </div>
            </CardContent>
          </Card>

          {chartData.length > 0 && (
            <Card className="bg-white border-border">
              <CardHeader className="pb-0">
                <CardTitle className="text-sm">Cost Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="h-64 pt-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value) => `₹${value}`} />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
