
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
  const [showCreditForm, setShowCreditForm] = useState(false);
  const [numberOfLeads, setNumberOfLeads] = useState(100);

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
          service_type: 'apollo-leads',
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
            <TabsTrigger value="skrapper" className="data-[state=active]:bg-skrapper-accent">
              <Database className="h-4 w-4 mr-2" />
              Skrapper Database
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
                        className="cursor-pointer transition-all border-purple-500 bg-purple-900/20"
                        onClick={() => setShowCreditForm(true)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-4 h-4 rounded-full border-2 bg-purple-500 border-purple-500" />
                            <div>
                              <h3 className="font-semibold text-purple-300">Credit Based</h3>
                              <p className="text-sm text-gray-400">Use your prepaid credits to get leads on demand</p>
                              <p className="text-sm text-purple-300 mt-1">{profile?.credits?.toLocaleString() || 0} Credits Available</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="cursor-pointer transition-all border-gray-600 relative">
                        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-10 rounded-xl flex items-center justify-center">
                          <div className="text-center">
                            <div className="relative">
                              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 blur-lg animate-pulse opacity-80 rounded-lg"></div>
                              <div className="relative z-10 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-lg">
                                Coming Soon
                              </div>
                            </div>
                          </div>
                        </div>
                        <CardContent className="p-4 opacity-30">
                          <div className="flex items-center gap-3">
                            <div className="w-4 h-4 rounded-full border-2 border-gray-400" />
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

                  <Button 
                    className="w-full glowing-button" 
                    onClick={() => setShowCreditForm(true)}
                  >
                    <Zap className="h-4 w-4 mr-2" />
                    Continue with Credits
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
