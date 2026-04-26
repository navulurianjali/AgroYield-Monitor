import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation } from "wouter";
import React from "react";
import { 
  Sprout, Droplets, Thermometer, Mountain, Ruler, ArrowLeft, Loader2
} from "lucide-react";

import { usePredictYield, PredictionRequestCrop, PredictionRequestSoilType } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { usePredictionContext } from "@/lib/prediction-context";

const formSchema = z.object({
  crop: z.enum(["Rice", "Wheat", "Maize", "Cotton"]),
  area: z.coerce.number().min(0.1, "Area must be at least 0.1 acres"),
  soilType: z.enum(["Sandy", "Clay", "Loamy"]),
  rainfall: z.coerce.number().min(0, "Rainfall cannot be negative"),
  temperature: z.coerce.number(),
});

type FormValues = z.infer<typeof formSchema>;

export default function Predict() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const predictMutation = usePredictYield();
  const { setPrediction } = usePredictionContext();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      crop: "Rice",
      area: 1,
      soilType: "Loamy",
      rainfall: 100,
      temperature: 25,
    },
  });

  const onSubmit = (data: FormValues) => {
    predictMutation.mutate(
      { data },
      {
        onSuccess: (res) => {
          setPrediction(res);
          setLocation("/dashboard");
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Prediction Failed",
            description: "There was an error predicting the yield. Please try again.",
          });
        }
      }
    );
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col relative overflow-x-hidden text-slate-100">
      {/* Background Image with Dark Gradient Overlay */}
      <div 
        className="fixed inset-0 z-[-1] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/farm-bg.jpg)' }}
      />
      <div className="fixed inset-0 z-[-1] bg-gradient-to-b from-slate-900/90 via-slate-900/80 to-slate-900/95 backdrop-blur-[6px]" />

      <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 z-10 w-full max-w-3xl mx-auto">
        <div className="w-full mb-6">
          <Link href="/">
            <Button variant="ghost" className="text-slate-300 hover:text-white hover:bg-white/10 -ml-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key="form"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.3 } }}
            className="w-full"
          >
            <Card className="bg-slate-900/60 backdrop-blur-2xl border-white/10 shadow-2xl rounded-3xl overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                <Sprout className="w-48 h-48 text-green-400" />
              </div>
              <div className="h-1 bg-gradient-to-r from-green-500 to-yellow-400 w-full" />
              
              <CardHeader className="pb-6 pt-8 px-8">
                <CardTitle className="text-3xl font-bold text-white tracking-tight">Field Conditions</CardTitle>
                <CardDescription className="text-slate-400 text-lg">
                  Enter the parameters of your field to run the prediction model.
                </CardDescription>
              </CardHeader>
              
              <CardContent className="px-8 pb-8 relative z-10">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <motion.div variants={itemVariants}>
                        <FormField
                          control={form.control}
                          name="crop"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center text-slate-300 text-sm font-medium uppercase tracking-wider mb-2">
                                <Sprout className="w-4 h-4 mr-2 text-green-400" />
                                Target Crop
                              </FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-slate-800/50 border-white/10 text-white focus:ring-green-500 h-14 rounded-xl text-lg">
                                    <SelectValue placeholder="Select a crop" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-slate-800 border-white/10 text-white">
                                  {Object.values(PredictionRequestCrop).map(crop => (
                                    <SelectItem key={crop} value={crop}>{crop}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage className="text-red-400" />
                            </FormItem>
                          )}
                        />
                      </motion.div>

                      <motion.div variants={itemVariants}>
                        <FormField
                          control={form.control}
                          name="area"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center text-slate-300 text-sm font-medium uppercase tracking-wider mb-2">
                                <Ruler className="w-4 h-4 mr-2 text-green-400" />
                                Area (Acres)
                              </FormLabel>
                              <FormControl>
                                <Input type="number" step="0.1" className="bg-slate-800/50 border-white/10 text-white focus:ring-green-500 h-14 rounded-xl text-lg" {...field} />
                              </FormControl>
                              <FormMessage className="text-red-400" />
                            </FormItem>
                          )}
                        />
                      </motion.div>

                      <motion.div variants={itemVariants}>
                        <FormField
                          control={form.control}
                          name="soilType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center text-slate-300 text-sm font-medium uppercase tracking-wider mb-2">
                                <Mountain className="w-4 h-4 mr-2 text-amber-500" />
                                Soil Type
                              </FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-slate-800/50 border-white/10 text-white focus:ring-green-500 h-14 rounded-xl text-lg">
                                    <SelectValue placeholder="Select soil type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-slate-800 border-white/10 text-white">
                                  {Object.values(PredictionRequestSoilType).map(soil => (
                                    <SelectItem key={soil} value={soil}>{soil}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage className="text-red-400" />
                            </FormItem>
                          )}
                        />
                      </motion.div>

                      <motion.div variants={itemVariants}>
                        <FormField
                          control={form.control}
                          name="rainfall"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center text-slate-300 text-sm font-medium uppercase tracking-wider mb-2">
                                <Droplets className="w-4 h-4 mr-2 text-blue-400" />
                                Rainfall (mm)
                              </FormLabel>
                              <FormControl>
                                <Input type="number" className="bg-slate-800/50 border-white/10 text-white focus:ring-green-500 h-14 rounded-xl text-lg" {...field} />
                              </FormControl>
                              <FormMessage className="text-red-400" />
                            </FormItem>
                          )}
                        />
                      </motion.div>

                      <motion.div variants={itemVariants} className="md:col-span-2">
                        <FormField
                          control={form.control}
                          name="temperature"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="flex items-center text-slate-300 text-sm font-medium uppercase tracking-wider mb-2">
                                <Thermometer className="w-4 h-4 mr-2 text-orange-400" />
                                Temperature (°C)
                              </FormLabel>
                              <FormControl>
                                <Input type="number" step="0.1" className="bg-slate-800/50 border-white/10 text-white focus:ring-green-500 h-14 rounded-xl text-lg" {...field} />
                              </FormControl>
                              <FormMessage className="text-red-400" />
                            </FormItem>
                          )}
                        />
                      </motion.div>
                    </div>

                    <motion.div variants={itemVariants} className="pt-4">
                      <Button 
                        type="submit" 
                        className="w-full h-16 text-xl rounded-xl bg-green-500 hover:bg-green-400 text-slate-900 font-bold shadow-[0_0_30px_rgba(34,197,94,0.2)] border-none"
                        disabled={predictMutation.isPending}
                      >
                        {predictMutation.isPending ? (
                          <>
                            <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                            Analyzing Field Data...
                          </>
                        ) : (
                          "Generate Insights"
                        )}
                      </Button>
                    </motion.div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
