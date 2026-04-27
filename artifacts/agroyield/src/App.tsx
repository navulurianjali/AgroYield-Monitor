import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/lib/i18n";
import { PredictionProvider } from "@/lib/prediction-context";

import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Predict from "@/pages/predict";
import Dashboard from "@/pages/dashboard";
import History from "@/pages/history";
import Advisor from "@/pages/advisor";
import Weather from "@/pages/weather";
import Alerts from "@/pages/alerts";
import Market from "@/pages/market";
import Calculator from "@/pages/calculator";
import Calendar from "@/pages/calendar";
import Profile from "@/pages/profile";
import { Layout } from "@/components/layout";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/predict" component={Predict} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/history" component={History} />
        <Route path="/advisor" component={Advisor} />
        <Route path="/weather" component={Weather} />
        <Route path="/alerts" component={Alerts} />
        <Route path="/market" component={Market} />
        <Route path="/calculator" component={Calculator} />
        <Route path="/calendar" component={Calendar} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <PredictionProvider>
          <LanguageProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </LanguageProvider>
        </PredictionProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
