import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sprout, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-gradient-to-br from-green-50 via-white to-green-100 overflow-x-hidden">
      <main className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 max-w-5xl mx-auto w-full">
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
            className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-2 shadow-inner"
          >
            <Sprout size={48} strokeWidth={1.5} />
          </motion.div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-gray-900 max-w-3xl">
            <span className="text-primary block mb-2">AgroYield</span>
            Smart Crop Yield Prediction
          </h1>

          <p className="text-lg md:text-xl text-gray-600 max-w-2xl leading-relaxed">
            Make confident agricultural decisions with data. Enter your field conditions and instantly get a predicted crop yield with insights.
          </p>

          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="pt-6"
          >
            <Link href="/predict">
              <Button size="lg" className="h-14 px-8 text-lg rounded-full shadow-lg shadow-primary/25 group">
                Start Prediction
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </motion.div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="mt-32 w-full max-w-3xl bg-white/60 backdrop-blur-md rounded-3xl p-8 border border-white/50 shadow-xl"
        >
          <h2 className="text-2xl font-bold text-gray-800 mb-4">About Project</h2>
          <p className="text-gray-600 leading-relaxed">
            AgroYield is designed to act like a calm field-side assistant for smallholder farmers and agronomists. It takes into account critical factors such as crop type, area size, soil characteristics, rainfall, and temperature to provide a clear, data-driven yield estimate. Our goal is to bring clarity to agricultural planning without the clinical feel of traditional data tools.
          </p>
        </motion.div>
      </main>

      <footer className="py-8 text-center text-gray-500 text-sm">
        <p>© {new Date().getFullYear()} AgroYield. All rights reserved.</p>
      </footer>
    </div>
  );
}
