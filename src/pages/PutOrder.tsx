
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
import { Database, Users, Building2, Briefcase, TrendingUp, Zap, ArrowLeft, AlertTriangle } from "lucide-react";

const PutOrder = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("apollo");
  const [orderMethod, setOrderMethod] = useState<"credit" | "package">("credit");
  const [showCreditForm, setShowCreditForm] = useState(false);
  const [numberOfLeads, setNumberOfLeads] = useState(100);
  
  // Form states for Skrapper Database
  const [skrapperForm, setSkrapperForm] = useState({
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

  const handleSkrapperSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to place an order.",
        variant: "destructive",
      });
      return;
    }

    if (!profile?.credits || profile.credits < skrapperForm.numberOfLeads) {
      toast({
        title: "Insufficient credits",
        description: "You don't have enough credits to place this order.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          service_type: 'skrapper-database',
          package_size: skrapperForm.numberOfLeads,
          status: 'pending',
          payment_confirmed: true,
          gumroad_link: '',
          notes: `Skrapper Database Order - Keywords: ${skrapperForm.keywords}, Location: ${skrapperForm.location}, Job Titles: ${skrapperForm.jobTitles}, Industries: ${skrapperForm.industries}, Company Size: ${skrapperForm.companySize}, Additional Filters: ${skrapperForm.additionalFilters}`
        });

      if (error) throw error;

      // Deduct credits
      const { error: creditError } = await supabase.rpc('deduct_credits', {
        p_user_id: user.id,
        p_credit_amount: skrapperForm.numberOfLeads
      });

      if (creditError) throw creditError;

      toast({
        title: "Order placed successfully!",
        description: "Your Skrapper Database order has been submitted and is being processed.",
      });

      // Reset form
      setSkrapperForm({
        keywords: "",
        location: "",
        jobTitles: "",
        industries: "",
        companySize: "",
        additionalFilters: "",
        numberOfLeads: 100
      });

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

  const handleCreditOrderSubmit = async () => {
    if (!user) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to place an order.",
        variant: "destructive",
      });
      return;
    }

    if (!profile?.credits || profile.credits < numberOfLeads) {
      toast({
        title: "Insufficient credits",
        description: "You don't have enough credits to place this order.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          service_type: 'apollo-leads-credit',
          package_size: numberOfLeads,
          status: 'pending',
          payment_confirmed: true,
          gumroad_link: '',
          notes: `Apollo Credit Order - ${numberOfLeads} leads`
        });

      if (error) throw error;

      // Deduct credits
      const { error: creditError } = await supabase.rpc('deduct_credits', {
        p_user_id: user.id,
        p_credit_amount: numberOfLeads
      });

      if (creditError) throw creditError;

      toast({
        title: "Order placed successfully!",
        description: "Your Apollo order has been submitted and is being processed.",
      });

      setShowCreditForm(false);
      setNumberOfLeads(100);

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
          <TabsList className="grid w-full grid-cols-6 bg-skrapper-cardBg border border-purple-800/30">
            <TabsTrigger value="apollo" className="data-[state=active]:bg-skrapper-accent">
              <Users className="h-4 w-4 mr-2" />
              Apollo
            </TabsTrigger>
            <TabsTrigger value="skrapper" className="data-[state=active]:bg-skrapper-accent">
              <Database className="h-4 w-4 mr-2" />
              Skrapper Database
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
            {!showCreditForm ? (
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

                  {orderMethod === 'credit' ? (
                    <Button 
                      className="w-full glowing-button" 
                      onClick={() => setShowCreditForm(true)}
                    >
                      <Zap className="h-4 w-4 mr-2" />
                      Continue with Credits
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <div>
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

                      <div className="flex items-center justify-between p-4 bg-purple-900/20 rounded-lg border border-purple-800/30">
                        <div>
                          <p className="font-medium">Order Summary</p>
                          <p className="text-sm text-gray-300">
                            {selectedPackage ? 
                              `${packages.find(pkg => `${pkg.leads}-${pkg.price}` === selectedPackage)?.leads.toLocaleString()} leads for $${packages.find(pkg => `${pkg.leads}-${pkg.price}` === selectedPackage)?.price}` 
                              : 'Select a package'
                            }
                          </p>
                        </div>
                        <Badge variant="outline" className="text-purple-300 border-purple-400">
                          {selectedPackage ? 
                            `Cost: $${packages.find(pkg => `${pkg.leads}-${pkg.price}` === selectedPackage)?.price}` : 
                            'Select package'
                          }
                        </Badge>
                      </div>

                      <div className="relative">
                        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-10 rounded-xl flex items-center justify-center">
                          <div className="text-center">
                            <div className="relative">
                              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 blur-lg animate-pulse opacity-80 rounded-lg"></div>
                              <div className="relative z-10 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 text-white px-6 py-3 rounded-lg font-bold text-xl shadow-lg">
                                Coming Soon
                              </div>
                            </div>
                            <p className="text-white/80 mt-3 font-medium">Package orders will be available soon!</p>
                          </div>
                        </div>
                        <Button disabled className="w-full">
                          Place Order
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="dashboard-card">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setShowCreditForm(false)}
                      className="p-1"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                      <CardTitle>Credit Based Order</CardTitle>
                      <CardDescription>Use your prepaid credits</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-purple-900/20 rounded-lg border border-purple-800/30">
                    <span className="text-lg font-medium">Available Credits</span>
                    <span className="text-2xl font-bold text-purple-300">{profile?.credits?.toLocaleString() || 0}</span>
                  </div>

                  <div>
                    <Label htmlFor="leads-input" className="text-base font-semibold mb-3 block">Number of Leads</Label>
                    <Input
                      id="leads-input"
                      type="number"
                      value={numberOfLeads}
                      onChange={(e) => setNumberOfLeads(parseInt(e.target.value) || 100)}
                      min="10"
                      max={profile?.credits || 0}
                      placeholder="Enter number of leads"
                      className="text-lg p-4"
                    />
                  </div>

                  <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-4 flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-amber-400 mt-0.5 flex-shrink-0" />
                    <p className="text-amber-200 text-sm">
                      Please ensure you enter the correct number of leads. Once processed, this order cannot be modified.
                    </p>
                  </div>

                  <Button 
                    className="w-full glowing-button text-lg py-6" 
                    onClick={handleCreditOrderSubmit}
                    disabled={loading || numberOfLeads > (profile?.credits || 0) || numberOfLeads < 10}
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Placing Order...
                      </>
                    ) : (
                      'Place Order'
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="skrapper" className="mt-6">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-skrapper-accent" />
                  Skrapper Database
                </CardTitle>
                <CardDescription>
                  Generate targeted leads using our comprehensive database
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSkrapperSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="keywords">Search Keywords *</Label>
                      <Input
                        id="keywords"
                        value={skrapperForm.keywords}
                        onChange={(e) => setSkrapperForm({...skrapperForm, keywords: e.target.value})}
                        placeholder="e.g., CEO, Marketing Director, Sales Manager"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        value={skrapperForm.location}
                        onChange={(e) => setSkrapperForm({...skrapperForm, location: e.target.value})}
                        placeholder="e.g., New York, USA"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="jobTitles">Job Titles</Label>
                      <Input
                        id="jobTitles"
                        value={skrapperForm.jobTitles}
                        onChange={(e) => setSkrapperForm({...skrapperForm, jobTitles: e.target.value})}
                        placeholder="e.g., Director, Manager, VP"
                      />
                    </div>
                    <div>
                      <Label htmlFor="industries">Industries</Label>
                      <Input
                        id="industries"
                        value={skrapperForm.industries}
                        onChange={(e) => setSkrapperForm({...skrapperForm, industries: e.target.value})}
                        placeholder="e.g., Technology, Healthcare, Finance"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="companySize">Company Size</Label>
                      <Input
                        id="companySize"
                        value={skrapperForm.companySize}
                        onChange={(e) => setSkrapperForm({...skrapperForm, companySize: e.target.value})}
                        placeholder="e.g., 100-500, 1000+"
                      />
                    </div>
                    <div>
                      <Label htmlFor="numberOfLeads">Number of Leads</Label>
                      <Input
                        id="numberOfLeads"
                        type="number"
                        value={skrapperForm.numberOfLeads}
                        onChange={(e) => setSkrapperForm({...skrapperForm, numberOfLeads: parseInt(e.target.value) || 100})}
                        min="10"
                        max="10000"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="additionalFilters">Additional Filters</Label>
                    <Textarea
                      id="additionalFilters"
                      value={skrapperForm.additionalFilters}
                      onChange={(e) => setSkrapperForm({...skrapperForm, additionalFilters: e.target.value})}
                      placeholder="Any specific requirements or filters you'd like to apply..."
                      className="h-20"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-purple-900/20 rounded-lg border border-purple-800/30">
                    <div>
                      <p className="font-medium">Order Summary</p>
                      <p className="text-sm text-gray-300">
                        {skrapperForm.numberOfLeads} leads × 1 credit = {skrapperForm.numberOfLeads} credits
                      </p>
                    </div>
                    <Badge variant="outline" className="text-purple-300 border-purple-400">
                      Cost: {skrapperForm.numberOfLeads} credits
                    </Badge>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full glowing-button" 
                    disabled={loading || (!profile?.credits || profile.credits < skrapperForm.numberOfLeads)}
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Placing Order...
                      </>
                    ) : (
                      <>
                        <Zap className="h-4 w-4 mr-2" />
                        Place Order ({skrapperForm.numberOfLeads} Credits)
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
