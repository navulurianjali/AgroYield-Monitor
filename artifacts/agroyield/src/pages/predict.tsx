import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "wouter";
import React, { useEffect, useRef } from "react";
import { 
  Sprout, Droplets, Thermometer, Mountain, Ruler, ArrowLeft, Loader2, CheckCircle2, AlertTriangle, AlertCircle
} from "lucide-react";

import { usePredictYield, PredictionRequestCrop, PredictionRequestSoilType } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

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
  const predictMutation = usePredictYield();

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
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Prediction Failed",
            description: "There was an error predicting the yield. Please try again.",
          });
        }
      }
    );
  };

  const handleReset = () => {
    predictMutation.reset();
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
    <div className="min-h-[100dvh] bg-gradient-to-br from-green-50 via-white to-green-100 p-4 md:p-8 flex flex-col items-center justify-center overflow-x-hidden">
      <div className="w-full max-w-2xl">
        <Link href="/">
          <Button variant="ghost" className="mb-6 -ml-4 text-gray-500 hover:text-primary">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <AnimatePresence mode="wait">
          {!predictMutation.isSuccess ? (
            <motion.div
              key="form"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.3 } }}
            >
              <Card className="bg-white/70 backdrop-blur-xl border-white/50 shadow-2xl rounded-3xl overflow-hidden">
                <div className="h-2 bg-gradient-to-r from-primary to-accent w-full" />
                <CardHeader className="pb-4">
                  <CardTitle className="text-2xl font-bold text-gray-800">Field Data</CardTitle>
                  <CardDescription className="text-gray-500">
                    Enter the details of your field to get a reliable yield estimate.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <motion.div variants={itemVariants}>
                          <FormField
                            control={form.control}
                            name="crop"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="flex items-center text-gray-700">
                                  <Sprout className="w-4 h-4 mr-2 text-primary" />
                                  Crop Name
                                </FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger className="bg-white/50 border-gray-200 focus:ring-primary h-12 rounded-xl">
                                      <SelectValue placeholder="Select a crop" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {Object.values(PredictionRequestCrop).map(crop => (
                                      <SelectItem key={crop} value={crop}>{crop}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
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
                                <FormLabel className="flex items-center text-gray-700">
                                  <Ruler className="w-4 h-4 mr-2 text-primary" />
                                  Area (Acres)
                                </FormLabel>
                                <FormControl>
                                  <Input type="number" step="0.1" className="bg-white/50 border-gray-200 focus:ring-primary h-12 rounded-xl" {...field} />
                                </FormControl>
                                <FormMessage />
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
                                <FormLabel className="flex items-center text-gray-700">
                                  <Mountain className="w-4 h-4 mr-2 text-primary" />
                                  Soil Type
                                </FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger className="bg-white/50 border-gray-200 focus:ring-primary h-12 rounded-xl">
                                      <SelectValue placeholder="Select soil type" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {Object.values(PredictionRequestSoilType).map(soil => (
                                      <SelectItem key={soil} value={soil}>{soil}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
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
                                <FormLabel className="flex items-center text-gray-700">
                                  <Droplets className="w-4 h-4 mr-2 text-blue-500" />
                                  Rainfall (mm)
                                </FormLabel>
                                <FormControl>
                                  <Input type="number" className="bg-white/50 border-gray-200 focus:ring-primary h-12 rounded-xl" {...field} />
                                </FormControl>
                                <FormMessage />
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
                                <FormLabel className="flex items-center text-gray-700">
                                  <Thermometer className="w-4 h-4 mr-2 text-orange-500" />
                                  Temperature (°C)
                                </FormLabel>
                                <FormControl>
                                  <Input type="number" step="0.1" className="bg-white/50 border-gray-200 focus:ring-primary h-12 rounded-xl" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </motion.div>
                      </div>

                      <motion.div variants={itemVariants} className="pt-4">
                        <Button 
                          type="submit" 
                          className="w-full h-14 text-lg rounded-xl shadow-lg shadow-primary/20"
                          disabled={predictMutation.isPending}
                        >
                          {predictMutation.isPending ? (
                            <>
                              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                              Predicting...
                            </>
                          ) : (
                            "Calculate Yield"
                          )}
                        </Button>
                      </motion.div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
            >
              <Card className="bg-white/80 backdrop-blur-xl border-white shadow-2xl rounded-3xl overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                  <Sprout className="w-64 h-64 text-primary" />
                </div>
                
                <CardHeader className="text-center pb-2 relative z-10">
                  <Badge 
                    className={`mx-auto mb-4 px-4 py-1 rounded-full text-sm font-medium ${
                      predictMutation.data?.message === "Good conditions" 
                        ? "bg-green-100 text-green-800 hover:bg-green-100" 
                        : predictMutation.data?.message === "Moderate conditions"
                        ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-100"
                        : "bg-red-100 text-red-800 hover:bg-red-100"
                    }`}
                  >
                    {predictMutation.data?.message === "Good conditions" && <CheckCircle2 className="w-4 h-4 mr-2 inline" />}
                    {predictMutation.data?.message === "Moderate conditions" && <AlertTriangle className="w-4 h-4 mr-2 inline" />}
                    {predictMutation.data?.message === "Poor conditions" && <AlertCircle className="w-4 h-4 mr-2 inline" />}
                    {predictMutation.data?.message}
                  </Badge>
                  <CardTitle className="text-gray-500 font-medium text-lg">Predicted Yield</CardTitle>
                  <div className="text-6xl md:text-7xl font-extrabold text-gray-900 mt-2 mb-1 tracking-tight">
                    {predictMutation.data?.predictedYield.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    <span className="text-3xl font-medium text-gray-400 ml-2">kg</span>
                  </div>
                  <p className="text-gray-500">
                    for {predictMutation.data?.area} acres of {predictMutation.data?.crop}
                  </p>
                </CardHeader>

                <CardContent className="mt-8 space-y-8 relative z-10">
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm font-medium">
                      <span className="text-gray-600">Condition Score</span>
                      <span className="text-gray-900">{predictMutation.data?.score}/100</span>
                    </div>
                    <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${predictMutation.data?.score}%` }}
                        transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                        className={`h-full rounded-full ${
                          (predictMutation.data?.score || 0) > 75 
                            ? "bg-green-500" 
                            : (predictMutation.data?.score || 0) > 40 
                            ? "bg-yellow-500" 
                            : "bg-red-500"
                        }`}
                      />
                    </div>
                  </div>

                  <div className="bg-gray-50/50 rounded-2xl p-5 border border-gray-100">
                    <h4 className="text-sm font-semibold text-gray-900 mb-4 uppercase tracking-wider">Yield Breakdown</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600 flex items-center"><Sprout className="w-4 h-4 mr-2 text-gray-400"/> Base Yield</span>
                        <span className="font-medium">{predictMutation.data?.breakdown.baseYield.toLocaleString()} kg</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600 flex items-center"><Droplets className="w-4 h-4 mr-2 text-blue-400"/> Rainfall Impact</span>
                        <span className={`font-medium ${(predictMutation.data?.breakdown.rainfallBonus || 0) >= 0 ? "text-green-600" : "text-red-600"}`}>
                          {(predictMutation.data?.breakdown.rainfallBonus || 0) > 0 ? "+" : ""}
                          {predictMutation.data?.breakdown.rainfallBonus.toLocaleString()} kg
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600 flex items-center"><Mountain className="w-4 h-4 mr-2 text-amber-600"/> Soil Impact</span>
                        <span className={`font-medium ${(predictMutation.data?.breakdown.soilBonus || 0) >= 0 ? "text-green-600" : "text-red-600"}`}>
                          {(predictMutation.data?.breakdown.soilBonus || 0) > 0 ? "+" : ""}
                          {predictMutation.data?.breakdown.soilBonus.toLocaleString()} kg
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600 flex items-center"><Thermometer className="w-4 h-4 mr-2 text-orange-500"/> Temp Impact</span>
                        <span className={`font-medium ${(predictMutation.data?.breakdown.temperatureBonus || 0) >= 0 ? "text-green-600" : "text-red-600"}`}>
                          {(predictMutation.data?.breakdown.temperatureBonus || 0) > 0 ? "+" : ""}
                          {predictMutation.data?.breakdown.temperatureBonus.toLocaleString()} kg
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="pt-4 pb-8 relative z-10">
                  <Button 
                    variant="outline" 
                    onClick={handleReset}
                    className="w-full h-12 rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50"
                  >
                    Try Another Field
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
