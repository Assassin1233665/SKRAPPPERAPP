

import React, { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Database, Users, Building2, Briefcase, TrendingUp, Zap } from "lucide-react";

const PutOrder = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("apollo");
  const [orderMethod, setOrderMethod] = useState<"credit" | "package">("credit");
  
  // Form states for Apollo
  const [apolloForm, setApolloForm] = useState({
    keywords: "",
    location: "",
    jobTitles: "",
    industries: "",
    companySize: "",
    additionalFilters: "",
    numberOfLeads: 100
  });

  const [selectedPackage, setSelectedPackage] = useState("");

  const packages = [
    { leads: 1000, price: 3.99 },
    { leads: 2000, price: 7.99 },
    { leads: 3000, price: 11.99 },
    { leads: 4000, price: 15.99 },
    { leads: 5000, price: 19.99 },
    { leads: 6000, price: 23.99 },
    { leads: 7000, price: 27.99 },
    { leads: 8000, price: 31.99 },
    { leads: 9000, price: 35.99 },
    { leads: 10000, price: 39.99 },
    { leads: 15000, price: 59.99 }
  ];

  const handleApolloSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to place an order.",
        variant: "destructive",
      });
      return;
    }

    if (orderMethod === "credit") {
      if (!profile?.credits || profile.credits < apolloForm.numberOfLeads) {
        toast({
          title: "Insufficient credits",
          description: "You don't have enough credits to place this order.",
          variant: "destructive",
        });
        return;
      }
    } else {
      if (!selectedPackage) {
        toast({
          title: "Please select a package",
          description: "You need to select a package to proceed.",
          variant: "destructive",
        });
        return;
      }
    }

    setLoading(true);

    try {
      if (orderMethod === "credit") {
        const { error } = await supabase
          .from('orders')
          .insert({
            user_id: user.id,
            service_type: 'apollo-leads',
            package_size: apolloForm.numberOfLeads,
            status: 'pending',
            payment_confirmed: true,
            gumroad_link: '',
            notes: `Apollo Leads Order - Keywords: ${apolloForm.keywords}, Location: ${apolloForm.location}, Job Titles: ${apolloForm.jobTitles}, Industries: ${apolloForm.industries}, Company Size: ${apolloForm.companySize}, Additional Filters: ${apolloForm.additionalFilters}`
          });

        if (error) throw error;

        // Deduct credits
        const { error: creditError } = await supabase.rpc('deduct_credits', {
          p_user_id: user.id,
          p_credit_amount: apolloForm.numberOfLeads
        });

        if (creditError) throw creditError;

        toast({
          title: "Order placed successfully!",
          description: "Your Apollo leads order has been submitted and is being processed.",
        });
      } else {
        // Handle package-based order
        const selectedPkg = packages.find(pkg => `${pkg.leads}-${pkg.price}` === selectedPackage);
        if (!selectedPkg) throw new Error("Invalid package selected");

        const { error } = await supabase
          .from('orders')
          .insert({
            user_id: user.id,
            service_type: 'apollo-leads-package',
            package_size: selectedPkg.leads,
            amount_paid: selectedPkg.price,
            status: 'pending',
            payment_confirmed: false,
            gumroad_link: '',
            notes: `Apollo Leads Package Order - ${selectedPkg.leads} leads for $${selectedPkg.price} - Keywords: ${apolloForm.keywords}, Location: ${apolloForm.location}, Job Titles: ${apolloForm.jobTitles}, Industries: ${apolloForm.industries}, Company Size: ${apolloForm.companySize}, Additional Filters: ${apolloForm.additionalFilters}`
          });

        if (error) throw error;

        toast({
          title: "Order placed successfully!",
          description: "Your package order has been submitted. Please proceed to payment.",
        });
      }

      // Reset form
      setApolloForm({
        keywords: "",
        location: "",
        jobTitles: "",
        industries: "",
        companySize: "",
        additionalFilters: "",
        numberOfLeads: 100
      });
      setSelectedPackage("");

    } catch (error: any) {
      toast({
        title: "Error placing order",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const ComingSoonTab = ({ title, description }: { title: string; description: string }) => (
    <div className="relative">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-10 rounded-xl flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 blur-lg animate-pulse opacity-80 rounded-lg"></div>
            <div className="relative z-10 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 text-white px-6 py-3 rounded-lg font-bold text-xl shadow-lg">
              Coming Soon
            </div>
          </div>
          <p className="text-white/80 mt-3 font-medium">{description}</p>
        </div>
      </div>
      <Card className="dashboard-card opacity-30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5 text-skrapper-accent" />
            {title}
          </CardTitle>
          <CardDescription>Advanced lead generation platform</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="placeholder1">Search Keywords</Label>
              <Input id="placeholder1" placeholder="e.g., CEO, Marketing Director" disabled />
            </div>
            <div>
              <Label htmlFor="placeholder2">Location</Label>
              <Input id="placeholder2" placeholder="e.g., New York, USA" disabled />
            </div>
          </div>
          <div>
            <Label htmlFor="placeholder3">Additional Filters</Label>
            <Textarea id="placeholder3" placeholder="Any specific requirements..." disabled className="h-20" />
          </div>
          <Button disabled className="w-full">
            Place Order
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gradient-purple">Put Order</h1>
            <p className="text-gray-300 mt-2">Generate high-quality leads from multiple data sources</p>
          </div>
          <Badge variant="secondary" className="text-purple-300 bg-purple-900/30">
            Credits: {profile?.credits?.toLocaleString() || 0}
          </Badge>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-skrapper-cardBg border border-purple-800/30">
            <TabsTrigger value="apollo" className="data-[state=active]:bg-skrapper-accent">
              <Users className="h-4 w-4 mr-2" />
              Apollo
            </TabsTrigger>
            <TabsTrigger value="zoominfo" className="data-[state=active]:bg-skrapper-accent">
              <TrendingUp className="h-4 w-4 mr-2" />
              ZoomInfo
            </TabsTrigger>
            <TabsTrigger value="linkedin" className="data-[state=active]:bg-skrapper-accent">
              <Building2 className="h-4 w-4 mr-2" />
              LinkedIn
            </TabsTrigger>
            <TabsTrigger value="lusha" className="data-[state=active]:bg-skrapper-accent">
              <Briefcase className="h-4 w-4 mr-2" />
              Lusha
            </TabsTrigger>
            <TabsTrigger value="crunchbase" className="data-[state=active]:bg-skrapper-accent">
              <Database className="h-4 w-4 mr-2" />
              Crunchbase
            </TabsTrigger>
          </TabsList>

          <TabsContent value="apollo" className="mt-6">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-skrapper-accent" />
                  Apollo Leads
                </CardTitle>
                <CardDescription>
                  Generate targeted leads using Apollo's comprehensive database
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Order Method Selection */}
                <div className="mb-6">
                  <Label className="text-base font-semibold mb-4 block">Choose Order Method</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card 
                      className={`cursor-pointer transition-all ${orderMethod === 'credit' ? 'border-purple-500 bg-purple-900/20' : 'border-gray-600'}`}
                      onClick={() => setOrderMethod('credit')}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-4 h-4 rounded-full border-2 ${orderMethod === 'credit' ? 'bg-purple-500 border-purple-500' : 'border-gray-400'}`} />
                          <div>
                            <h3 className="font-semibold text-purple-300">Credit Based</h3>
                            <p className="text-sm text-gray-400">Use your prepaid credits to get leads on demand</p>
                            <p className="text-sm text-purple-300 mt-1">{profile?.credits?.toLocaleString() || 0} Credits Available</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card 
                      className={`cursor-pointer transition-all ${orderMethod === 'package' ? 'border-purple-500 bg-purple-900/20' : 'border-gray-600'}`}
                      onClick={() => setOrderMethod('package')}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-4 h-4 rounded-full border-2 ${orderMethod === 'package' ? 'bg-purple-500 border-purple-500' : 'border-gray-400'}`} />
                          <div>
                            <h3 className="font-semibold text-purple-300">Pay As You Go</h3>
                            <p className="text-sm text-gray-400">Choose from a variety of packages with different lead counts</p>
                            <p className="text-sm text-purple-300 mt-1">One-time payment</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                <form onSubmit={handleApolloSubmit} className="space-y-4">
                  {orderMethod === 'package' && (
                    <div className="mb-6">
                      <Label htmlFor="package-select" className="text-base font-semibold mb-3 block">Choose Package</Label>
                      <Select value={selectedPackage} onValueChange={setSelectedPackage}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a package" />
                        </SelectTrigger>
                        <SelectContent>
                          {packages.map((pkg) => (
                            <SelectItem key={`${pkg.leads}-${pkg.price}`} value={`${pkg.leads}-${pkg.price}`}>
                              {pkg.leads.toLocaleString()} Leads - ${pkg.price}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="keywords">Search Keywords *</Label>
                      <Input
                        id="keywords"
                        value={apolloForm.keywords}
                        onChange={(e) => setApolloForm({...apolloForm, keywords: e.target.value})}
                        placeholder="e.g., CEO, Marketing Director, Sales Manager"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        value={apolloForm.location}
                        onChange={(e) => setApolloForm({...apolloForm, location: e.target.value})}
                        placeholder="e.g., New York, USA"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="jobTitles">Job Titles</Label>
                      <Input
                        id="jobTitles"
                        value={apolloForm.jobTitles}
                        onChange={(e) => setApolloForm({...apolloForm, jobTitles: e.target.value})}
                        placeholder="e.g., Director, Manager, VP"
                      />
                    </div>
                    <div>
                      <Label htmlFor="industries">Industries</Label>
                      <Input
                        id="industries"
                        value={apolloForm.industries}
                        onChange={(e) => setApolloForm({...apolloForm, industries: e.target.value})}
                        placeholder="e.g., Technology, Healthcare, Finance"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="companySize">Company Size</Label>
                      <Input
                        id="companySize"
                        value={apolloForm.companySize}
                        onChange={(e) => setApolloForm({...apolloForm, companySize: e.target.value})}
                        placeholder="e.g., 100-500, 1000+"
                      />
                    </div>
                    {orderMethod === 'credit' && (
                      <div>
                        <Label htmlFor="numberOfLeads">Number of Leads</Label>
                        <Input
                          id="numberOfLeads"
                          type="number"
                          value={apolloForm.numberOfLeads}
                          onChange={(e) => setApolloForm({...apolloForm, numberOfLeads: parseInt(e.target.value) || 100})}
                          min="10"
                          max="10000"
                          required
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="additionalFilters">Additional Filters</Label>
                    <Textarea
                      id="additionalFilters"
                      value={apolloForm.additionalFilters}
                      onChange={(e) => setApolloForm({...apolloForm, additionalFilters: e.target.value})}
                      placeholder="Any specific requirements or filters you'd like to apply..."
                      className="h-20"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-purple-900/20 rounded-lg border border-purple-800/30">
                    <div>
                      <p className="font-medium">Order Summary</p>
                      {orderMethod === 'credit' ? (
                        <p className="text-sm text-gray-300">
                          {apolloForm.numberOfLeads} leads × 1 credit = {apolloForm.numberOfLeads} credits
                        </p>
                      ) : (
                        <p className="text-sm text-gray-300">
                          {selectedPackage ? 
                            `${packages.find(pkg => `${pkg.leads}-${pkg.price}` === selectedPackage)?.leads.toLocaleString()} leads for $${packages.find(pkg => `${pkg.leads}-${pkg.price}` === selectedPackage)?.price}` 
                            : 'Select a package'
                          }
                        </p>
                      )}
                    </div>
                    <Badge variant="outline" className="text-purple-300 border-purple-400">
                      {orderMethod === 'credit' ? 
                        `Cost: ${apolloForm.numberOfLeads} credits` : 
                        selectedPackage ? 
                          `Cost: $${packages.find(pkg => `${pkg.leads}-${pkg.price}` === selectedPackage)?.price}` : 
                          'Select package'
                      }
                    </Badge>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full glowing-button" 
                    disabled={loading || (orderMethod === 'credit' && (!profile?.credits || profile.credits < apolloForm.numberOfLeads)) || (orderMethod === 'package' && !selectedPackage)}
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Placing Order...
                      </>
                    ) : (
                      <>
                        <Zap className="h-4 w-4 mr-2" />
                        {orderMethod === 'credit' ? 
                          `Place Order (${apolloForm.numberOfLeads} Credits)` : 
                          'Place Order'
                        }
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="zoominfo" className="mt-6">
            <ComingSoonTab 
              title="ZoomInfo" 
              description="Advanced B2B contact and company intelligence platform coming soon!"
            />
          </TabsContent>

          <TabsContent value="linkedin" className="mt-6">
            <ComingSoonTab 
              title="LinkedIn Sales Navigator" 
              description="Professional networking and lead generation through LinkedIn coming soon!"
            />
          </TabsContent>

          <TabsContent value="lusha" className="mt-6">
            <ComingSoonTab 
              title="Lusha" 
              description="Contact enrichment and lead generation platform coming soon!"
            />
          </TabsContent>

          <TabsContent value="crunchbase" className="mt-6">
            <ComingSoonTab 
              title="Crunchbase" 
              description="Startup and company data intelligence platform coming soon!"
            />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default PutOrder;

