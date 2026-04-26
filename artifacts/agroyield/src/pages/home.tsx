import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sprout, ArrowRight, TrendingUp, CloudRain, CheckCircle, Lightbulb } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="min-h-[100dvh] w-full flex flex-col relative overflow-x-hidden text-white selection:bg-primary selection:text-primary-foreground">
      {/* Background Image with Dark Gradient Overlay */}
      <div 
        className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/farm-bg.jpg)' }}
      />
      <div className="fixed inset-0 z-[-1] bg-gradient-to-b from-slate-900/80 via-slate-900/60 to-slate-900/90 backdrop-blur-[2px]" />

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center pt-24 pb-12 px-6 md:px-12 max-w-6xl mx-auto w-full z-10">
        
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col items-center text-center space-y-8"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
            className="w-20 h-20 bg-primary/20 backdrop-blur-xl border border-primary/30 rounded-full flex items-center justify-center text-primary-foreground shadow-[0_0_40px_rgba(22,163,74,0.3)] mb-4"
          >
            <Sprout size={40} strokeWidth={2} className="text-green-400" />
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl text-white">
            <span className="text-green-400 block mb-4 text-2xl md:text-3xl uppercase tracking-widest font-semibold">AgroYield</span>
            Smart Crop Prediction System
          </h1>

          <p className="text-xl md:text-2xl text-slate-200 max-w-2xl leading-relaxed font-light">
            Bring precision to the field. Combine your local conditions with smart models to forecast yields and discover actionable insights.
          </p>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="pt-8 pb-16"
          >
            <Link href="/predict">
              <Button size="lg" className="h-16 px-10 text-xl rounded-full bg-green-500 hover:bg-green-400 text-slate-900 font-bold shadow-[0_0_30px_rgba(34,197,94,0.4)] border-none group transition-all">
                Start Prediction
                <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        {/* Features Section */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 mb-24"
        >
          <FeatureCard 
            icon={<TrendingUp className="w-8 h-8 text-yellow-400" />}
            title="Data-Driven Yields"
            description="Get accurate estimates based on soil type, area, temperature, and rainfall."
            delay={0.1}
          />
          <FeatureCard 
            icon={<CloudRain className="w-8 h-8 text-blue-400" />}
            title="Weather Context"
            description="Understand how current conditions impact your field's potential."
            delay={0.2}
          />
          <FeatureCard 
            icon={<Lightbulb className="w-8 h-8 text-amber-400" />}
            title="Smart Insights"
            description="Receive actionable tips and crop recommendations tailored to your land."
            delay={0.3}
          />
        </motion.div>

        {/* About Project */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className="w-full max-w-4xl bg-slate-900/40 backdrop-blur-2xl rounded-3xl p-10 md:p-12 border border-white/10 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
            <Sprout className="w-64 h-64 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center">
            <CheckCircle className="w-8 h-8 mr-3 text-green-400" />
            About Project
          </h2>
          <p className="text-lg text-slate-300 leading-relaxed font-light">
            AgroYield bridges the gap between agricultural intuition and modern data science. Built as an internship-grade robust application, it empowers smallholder farmers and agronomists with clarity. We process complex environmental variables into simple, elegant dashboards—delivering calm authority and real numbers when it matters most.
          </p>
        </motion.div>

      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-slate-400 text-sm border-t border-white/10 bg-slate-950/50 backdrop-blur-lg z-10">
        <p className="mb-2">© {new Date().getFullYear()} AgroYield. All rights reserved.</p>
        <p>Developed by [Your Name]</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, delay }: { icon: React.ReactNode, title: string, description: string, delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
    >
      <Card className="bg-slate-900/40 backdrop-blur-xl border-white/10 h-full hover:bg-slate-800/60 transition-colors">
        <CardContent className="p-8">
          <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center mb-6 border border-white/5 shadow-inner">
            {icon}
          </div>
          <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>
          <p className="text-slate-400 leading-relaxed">{description}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}
