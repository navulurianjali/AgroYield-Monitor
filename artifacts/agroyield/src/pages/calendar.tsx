import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { calendar } from "@/data/calendar";
import { crops } from "@/data/crops";
import { Calendar as CalIcon } from "lucide-react";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function Calendar() {
  const [crop, setCrop] = useState<string>("Rice");

  const cropData = calendar[crop as keyof typeof calendar];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-6 md:px-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-100 p-2 rounded-lg"><CalIcon className="w-6 h-6 text-emerald-600" /></div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Crop Calendar</h1>
            <p className="text-sm text-muted-foreground">Plan your sowing and harvesting windows</p>
          </div>
        </div>
        <div className="w-full sm:w-48">
          <Select value={crop} onValueChange={setCrop}>
            <SelectTrigger className="bg-white">
              <SelectValue placeholder="Select crop" />
            </SelectTrigger>
            <SelectContent>
              {crops.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="bg-white border-border overflow-hidden">
        <CardContent className="p-0">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 border-l border-t border-border/50">
            {months.map((month, idx) => {
              const data = cropData[idx];
              const isPhase = !!data;
              return (
                <div key={month} className={`p-4 border-r border-b border-border/50 min-h-[120px] flex flex-col ${isPhase ? 'bg-primary/5' : 'bg-transparent'}`}>
                  <h3 className="font-semibold text-foreground text-sm mb-2">{month}</h3>
                  {data && (
                    <div className="mt-auto bg-primary text-primary-foreground text-xs font-semibold py-1.5 px-3 rounded-md text-center shadow-sm">
                      {data.phase}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
