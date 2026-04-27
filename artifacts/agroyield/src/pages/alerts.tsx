import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { alerts } from "@/data/alerts";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Info, Bug, ChevronRight } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { crops } from "@/data/crops";

export default function Alerts() {
  const [filterCrop, setFilterCrop] = useState<string>("All");

  const filtered = filterCrop === "All" ? alerts : alerts.filter(a => a.crop === filterCrop || a.crop === "All");

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 md:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Disease & Pest Alerts</h1>
          <p className="text-muted-foreground text-sm">Regional advisories to protect your yield</p>
        </div>
        <div className="w-full sm:w-48">
          <Select value={filterCrop} onValueChange={setFilterCrop}>
            <SelectTrigger className="bg-white">
              <SelectValue placeholder="Filter by crop" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Crops</SelectItem>
              {crops.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map(alert => (
          <Card key={alert.id} className={`border overflow-hidden ${alert.severity === 'high' ? 'border-red-200' : 'border-amber-200'}`}>
            <div className={`h-1.5 w-full ${alert.severity === 'high' ? 'bg-red-500' : 'bg-amber-500'}`} />
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Bug className={`w-5 h-5 ${alert.severity === 'high' ? 'text-red-500' : 'text-amber-500'}`} />
                  <h3 className="font-bold text-lg text-foreground">{alert.pest}</h3>
                  <Badge variant="outline" className="ml-2">{alert.crop}</Badge>
                </div>
                <Badge className={alert.severity === 'high' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}>
                  {alert.severity.toUpperCase()}
                </Badge>
              </div>
              
              <div className="space-y-3 text-sm">
                <div>
                  <p className="font-semibold text-foreground mb-1">Symptoms:</p>
                  <p className="text-muted-foreground">{alert.symptoms}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3">
                    <p className="font-semibold text-emerald-800 mb-1 text-xs uppercase tracking-wider">Organic Action</p>
                    <p className="text-emerald-900">{alert.organicAction}</p>
                  </div>
                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                    <p className="font-semibold text-blue-800 mb-1 text-xs uppercase tracking-wider">Chemical Action</p>
                    <p className="text-blue-900">{alert.chemicalAction}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
