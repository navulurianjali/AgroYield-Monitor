import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { User, MapPin, Phone, Check } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { storage, Profile as ProfileType } from "@/lib/storage";

const profileSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().optional(),
  state: z.string().min(2, "State is required"),
  district: z.string().min(2, "District is required"),
  village: z.string().min(2, "Village is required"),
  lang: z.string()
});

export default function Profile() {
  const { toast } = useToast();
  const [saved, setSaved] = useState(false);

  const form = useForm<ProfileType>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      phone: "",
      state: "",
      district: "",
      village: "",
      lang: "en"
    }
  });

  useEffect(() => {
    const p = storage.getProfile();
    if (p) {
      form.reset(p);
    }
  }, [form]);

  const onSubmit = (data: ProfileType) => {
    storage.setProfile(data);
    storage.setLang(data.lang); // sync lang
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    toast({ title: "Profile saved successfully" });
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-6 md:px-8 space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-primary/10 p-3 rounded-full"><User className="w-6 h-6 text-primary" /></div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Farmer Profile</h1>
          <p className="text-sm text-muted-foreground">Manage your personal details and location</p>
        </div>
      </div>

      <Card className="bg-white border-border shadow-sm">
        <CardContent className="p-6 md:p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input className="bg-background" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number (Optional)</FormLabel>
                    <FormControl><Input type="tel" className="bg-background" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="state" render={({ field }) => (
                  <FormItem>
                    <FormLabel>State</FormLabel>
                    <FormControl><Input className="bg-background" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="district" render={({ field }) => (
                  <FormItem>
                    <FormLabel>District</FormLabel>
                    <FormControl><Input className="bg-background" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="village" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Village</FormLabel>
                    <FormControl><Input className="bg-background" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <Button type="submit" className="w-full md:w-auto h-12 px-8">
                {saved ? <><Check className="w-4 h-4 mr-2" /> Saved</> : "Save Profile"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
