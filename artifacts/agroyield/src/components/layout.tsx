import { Link, useLocation } from "wouter";
import { Home, MessageCircle, CloudRain, TrendingUp, Menu, User, Sprout, Globe } from "lucide-react";
import { useT } from "@/lib/i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { lang, setLang, t } = useT();

  const tabs = [
    { href: "/", icon: Home, label: t("nav.home") },
    { href: "/advisor", icon: MessageCircle, label: t("nav.advisor") },
    { href: "/weather", icon: CloudRain, label: t("nav.weather") },
    { href: "/market", icon: TrendingUp, label: t("nav.market") },
    { href: "/alerts", icon: Menu, label: t("nav.more") },
  ];

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background">
      {/* Top Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-4 h-16 bg-white/80 backdrop-blur-md border-b border-border shadow-sm shrink-0">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-sm">
            <Sprout className="text-primary-foreground w-5 h-5" />
          </div>
          <span className="font-bold text-xl text-foreground tracking-tight">AgroYield</span>
        </Link>
        
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground rounded-full w-10 h-10">
                <Globe className="w-5 h-5" />
                <span className="sr-only">Switch Language</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setLang("en")}>English</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLang("hi")}>हिंदी</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLang("ta")}>தமிழ்</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLang("te")}>తెలుగు</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link href="/profile">
            <Button variant="ghost" size="icon" className="bg-secondary/20 text-secondary-foreground hover:bg-secondary/30 rounded-full w-10 h-10 border border-secondary/30">
              <User className="w-5 h-5" />
              <span className="sr-only">Profile</span>
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        {/* Desktop Sidebar (hidden on mobile) */}
        <aside className="hidden md:flex flex-col w-64 border-r border-border bg-white p-4 gap-2">
          {tabs.map((tab) => {
            const isActive = location === tab.href || (tab.href !== "/" && location.startsWith(tab.href));
            return (
              <Link key={tab.href} href={tab.href} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground hover:bg-muted"}`}>
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </Link>
            )
          })}
        </aside>

        <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-border flex items-center justify-around px-2 z-50 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        {tabs.map((tab) => {
          const isActive = location === tab.href || (tab.href !== "/" && location.startsWith(tab.href));
          return (
            <Link key={tab.href} href={tab.href} className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`}>
              <tab.icon className={`w-6 h-6 ${isActive ? "fill-primary/20" : ""}`} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  );
}
