import { Link, useLocation } from "wouter";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useT } from "@/lib/i18n";
import { storage, Profile, HistoryEntry } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sprout, CloudRain, Bell, ArrowRight, History, Calculator, Calendar, MapPin, UserPlus } from "lucide-react";
import heroBanner from "@/assets/hero-banner.png";

export default function Home() {
  const { t } = useT();
  const [, setLocation] = useLocation();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  
  useEffect(() => {
    setProfile(storage.getProfile());
    setHistory(storage.getHistory());
  }, []);

  const totalAcres = storage.getPlots().reduce((acc, plot) => acc + plot.acres, 0);
  const lastYield = history.length > 0 ? history[0].output.predictedYield : 0;

  return (
    <div className="flex flex-col w-full min-h-full">
      <div className="px-4 py-6 md:px-8 max-w-5xl mx-auto w-full space-y-8">
        
        {/* Greeting */}
        <div className="flex flex-col space-y-1">
          <h1 className="text-3xl font-bold text-foreground">
            {profile?.name ? t("home.greeting").replace("{name}", profile.name) : t("home.greeting_fallback")}
          </h1>
          <p className="text-muted-foreground font-medium text-sm flex items-center">
            <MapPin className="w-4 h-4 mr-1 inline" /> 
            {profile ? `${profile.village}, ${profile.district}` : "Setup profile for local insights"}
          </p>
        </div>

        {/* Hero Banner */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl overflow-hidden shadow-lg border border-border bg-white"
        >
          <img src={heroBanner} alt="Hero" className="w-full h-48 md:h-64 object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-6">
            <h2 className="text-white text-2xl font-bold mb-2">Turn data into harvest</h2>
            <Link href="/predict">
              <Button className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md border-none font-semibold">
                <Sprout className="w-5 h-5 mr-2" />
                {t("home.predict_yield")}
              </Button>
            </Link>
          </div>
        </motion.div>

        {!profile && (
          <Card className="bg-secondary/10 border-secondary/20 shadow-sm">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-secondary/20 p-2 rounded-full">
                  <UserPlus className="w-5 h-5 text-secondary-foreground" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm">Complete your profile</p>
                  <p className="text-xs text-muted-foreground">Add land details for better predictions</p>
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => setLocation("/profile")}>Setup</Button>
            </CardContent>
          </Card>
        )}

        {/* Quick Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard title={t("home.acres_tracked")} value={totalAcres > 0 ? `${totalAcres} ac` : "--"} />
          <StatCard title={t("home.last_yield")} value={lastYield > 0 ? `${Math.round(lastYield)} kg` : "--"} />
          <StatCard title={t("home.temp")} value="28°C" />
          <StatCard title={t("home.active_alerts")} value="2" highlight />
        </div>

        {/* Feature Grid */}
        <h3 className="font-bold text-xl text-foreground pt-4">Tools & Services</h3>
        <div className="grid grid-cols-2 gap-4">
          <FeatureTile href="/history" icon={<History className="w-6 h-6 text-blue-600" />} title={t("nav.history")} />
          <FeatureTile href="/calculator" icon={<Calculator className="w-6 h-6 text-purple-600" />} title={t("nav.calculator")} />
          <FeatureTile href="/calendar" icon={<Calendar className="w-6 h-6 text-emerald-600" />} title={t("nav.calendar")} />
          <FeatureTile href="/alerts" icon={<Bell className="w-6 h-6 text-orange-600" />} title={t("nav.alerts")} />
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, highlight }: { title: string, value: string, highlight?: boolean }) {
  return (
    <Card className={`shadow-sm ${highlight ? 'bg-accent/10 border-accent/20' : 'bg-white'}`}>
      <CardContent className="p-4 flex flex-col items-start justify-center gap-1">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{title}</p>
        <p className={`text-2xl font-bold ${highlight ? 'text-accent-foreground' : 'text-foreground'}`}>{value}</p>
      </CardContent>
    </Card>
  );
}

function FeatureTile({ href, icon, title }: { href: string, icon: React.ReactNode, title: string }) {
  return (
    <Link href={href}>
      <Card className="hover:bg-muted/50 transition-colors shadow-sm border-border h-full cursor-pointer">
        <CardContent className="p-5 flex flex-col items-center justify-center text-center gap-3">
          <div className="bg-muted p-3 rounded-full">
            {icon}
          </div>
          <span className="font-semibold text-foreground text-sm">{title}</span>
        </CardContent>
      </Card>
    </Link>
  );
}
