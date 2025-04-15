import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Infinity, Clock, Award, Star, Zap, Loader2, AlertCircle, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase, createPendingSubscription, rejectPendingSubscription } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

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

type PendingSubscription = {
  id: string;
  plan_id: string;
  plan_name: string;
  status: "pending" | "active" | "rejected";
  created_at: string;
};

const BuyCredits = () => {
  const { user, profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  const [pendingSubscription, setPendingSubscription] = useState<PendingSubscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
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
    
    const fetchPendingSubscription = async () => {
      if (!user) return;
      
      try {
        if (profile?.subscription_active) {
          await rejectPendingSubscription(user.id);
          setPendingSubscription(null);
          return;
        }
        
        const { data, error } = await supabase
          .from('subscription_history')
          .select('*, subscription_plans(name)')
          .eq('user_id', user.id)
          .eq('status', 'pending')
          .order('created_at', { ascending: false })
          .limit(1);
        
        if (error) throw error;
        
        if (data && data.length > 0) {
          setPendingSubscription({
            id: data[0].id,
            plan_id: data[0].plan_id,
            plan_name: data[0].subscription_plans.name,
            status: 'pending',
            created_at: data[0].created_at
          });
        } else {
          setPendingSubscription(null);
        }
      } catch (error) {
        console.error('Error fetching pending subscription:', error);
      }
    };
    
    fetchSubscriptionPlans();
    fetchPendingSubscription();
  }, [toast, user, profile?.subscription_active]);

  useEffect(() => {
    if (!isLoading && subscriptionPlans.length === 0) {
      setSubscriptionPlans([
        {
          id: "1",
          name: "1M Monthly Credits",
          description: "Most popular choice",
          price: 550,
          lead_credits: 1000000,
          validity_days: 30,
          features: ["1M Lead Credits", "30-Day Validity", "Premium Support"],
          gumroad_link: "https://skrapper.gumroad.com/l/1Mmonthly",
          featured: true,
          is_custom: false,
          display_order: 1
        },
        {
          id: "2",
          name: "5M Monthly Credits",
          description: "For larger businesses",
          price: 1200,
          lead_credits: 5000000,
          validity_days: 30,
          features: ["5M Lead Credits", "30-Day Validity", "Premium Support"],
          gumroad_link: "https://skrapper.gumroad.com/l/5mmonthly",
          featured: false,
          is_custom: false,
          display_order: 2
        },
        {
          id: "3",
          name: "8M Monthly Credits",
          description: "Enterprise solution",
          price: 1650,
          lead_credits: 8000000,
          validity_days: 30,
          features: ["8M Lead Credits", "30-Day Validity", "Premium Support"],
          gumroad_link: "https://skrapper.gumroad.com/l/8mmonthly",
          featured: false,
          is_custom: false,
          display_order: 3
        },
        {
          id: "4",
          name: "Custom Plan",
          description: "Tailored to your needs",
          price: 0,
          lead_credits: 0,
          validity_days: 30,
          features: ["Custom Lead Volume", "Dedicated Support"],
          gumroad_link: "",
          featured: false,
          is_custom: true,
          display_order: 4
        }
      ]);
    }
  }, [isLoading, subscriptionPlans]);
  
  const handleBuySubscription = async (plan: SubscriptionPlan) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to purchase a subscription.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }
    
    if (profile?.subscription_active) {
      toast({
        title: "Subscription already active",
        description: "You already have an active subscription. It will need to expire before purchasing a new one.",
        variant: "destructive",
      });
      return;
    }
    
    if (pendingSubscription) {
      toast({
        title: "Pending subscription exists",
        description: "You already have a pending subscription. Please wait for it to be processed or contact support.",
        variant: "destructive",
      });
      return;
    }
    
    setIsProcessing(true);
    
    try {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + plan.validity_days);
      
      if (plan.is_custom) {
        window.location.href = "mailto:support@skrapper.co?subject=Custom Subscription Plan Request&body=Hello, I'm interested in discussing a custom subscription plan for Skrapper.";
        setIsProcessing(false);
        return;
      }
      
      const { error } = await createPendingSubscription(
        user.id,
        plan.id,
        expiryDate.toISOString()
      );
      
      if (error) {
        console.error("Edge function error:", error);
        throw error;
      }
      
      const gumroadLink = plan.gumroad_link.startsWith('http') 
        ? plan.gumroad_link 
        : `https://${plan.gumroad_link}`;
      
      window.open(gumroadLink, "_blank", "noopener,noreferrer");
      
      toast({
        title: "Subscription initiated",
        description: "Your subscription will be activated after payment confirmation.",
      });
      
      await fetchPendingSubscription();
      
    } catch (error: any) {
      console.error('Error creating subscription:', error);
      toast({
        title: "Failed to create subscription",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  const fetchPendingSubscription = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('subscription_history')
        .select('*, subscription_plans(name)')
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(1);
      
      if (error) throw error;
      
      if (data && data.length > 0) {
        setPendingSubscription({
          id: data[0].id,
          plan_id: data[0].plan_id,
          plan_name: data[0].subscription_plans.name,
          status: 'pending',
          created_at: data[0].created_at
        });
      } else {
        setPendingSubscription(null);
      }
    } catch (error) {
      console.error('Error fetching pending subscription:', error);
    }
  };
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  if (profile?.subscription_active) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Active Subscription</h1>
            <p className="text-gray-400 mt-1">
              You already have an active subscription
            </p>
          </div>
          
          <Card className="bg-skrapper-cardBg border-[#2a2a4a]">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>Subscription Status</CardTitle>
                  <CardDescription className="text-gray-400">
                    Your current subscription details
                  </CardDescription>
                </div>
                <Badge className="bg-green-600 hover:bg-green-700 px-3 py-1.5">
                  <div className="flex items-center gap-1">
                    <Star size={14} />
                    <span>Active</span>
                  </div>
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-400">Start Date</p>
                    <p className="font-medium">
                      {profile?.subscription_start ? formatDate(profile.subscription_start) : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">End Date</p>
                    <p className="font-medium">
                      {profile?.subscription_end ? formatDate(profile.subscription_end) : '-'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Available Credits</p>
                    <p className="font-medium text-skrapper-accent">
                      {profile?.credits?.toLocaleString() || "0"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Credits Expiry</p>
                    <p className="font-medium">
                      {profile?.credits_expiry ? formatDate(profile.credits_expiry) : '-'}
                    </p>
                  </div>
                </div>
                
                <div className="flex justify-center mt-6">
                  <Button 
                    onClick={() => navigate("/dashboard")}
                    className="bg-skrapper-accent hover:bg-skrapper-accentHover"
                  >
                    Back to Dashboard
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Buy Credits</h1>
          <p className="text-gray-400 mt-1">
            Purchase lead generation credits for your account
          </p>
        </div>
        
        {pendingSubscription && (
          <Card className="bg-amber-900/30 border-amber-600/50">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-amber-300">Pending Subscription</CardTitle>
                  <CardDescription className="text-amber-200/80">
                    Your subscription is being processed
                  </CardDescription>
                </div>
                <Badge variant="outline" className="bg-amber-600 text-white hover:bg-amber-700 px-3 py-1.5 border-amber-500">
                  <div className="flex items-center gap-1">
                    <Clock size={14} />
                    <span>Pending</span>
                  </div>
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mt-2 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-amber-200/80">Plan</p>
                    <p className="font-medium text-amber-100">
                      {pendingSubscription.plan_name}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-amber-200/80">Requested On</p>
                    <p className="font-medium text-amber-100">
                      {formatDate(pendingSubscription.created_at)}
                    </p>
                  </div>
                </div>
                
                <div className="bg-amber-800/30 p-4 rounded-md border border-amber-700/50 flex items-start gap-3">
                  <AlertCircle size={20} className="text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-amber-100 text-sm">
                      Your subscription is pending payment verification. Once confirmed, your credits will be available on your dashboard.
                    </p>
                    <p className="text-amber-200/80 text-sm mt-1">
                      If you've already completed payment and it's been more than 24 hours, please contact support.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        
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
                      {formatDate(profile.credits_expiry)}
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
                  className={`bg-gradient-to-br from-skrapper-darkPurple to-skrapper-lightPurple border-[#2a2a4a] overflow-hidden relative ${pendingSubscription ? 'opacity-60 pointer-events-none' : ''} flex flex-col`}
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
                  
                  <CardContent className="space-y-6 flex-1">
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
                    
                    <div className="space-y-4 flex-1">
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
                                  ? "Credits for lead generation" 
                                  : feature.includes("Validity") 
                                  ? "Credits expire after validity period" 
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
                    
                    <div className="mt-auto">
                      <Button 
                        onClick={() => handleBuySubscription(plan)}
                        disabled={isProcessing || !!pendingSubscription}
                        className={`w-full ${plan.featured 
                          ? "bg-skrapper-accent hover:bg-skrapper-accentHover" 
                          : "border-skrapper-accent text-skrapper-accent bg-transparent hover:bg-skrapper-accent/10"} 
                          hover:shadow-[0_0_15px_rgba(138,43,226,0.6)] hover:scale-105 transition-all duration-300 py-6 text-lg`}
                        variant={plan.featured ? "default" : "outline"}
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="mr-2 animate-spin" />
                            <span>Processing...</span>
                          </>
                        ) : (
                          <>
                            {plan.is_custom ? (
                              <>
                                <Mail className="mr-2" size={20} />
                                <span>Contact Sales</span>
                              </>
                            ) : (
                              <>
                                <CreditCard className="mr-2" size={20} />
                                <span>Buy Subscription</span>
                              </>
                            )}
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
        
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
