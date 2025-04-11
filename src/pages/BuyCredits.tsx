import React from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Infinity, Clock, Award, Star, Zap } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const BuyCredits = () => {
  const { user, profile } = useAuth();
  
  const handleBuyStandardPackage = () => {
    window.open("https://skrapper.gumroad.com/l/leadsmonthly", "_blank", "noopener,noreferrer");
  };
  
  const handleBuySubscription = () => {
    window.open("https://skrapper.gumroad.com/l/monthly", "_blank", "noopener,noreferrer");
  };

  const handleBuyPremiumPackage = () => {
    window.open("https://skrapper.gumroad.com/l/premium", "_blank", "noopener,noreferrer");
  };

  const handleBuyCustomPackage = () => {
    window.open("https://skrapper.gumroad.com/l/custom", "_blank", "noopener,noreferrer");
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
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Standard Plan */}
            <Card className="bg-gradient-to-br from-skrapper-darkPurple to-skrapper-lightPurple border-[#2a2a4a] overflow-hidden relative">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Standard</CardTitle>
                <CardDescription className="text-gray-300">
                  For small teams and startups
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">$500</span>
                  <span className="text-gray-300">/month</span>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-skrapper-accent/20 p-2 rounded-full">
                      <Infinity size={20} className="text-skrapper-accent" />
                    </div>
                    <div>
                      <p className="font-medium">700K Lead Credits</p>
                      <p className="text-sm text-gray-400">Renews monthly</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="bg-skrapper-accent/20 p-2 rounded-full">
                      <Clock size={20} className="text-skrapper-accent" />
                    </div>
                    <div>
                      <p className="font-medium">30-Day Validity</p>
                      <p className="text-sm text-gray-400">Credits expire after 30 days</p>
                    </div>
                  </div>
                </div>
                
                <Button 
                  onClick={handleBuyStandardPackage}
                  className="w-full border-skrapper-accent text-skrapper-accent bg-transparent hover:bg-skrapper-accent/10 hover:shadow-[0_0_15px_rgba(138,43,226,0.6)] hover:scale-105 transition-all duration-300 py-6 text-lg"
                >
                  <CreditCard className="mr-2" size={20} />
                  <span>Buy Subscription</span>
                </Button>
              </CardContent>
            </Card>
            
            {/* Premium Plan */}
            <Card className="bg-gradient-to-br from-skrapper-darkPurple to-skrapper-lightPurple border-[#2a2a4a] overflow-hidden relative">
              <div className="absolute top-0 right-0 p-3">
                <Badge className="bg-skrapper-accent hover:bg-skrapper-accent flex items-center gap-1 px-3 py-1">
                  <Star size={14} className="fill-white" />
                  <span>Best Value</span>
                </Badge>
              </div>
              
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Premium</CardTitle>
                <CardDescription className="text-gray-300">
                  Most popular choice
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">$750</span>
                  <span className="text-gray-300">/month</span>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-skrapper-accent/20 p-2 rounded-full">
                      <Infinity size={20} className="text-skrapper-accent" />
                    </div>
                    <div>
                      <p className="font-medium">1M Lead Credits</p>
                      <p className="text-sm text-gray-400">Renews monthly</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="bg-skrapper-accent/20 p-2 rounded-full">
                      <Clock size={20} className="text-skrapper-accent" />
                    </div>
                    <div>
                      <p className="font-medium">30-Day Validity</p>
                      <p className="text-sm text-gray-400">Credits expire after 30 days</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="bg-skrapper-accent/20 p-2 rounded-full">
                      <Award size={20} className="text-skrapper-accent" />
                    </div>
                    <div>
                      <p className="font-medium">Premium Support</p>
                      <p className="text-sm text-gray-400">Priority customer service</p>
                    </div>
                  </div>
                </div>
                
                <Button 
                  onClick={handleBuySubscription}
                  className="w-full bg-skrapper-accent hover:bg-skrapper-accentHover hover:shadow-[0_0_15px_rgba(138,43,226,0.8)] hover:scale-105 transition-all duration-300 py-6 text-lg"
                >
                  <CreditCard className="mr-2" size={20} />
                  <span>Buy Subscription</span>
                </Button>
              </CardContent>
            </Card>
            
            {/* Enterprise Plan */}
            <Card className="bg-gradient-to-br from-skrapper-darkPurple to-skrapper-lightPurple border-[#2a2a4a] overflow-hidden relative">              
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Enterprise</CardTitle>
                <CardDescription className="text-gray-300">
                  For larger businesses
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">$1000</span>
                  <span className="text-gray-300">/month</span>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-skrapper-accent/20 p-2 rounded-full">
                      <Infinity size={20} className="text-skrapper-accent" />
                    </div>
                    <div>
                      <p className="font-medium">5M Lead Credits</p>
                      <p className="text-sm text-gray-400">Renews monthly</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="bg-skrapper-accent/20 p-2 rounded-full">
                      <Clock size={20} className="text-skrapper-accent" />
                    </div>
                    <div>
                      <p className="font-medium">30-Day Validity</p>
                      <p className="text-sm text-gray-400">Credits expire after 30 days</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="bg-skrapper-accent/20 p-2 rounded-full">
                      <Award size={20} className="text-skrapper-accent" />
                    </div>
                    <div>
                      <p className="font-medium">Premium Support</p>
                      <p className="text-sm text-gray-400">Priority customer service</p>
                    </div>
                  </div>
                </div>
                
                <Button 
                  onClick={handleBuyPremiumPackage}
                  className="w-full border-skrapper-accent text-skrapper-accent bg-transparent hover:bg-skrapper-accent/10 hover:shadow-[0_0_15px_rgba(138,43,226,0.6)] hover:scale-105 transition-all duration-300 py-6 text-lg"
                >
                  <CreditCard className="mr-2" size={20} />
                  <span>Buy Subscription</span>
                </Button>
              </CardContent>
            </Card>
            
            {/* Custom Plan */}
            <Card className="bg-gradient-to-br from-skrapper-darkPurple to-skrapper-lightPurple border-[#2a2a4a] overflow-hidden relative">              
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">Custom</CardTitle>
                <CardDescription className="text-gray-300">
                  Tailored to your needs
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold">Contact Us</span>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-skrapper-accent/20 p-2 rounded-full">
                      <Zap size={20} className="text-skrapper-accent" />
                    </div>
                    <div>
                      <p className="font-medium">Custom Lead Volume</p>
                      <p className="text-sm text-gray-400">Based on your needs</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="bg-skrapper-accent/20 p-2 rounded-full">
                      <Award size={20} className="text-skrapper-accent" />
                    </div>
                    <div>
                      <p className="font-medium">Dedicated Support</p>
                      <p className="text-sm text-gray-400">Personal account manager</p>
                    </div>
                  </div>
                </div>
                
                <Button 
                  onClick={handleBuyCustomPackage}
                  className="w-full border-skrapper-accent text-skrapper-accent bg-transparent hover:bg-skrapper-accent/10 hover:shadow-[0_0_15px_rgba(138,43,226,0.6)] hover:scale-105 transition-all duration-300 py-6 text-lg"
                >
                  <CreditCard className="mr-2" size={20} />
                  <span>Contact Sales</span>
                </Button>
              </CardContent>
            </Card>
          </div>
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
