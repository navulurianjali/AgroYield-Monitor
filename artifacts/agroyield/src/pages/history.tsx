import React, { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import { Sprout, ArrowRight, ArrowLeft } from "lucide-react";
import { storage, HistoryEntry } from "@/lib/storage";

export default function History() {
  const [, setLocation] = useLocation();
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setHistory(storage.getHistory());
  }, []);

  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] p-4 text-center">
        <div className="bg-primary/10 p-4 rounded-full mb-4">
          <Sprout className="w-10 h-10 text-primary" />
        </div>
        <h2 className="text-2xl font-bold mb-2">No History Yet</h2>
        <p className="text-muted-foreground mb-6 max-w-sm">Run your first prediction to start tracking yield estimates over time.</p>
        <Button onClick={() => setLocation("/predict")}>Predict Yield</Button>
      </div>
    );
  }

  const chartData = history.slice().reverse().map(h => ({
    date: format(new Date(h.createdAt), "MMM d"),
    yield: h.output.predictedYield,
    crop: h.input.crop
  }));

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-6 md:px-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Yield History</h1>
        <p className="text-muted-foreground text-sm">Track your prediction outcomes over time</p>
      </div>

      <Card className="bg-white border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Yield Trend</CardTitle>
        </CardHeader>
        <CardContent className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v/1000}k`} />
              <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              <Line type="monotone" dataKey="yield" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, fill: "hsl(var(--primary))", strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h3 className="font-bold text-lg">Past Predictions</h3>
        {history.map((entry) => (
          <Card key={entry.id} className="bg-white border-border shadow-sm hover:border-primary/30 transition-colors">
            <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Sprout className="w-4 h-4 text-primary" />
                  <span className="font-semibold text-foreground">{entry.input.crop}</span>
                  <span className="text-muted-foreground text-sm px-2 border-l border-border">{entry.input.area} ac</span>
                </div>
                <p className="text-xs text-muted-foreground">{format(new Date(entry.createdAt), "PPp")}</p>
              </div>
              <div className="flex items-center gap-6 justify-between md:justify-end">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground uppercase font-semibold">Predicted</p>
                  <p className="text-xl font-bold text-foreground">{Math.round(entry.output.predictedYield).toLocaleString()} kg</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
