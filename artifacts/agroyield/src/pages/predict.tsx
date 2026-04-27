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
import { storage } from "@/lib/storage";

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
          storage.addHistory({
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            input: data,
            output: res
          });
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

  return (
    <div className="w-full max-w-3xl mx-auto p-4 md:p-8 space-y-6">
      <div className="flex items-center mb-2">
        <Link href="/">
          <Button variant="ghost" className="text-muted-foreground hover:text-foreground -ml-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </Link>
      </div>

      <Card className="border-border shadow-sm rounded-3xl overflow-hidden bg-white">
        <CardHeader className="pb-6 pt-8 px-6 md:px-8 bg-muted/30 border-b border-border">
          <CardTitle className="text-2xl font-bold text-foreground flex items-center">
            <Sprout className="w-6 h-6 mr-2 text-primary" />
            Field Conditions
          </CardTitle>
          <CardDescription className="text-muted-foreground text-base">
            Enter the parameters of your field to run the prediction model.
          </CardDescription>
        </CardHeader>
        
        <CardContent className="px-6 md:px-8 py-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="crop"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center text-foreground font-semibold">
                        Target Crop
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background border-border h-12 rounded-xl text-base shadow-sm">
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

                <FormField
                  control={form.control}
                  name="area"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center text-foreground font-semibold">
                        Area (Acres)
                      </FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" className="bg-background border-border h-12 rounded-xl text-base shadow-sm" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="soilType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center text-foreground font-semibold">
                        Soil Type
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background border-border h-12 rounded-xl text-base shadow-sm">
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

                <FormField
                  control={form.control}
                  name="rainfall"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center text-foreground font-semibold">
                        Rainfall (mm)
                      </FormLabel>
                      <FormControl>
                        <Input type="number" className="bg-background border-border h-12 rounded-xl text-base shadow-sm" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="sm:col-span-2">
                  <FormField
                    control={form.control}
                    name="temperature"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center text-foreground font-semibold">
                          Temperature (°C)
                        </FormLabel>
                        <FormControl>
                          <Input type="number" step="0.1" className="bg-background border-border h-12 rounded-xl text-base shadow-sm" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="pt-6">
                <Button 
                  type="submit" 
                  className="w-full h-14 text-lg rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-md"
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
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
