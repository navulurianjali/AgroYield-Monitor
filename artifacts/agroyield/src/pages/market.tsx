import React, { useState } from "react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import { marketPrices } from "@/data/marketPrices";
import { format } from "date-fns";

export default function Market() {
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = marketPrices.filter(p => 
    p.crop.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.mandi.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.state.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 md:px-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Market Prices</h1>
          <p className="text-muted-foreground mt-1 text-sm flex items-center">
            <RefreshCw className="w-3 h-3 mr-1 inline" /> Updated {format(new Date(marketPrices[0].updatedAt), "MMM d, yyyy")}
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search crop or mandi..." 
            className="pl-9 bg-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item, idx) => (
          <Card key={idx} className="bg-white border-border shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-lg text-foreground">{item.crop}</h3>
                  <Badge variant="outline" className="text-xs bg-muted">{item.state}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{item.mandi} Mandi</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-extrabold text-foreground">₹{item.pricePerQuintal}</p>
                <p className="text-xs text-muted-foreground">per quintal</p>
                <div className={`flex items-center justify-end mt-1 text-sm font-medium ${item.change >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {item.change >= 0 ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                  {Math.abs(item.change)}%
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {filtered.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No market data found for your search.
        </div>
      )}
    </div>
  );
}
