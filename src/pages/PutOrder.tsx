
import React, { useState, useEffect } from "react";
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
  const { user, profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("apollo");
  const [showCreditForm, setShowCreditForm] = useState(false);
  const [showPackageForm, setShowPackageForm] = useState(false);
  const [numberOfLeads, setNumberOfLeads] = useState(100);
  const [selectedPackage, setSelectedPackage] = useState("");

  // Fetch fresh profile data when component mounts
  useEffect(() => {
    if (refreshProfile) {
      refreshProfile();
    }
  }, [refreshProfile]);

  const packageOptions = [
    { value: "1000", label: "1,000 leads - $3.99", url: "https://skrapper.gumroad.com/l/1000leads" },
    { value: "2000", label: "2,000 leads - $4.99", url: "https://skrapper.gumroad.com/l/2000leads" },
    { value: "3000", label: "3,000 leads - $6", url: "https://skrapper.gumroad.com/l/3000leads" },
    { value: "4000", label: "4,000 leads - $8", url: "https://skrapper.gumroad.com/l/4000leads" },
    { value: "7000", label: "7,000 leads - $14", url: "https://skrapper.gumroad.com/l/7000leads" },
    { value: "8000", label: "8,000 leads - $16", url: "https://skrapper.gumroad.com/l/8kleads" },
    { value: "9000", label: "9,000 leads - $18", url: "https://skrapper.gumroad.com/l/9kleads" },
    { value: "10000", label: "10,000 leads - $20", url: "https://skrapper.gumroad.com/l/10kleads" },
    { value: "15000", label: "15,000 leads - $30", url: "https://skrapper.gumroad.com/l/15kleads" },
    { value: "20000", label: "20,000 leads - $40", url: "https://skrapper.gumroad.com/l/20kleads" },
    { value: "25000", label: "25,000 leads - $50", url: "https://skrapper.gumroad.com/l/25kleads" },
    { value: "30000", label: "30,000 leads - $60", url: "https://skrapper.gumroad.com/l/30kleads" },
    { value: "35000", label: "35,000 leads - $70", url: "https://skrapper.gumroad.com/l/35kleads" },
    { value: "40000", label: "40,000 leads - $80", url: "https://skrapper.gumroad.com/l/40kleads" },
    { value: "45000", label: "45,000 leads - $90", url: "https://skrapper.gumroad.com/l/45kleads" },
    { value: "50000", label: "50,000 leads - $100", url: "https://skrapper.gumroad.com/l/50kleads" },
    { value: "100000", label: "100,000 leads - $200", url: "https://skrapper.gumroad.com/l/100kleads" },
  ];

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
          service_type: 'apollo',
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

  const handlePackageOrderSubmit = async () => {
    if (!selectedPackage) {
      toast({
        title: "Please select a package",
        description: "You need to select a package before proceeding.",
        variant: "destructive",
      });
      return;
    }

    const selectedOption = packageOptions.find(pkg => pkg.value === selectedPackage);
    if (selectedOption) {
      // Redirect to Gumroad
      window.open(selectedOption.url, '_blank');
      
      toast({
        title: "Redirecting to payment",
        description: "You will be redirected to complete your purchase.",
      });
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
      <div className="space-y-4 sm:space-y-6 p-4 sm:p-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gradient-purple">Put Order</h1>
            <p className="text-gray-300 mt-2 text-sm sm:text-base">Generate high-quality leads from multiple data sources</p>
          </div>
          <Badge variant="secondary" className="text-purple-300 bg-purple-900/30 self-start sm:self-auto text-sm">
            Credits: {profile?.credits?.toLocaleString() || 0}
          </Badge>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 sm:grid-cols-6 bg-skrapper-cardBg border border-purple-800/30 text-xs sm:text-sm">
            <TabsTrigger value="apollo" className="data-[state=active]:bg-skrapper-accent px-2 sm:px-3">
              <Users className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-2" />
              <span className="hidden sm:inline">Apollo</span>
            </TabsTrigger>
            <TabsTrigger value="zoominfo" className="data-[state=active]:bg-skrapper-accent px-2 sm:px-3">
              <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-2" />
              <span className="hidden sm:inline">ZoomInfo</span>
            </TabsTrigger>
            <TabsTrigger value="linkedin" className="data-[state=active]:bg-skrapper-accent px-2 sm:px-3">
              <Building2 className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-2" />
              <span className="hidden sm:inline">LinkedIn</span>
            </TabsTrigger>
            <TabsTrigger value="lusha" className="data-[state=active]:bg-skrapper-accent px-2 sm:px-3">
              <Briefcase className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-2" />
              <span className="hidden sm:inline">Lusha</span>
            </TabsTrigger>
            <TabsTrigger value="crunchbase" className="data-[state=active]:bg-skrapper-accent px-2 sm:px-3">
              <Database className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-2" />
              <span className="hidden sm:inline">Crunchbase</span>
            </TabsTrigger>
            <TabsTrigger value="skrapper" className="data-[state=active]:bg-skrapper-accent px-2 sm:px-3">
              <Database className="h-3 w-3 sm:h-4 sm:w-4 sm:mr-2" />
              <span className="hidden sm:inline">Skrapper Database</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="apollo" className="mt-4 sm:mt-6">
            {!showCreditForm && !showPackageForm ? (
              <Card className="dashboard-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                    <Users className="h-4 w-4 sm:h-5 sm:w-5 text-skrapper-accent" />
                    Apollo Leads
                  </CardTitle>
                  <CardDescription className="text-sm sm:text-base">
                    Generate targeted leads using Apollo's comprehensive database
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-6">
                    <Label className="text-sm sm:text-base font-semibold mb-4 block">Choose Order Method</Label>
                    <div className="grid grid-cols-1 gap-4">
                      <Card 
                        className="cursor-pointer transition-all border-purple-500 bg-purple-900/20"
                        onClick={() => setShowCreditForm(true)}
                      >
                        <CardContent className="p-3 sm:p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full border-2 bg-purple-500 border-purple-500 flex-shrink-0" />
                            <div className="min-w-0 flex-1">
                              <h3 className="font-semibold text-purple-300 text-sm sm:text-base">Credit Based</h3>
                              <p className="text-xs sm:text-sm text-gray-400">Use your prepaid credits to get leads on demand</p>
                              <p className="text-xs sm:text-sm text-purple-300 mt-1">{profile?.credits?.toLocaleString() || 0} Credits Available</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card 
                        className="cursor-pointer transition-all border-green-500 bg-green-900/20"
                        onClick={() => setShowPackageForm(true)}
                      >
                        <CardContent className="p-3 sm:p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full border-2 bg-green-500 border-green-500 flex-shrink-0" />
                            <div className="min-w-0 flex-1">
                              <h3 className="font-semibold text-green-300 text-sm sm:text-base">Pay As You Go</h3>
                              <p className="text-xs sm:text-sm text-gray-400">Choose from a variety of packages with different lead counts</p>
                              <p className="text-xs sm:text-sm text-green-300 mt-1">One-time payment</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Button 
                      className="w-full glowing-button text-sm sm:text-base" 
                      onClick={() => setShowCreditForm(true)}
                    >
                      <Zap className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      Continue with Credits
                    </Button>
                    <Button 
                      className="w-full bg-green-600 hover:bg-green-700 text-sm sm:text-base" 
                      onClick={() => setShowPackageForm(true)}
                    >
                      <Database className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                      Choose Package
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : showCreditForm ? (
              <Card className="dashboard-card">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setShowCreditForm(false)}
                      className="p-1"
                    >
                      <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                    <div>
                      <CardTitle className="text-lg sm:text-xl">Credit Based Order</CardTitle>
                      <CardDescription className="text-sm sm:text-base">Use your prepaid credits</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-6">
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-purple-900/20 rounded-lg border border-purple-800/30">
                    <span className="text-base sm:text-lg font-medium">Available Credits</span>
                    <span className="text-xl sm:text-2xl font-bold text-purple-300">{profile?.credits?.toLocaleString() || 0}</span>
                  </div>

                  <div>
                    <Label htmlFor="leads-input" className="text-sm sm:text-base font-semibold mb-3 block">Number of Leads</Label>
                    <Input
                      id="leads-input"
                      type="number"
                      value={numberOfLeads}
                      onChange={(e) => setNumberOfLeads(parseInt(e.target.value) || 100)}
                      min="10"
                      max={profile?.credits || 0}
                      placeholder="Enter number of leads"
                      className="text-base sm:text-lg p-3 sm:p-4"
                    />
                  </div>

                  <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-3 sm:p-4 flex items-start gap-3">
                    <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-amber-400 mt-0.5 flex-shrink-0" />
                    <p className="text-amber-200 text-xs sm:text-sm">
                      Please ensure you enter the correct number of leads. Once processed, this order cannot be modified.
                    </p>
                  </div>

                  <Button 
                    className="w-full glowing-button text-base sm:text-lg py-4 sm:py-6" 
                    onClick={handleCreditOrderSubmit}
                    disabled={loading || numberOfLeads > (profile?.credits || 0) || numberOfLeads < 10}
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white mr-2"></div>
                        Placing Order...
                      </>
                    ) : (
                      'Place Order'
                    )}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="dashboard-card">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setShowPackageForm(false)}
                      className="p-1"
                    >
                      <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4" />
                    </Button>
                    <div>
                      <CardTitle className="text-lg sm:text-xl">Package Based Order</CardTitle>
                      <CardDescription className="text-sm sm:text-base">Choose from our pre-built packages</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-6">
                  <div>
                    <Label htmlFor="package-select" className="text-sm sm:text-base font-semibold mb-3 block">Select Package</Label>
                    <Select value={selectedPackage} onValueChange={setSelectedPackage}>
                      <SelectTrigger className="text-base sm:text-lg p-3 sm:p-4">
                        <SelectValue placeholder="Choose a package" />
                      </SelectTrigger>
                      <SelectContent className="bg-skrapper-cardBg border-[#2a2a4a] text-white max-h-60">
                        {packageOptions.map((pkg) => (
                          <SelectItem key={pkg.value} value={pkg.value} className="text-sm sm:text-base hover:bg-skrapper-darkPurple">
                            {pkg.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="bg-blue-900/20 border border-blue-700/50 rounded-lg p-3 sm:p-4 flex items-start gap-3">
                    <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                    <p className="text-blue-200 text-xs sm:text-sm">
                      You will be redirected to Gumroad to complete your purchase securely.
                    </p>
                  </div>

                  <Button 
                    className="w-full bg-green-600 hover:bg-green-700 text-base sm:text-lg py-4 sm:py-6" 
                    onClick={handlePackageOrderSubmit}
                    disabled={!selectedPackage}
                  >
                    <Database className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    Proceed to Payment
                  </Button>
                </CardContent>
              </Card>
            )}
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

          <TabsContent value="skrapper" className="mt-6">
            <ComingSoonTab 
              title="Skrapper Database" 
              description="Our comprehensive lead database platform coming soon!"
            />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default PutOrder;
