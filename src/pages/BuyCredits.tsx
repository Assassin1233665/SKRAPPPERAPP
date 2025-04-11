
import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Infinity, Clock, Award, Star, Zap, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

// Define the SubscriptionPlan type
type SubscriptionPlan = {
  id: string;
  name: string;
  description: string;
  price: number;
  lead_credits: number;
  validity_days: number;
  features: string[];
  gumroad_link: string;
  featured: boolean;
  is_custom: boolean;
  display_order: number;
};

const BuyCredits = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const fetchSubscriptionPlans = async () => {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('subscription_plans')
          .select('*')
          .order('display_order');
        
        if (error) {
          throw error;
        }
        
        setSubscriptionPlans(data || []);
      } catch (error) {
        console.error('Error fetching subscription plans:', error);
        toast({
          title: "Failed to load subscription plans",
          description: "Please try refreshing the page.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchSubscriptionPlans();
  }, [toast]);
  
  const handleBuySubscription = (gumroadLink: string) => {
    window.open(gumroadLink, "_blank", "noopener,noreferrer");
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Buy Credits</h1>
          <p className="text-gray-400 mt-1">
            Purchase lead generation credits for your account
          </p>
        </div>
        
        {/* Credit Status */}
        <Card className="bg-skrapper-cardBg border-[#2a2a4a]">
          <CardHeader className="pb-2">
            <CardTitle>Current Credit Balance</CardTitle>
            <CardDescription className="text-gray-400">
              Your available credits and expiration details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="text-sm text-gray-400">Available Credits</p>
                <p className="text-3xl font-bold text-skrapper-accent">
                  {profile?.credits?.toLocaleString() || "0"}
                </p>
              </div>
              
              {profile?.credits_expiry ? (
                <div className="space-y-1">
                  <p className="text-sm text-gray-400">Expires On</p>
                  <div className="flex items-center gap-2">
                    <Clock size={18} className="text-yellow-400" />
                    <p className="font-medium">
                      {new Date(profile?.credits_expiry).toLocaleDateString("en-US", {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center text-gray-400">
                  <p>No active credits</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        
        {/* Subscription Plans */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Subscription Plans</h2>
          
          {isLoading ? (
            <div className="flex justify-center items-center py-16">
              <Loader2 className="h-12 w-12 animate-spin text-skrapper-accent" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {subscriptionPlans.map((plan) => (
                <Card 
                  key={plan.id}
                  className="bg-gradient-to-br from-skrapper-darkPurple to-skrapper-lightPurple border-[#2a2a4a] overflow-hidden relative"
                >
                  {plan.featured && (
                    <div className="absolute top-0 right-0 p-3">
                      <Badge className="bg-skrapper-accent hover:bg-skrapper-accent flex items-center gap-1 px-3 py-1">
                        <Star size={14} className="fill-white" />
                        <span>Best Value</span>
                      </Badge>
                    </div>
                  )}
                  
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xl">{plan.name}</CardTitle>
                    <CardDescription className="text-gray-300">
                      {plan.description}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="space-y-6">
                    <div className="flex items-baseline gap-2">
                      {plan.is_custom ? (
                        <span className="text-3xl font-bold">Contact Us</span>
                      ) : (
                        <>
                          <span className="text-3xl font-bold">${plan.price}</span>
                          <span className="text-gray-300">/month</span>
                        </>
                      )}
                    </div>
                    
                    <div className="space-y-4">
                      {plan.features.map((feature, index) => {
                        const icon = 
                          feature.includes("Lead Credits") ? Infinity : 
                          feature.includes("Validity") ? Clock : 
                          feature.includes("Support") ? Award : 
                          feature.includes("Custom") ? Zap : Award;
                        
                        return (
                          <div className="flex items-center gap-3" key={index}>
                            <div className="bg-skrapper-accent/20 p-2 rounded-full">
                              {React.createElement(icon, { size: 20, className: "text-skrapper-accent" })}
                            </div>
                            <div>
                              <p className="font-medium">{feature}</p>
                              <p className="text-sm text-gray-400">
                                {feature.includes("Lead Credits") 
                                  ? "Renews monthly" 
                                  : feature.includes("Validity") 
                                  ? "Credits expire after 30 days" 
                                  : feature.includes("Support") && !feature.includes("Dedicated")
                                  ? "Priority customer service"
                                  : feature.includes("Dedicated")
                                  ? "Personal account manager"
                                  : feature.includes("Custom")
                                  ? "Based on your needs"
                                  : ""}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                    <Button 
                      onClick={() => handleBuySubscription(plan.gumroad_link)}
                      className={`w-full ${plan.featured 
                        ? "bg-skrapper-accent hover:bg-skrapper-accentHover" 
                        : "border-skrapper-accent text-skrapper-accent bg-transparent hover:bg-skrapper-accent/10"} 
                        hover:shadow-[0_0_15px_rgba(138,43,226,0.6)] hover:scale-105 transition-all duration-300 py-6 text-lg`}
                    >
                      <CreditCard className="mr-2" size={20} />
                      <span>{plan.is_custom ? "Contact Sales" : "Buy Subscription"}</span>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
        
        {/* Benefits Section */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Why Choose Credits?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-skrapper-cardBg border-[#2a2a4a]">
              <CardHeader>
                <div className="bg-skrapper-accent/20 p-3 rounded-full w-fit">
                  <CreditCard size={24} className="text-skrapper-accent" />
                </div>
                <CardTitle className="mt-4">Flexibility</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">
                  Choose exactly how many leads you need for each order, without being locked into fixed packages.
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-skrapper-cardBg border-[#2a2a4a]">
              <CardHeader>
                <div className="bg-skrapper-accent/20 p-3 rounded-full w-fit">
                  <Award size={24} className="text-skrapper-accent" />
                </div>
                <CardTitle className="mt-4">Bulk Savings</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">
                  Significantly lower cost per lead when purchasing the monthly subscription compared to individual packages.
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-skrapper-cardBg border-[#2a2a4a]">
              <CardHeader>
                <div className="bg-skrapper-accent/20 p-3 rounded-full w-fit">
                  <Clock size={24} className="text-skrapper-accent" />
                </div>
                <CardTitle className="mt-4">Convenience</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-400">
                  Place orders instantly without going through the payment process each time. Perfect for frequent users.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default BuyCredits;
