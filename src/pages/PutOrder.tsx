
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import TermsAndConditionsModal from "@/components/TermsAndConditionsModal";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";
import { AlertTriangle, CreditCard, DollarSign, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

// Package options for pay-as-you-go
const packageOptions = [
  { value: "1k", label: "1,000 Leads", price: 3.99, redirectUrl: "https://skrapper.gumroad.com/l/1000leads" },
  { value: "2k", label: "2,000 Leads", price: 7.99, redirectUrl: "https://skrapper.gumroad.com/l/2000leads" },
  { value: "3k", label: "3,000 Leads", price: 11.99, redirectUrl: "https://skrapper.gumroad.com/l/3000leads" },
  { value: "4k", label: "4,000 Leads", price: 15.99, redirectUrl: "https://skrapper.gumroad.com/l/4000leads" },
  { value: "5k", label: "5,000 Leads", price: 19.99, redirectUrl: "https://skrapper.gumroad.com/l/5000leads" },
  { value: "6k", label: "6,000 Leads", price: 23.99, redirectUrl: "https://skrapper.gumroad.com/l/6000leads" },
  { value: "7k", label: "7,000 Leads", price: 27.99, redirectUrl: "https://skrapper.gumroad.com/l/7000leads" },
  { value: "8k", label: "8,000 Leads", price: 31.99, redirectUrl: "https://skrapper.gumroad.com/l/8kleads" },
  { value: "9k", label: "9,000 Leads", price: 35.99, redirectUrl: "https://skrapper.gumroad.com/l/9kleads" },
  { value: "10k", label: "10,000 Leads", price: 39.99, redirectUrl: "https://skrapper.gumroad.com/l/10kleads" },
  { value: "15k", label: "15,000 Leads", price: 59.99, redirectUrl: "https://skrapper.gumroad.com/l/15kleads" },
  { value: "20k", label: "20,000 Leads", price: 79.99, redirectUrl: "https://skrapper.gumroad.com/l/20kleads" },
  { value: "25k", label: "25,000 Leads", price: 99.99, redirectUrl: "https://skrapper.gumroad.com/l/25kleads" },
  { value: "30k", label: "30,000 Leads", price: 119.99, redirectUrl: "https://skrapper.gumroad.com/l/30kleads" },
  { value: "35k", label: "35,000 Leads", price: 139.99, redirectUrl: "https://skrapper.gumroad.com/l/35kleads" },
  { value: "40k", label: "40,000 Leads", price: 159.99, redirectUrl: "https://skrapper.gumroad.com/l/40kleads" },
  { value: "45k", label: "45,000 Leads", price: 179.99, redirectUrl: "https://skrapper.gumroad.com/l/45kleads" },
  { value: "50k", label: "50,000 Leads", price: 199.99, redirectUrl: "https://skrapper.gumroad.com/l/50kleads" },
  { value: "100k", label: "100,000 Leads", price: 399.99, redirectUrl: "https://skrapper.gumroad.com/l/100kleads" },
];

// Credit-based plan redirect URL - Updated to the exact URL from the user's image
const MONTHLY_CREDITS_URL = "https://skrapper.gumroad.com/l/leadsmonthly";

const PutOrder = () => {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [orderType, setOrderType] = useState<string | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<string>("");
  const [customLeadCount, setCustomLeadCount] = useState<string>("");
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderDetails, setPlacedOrderDetails] = useState<{ leadCount?: number, message?: string } | null>(null);
  
  // Data to pass to terms modal for order completion
  const [pendingOrderData, setPendingOrderData] = useState<any>(null);
  
  const handleOrderTypeSelect = (type: string) => {
    setOrderType(type);
    setSelectedPackage("");
    setCustomLeadCount("");
    setOrderPlaced(false);
    setPlacedOrderDetails(null);
  };
  
  const initiateOrder = () => {
    if (orderType === "package") {
      if (!selectedPackage) {
        toast({
          title: "Please select a package",
          description: "You need to select a package to continue.",
          variant: "destructive",
        });
        return;
      }
      
      const packageOption = packageOptions.find(pkg => pkg.value === selectedPackage);
      if (!packageOption) return;
      
      setPendingOrderData({
        type: "package",
        package: packageOption.label,
        price: packageOption.price,
        packageSize: parseInt(packageOption.value.replace("k", "000")),
        redirectUrl: packageOption.redirectUrl
      });
      
    } else if (orderType === "credit") {
      if (!customLeadCount || parseInt(customLeadCount) <= 0) {
        toast({
          title: "Invalid lead count",
          description: "Please enter a valid number of leads.",
          variant: "destructive",
        });
        return;
      }
      
      const leadCount = parseInt(customLeadCount);
      if (leadCount > (profile?.credits || 0)) {
        toast({
          title: "Insufficient credits",
          description: "You don't have enough credits for this order.",
          variant: "destructive",
        });
        return;
      }
      
      setPendingOrderData({
        type: "credit",
        leadCount,
        redirectUrl: MONTHLY_CREDITS_URL
      });
    }
    
    setShowTermsModal(true);
  };
  
  const handleTermsAccepted = async () => {
    if (!pendingOrderData || !user) return;
    
    setIsSubmitting(true);
    
    try {
      if (pendingOrderData.type === "package") {
        // Create order in the database
        const { error } = await supabase.from("orders").insert({
          user_id: user.id,
          service_type: "pay-as-you-go",
          package_size: pendingOrderData.packageSize,
          gumroad_link: pendingOrderData.redirectUrl,
          status: "pending"
        });
        
        if (error) throw error;
        
        // Redirect to Gumroad for payment
        window.open(pendingOrderData.redirectUrl, "_blank", "noopener,noreferrer");
        
        toast({
          title: "Order placed successfully",
          description: `Your order for ${pendingOrderData.package} is now pending approval.`,
        });
        
      } else if (pendingOrderData.type === "credit") {
        // Create order in the database using credits
        const { error } = await supabase.from("orders").insert({
          user_id: user.id,
          service_type: "credit-based",
          package_size: pendingOrderData.leadCount,
          gumroad_link: MONTHLY_CREDITS_URL,
          status: "pending"
        });
        
        if (error) throw error;
        
        // Open Gumroad in a new tab
        window.open(MONTHLY_CREDITS_URL, "_blank", "noopener,noreferrer");
        
        setOrderPlaced(true);
        setPlacedOrderDetails({
          leadCount: pendingOrderData.leadCount,
          message: `Your order for ${pendingOrderData.leadCount.toLocaleString()} leads is now pending approval.`
        });
        
        toast({
          title: "Order placed successfully",
          description: `Your order for ${pendingOrderData.leadCount.toLocaleString()} leads is now pending approval.`,
        });
      }
    } catch (error) {
      console.error("Order creation error:", error);
      toast({
        title: "Failed to create order",
        description: "Please try again. If the problem persists, contact support.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setShowTermsModal(false);
    }
  };
  
  // If order is placed, show success screen
  if (orderPlaced && placedOrderDetails) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center space-y-6 max-w-md mx-auto mt-10 p-8 bg-skrapper-cardBg border border-[#2a2a4a] rounded-lg">
          <div className="w-16 h-16 bg-green-500/20 flex items-center justify-center rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-center">Order placed successfully</h2>
          <p className="text-gray-400 text-center">{placedOrderDetails.message}</p>
          <Button className="w-full" onClick={() => navigate("/orders")}>
            View My Orders
          </Button>
          <Button variant="outline" className="w-full" onClick={() => setOrderType(null)}>
            Place Another Order
          </Button>
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Put Order</h1>
          <p className="text-gray-400 mt-1">
            Create a new order for lead generation
          </p>
        </div>
        
        {/* Order Type Selection */}
        {!orderType && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            {/* Pay As You Go */}
            <Card 
              className="bg-skrapper-cardBg border-[#2a2a4a] hover:shadow-lg transition-all duration-300 cursor-pointer card-hover"
              onClick={() => handleOrderTypeSelect("package")}
            >
              <CardHeader>
                <CardTitle>Pay As You Go</CardTitle>
                <CardDescription className="text-gray-400">
                  Choose from a variety of packages with different lead counts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-2 text-skrapper-accent">
                    <DollarSign size={24} />
                    <span className="text-lg font-medium">One-time payment</span>
                  </div>
                  <Button className="glowing-button">
                    Select
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Credit Based */}
            <Card 
              className="bg-skrapper-cardBg border-[#2a2a4a] hover:shadow-lg transition-all duration-300 cursor-pointer card-hover"
              onClick={() => handleOrderTypeSelect("credit")}
            >
              <CardHeader>
                <CardTitle>Credit Based</CardTitle>
                <CardDescription className="text-gray-400">
                  Use your prepaid credits to get leads on demand
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center gap-2 text-skrapper-accent">
                    <CreditCard size={24} />
                    <span className="text-lg font-medium">
                      {profile?.credits ? profile.credits.toLocaleString() : "0"} Credits Available
                    </span>
                  </div>
                  <Button className="glowing-button">
                    Select
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
        
        {/* Package Selection */}
        {orderType === "package" && (
          <Card className="bg-skrapper-cardBg border-[#2a2a4a]">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Pay As You Go</CardTitle>
                  <CardDescription className="text-gray-400">
                    Select a package that fits your needs
                  </CardDescription>
                </div>
                <Button variant="outline" onClick={() => setOrderType(null)} className="border-gray-600">
                  Back
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium">Choose Package</label>
                <Select 
                  value={selectedPackage} 
                  onValueChange={setSelectedPackage}
                >
                  <SelectTrigger className="bg-skrapper-darkPurple border-[#2a2a4a]">
                    <SelectValue placeholder="Select a package" />
                  </SelectTrigger>
                  <SelectContent className="bg-skrapper-lightPurple border-[#2a2a4a]">
                    {packageOptions.map(pkg => (
                      <SelectItem key={pkg.value} value={pkg.value} className="focus:bg-skrapper-accent">
                        {pkg.label} - ${pkg.price.toFixed(2)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {selectedPackage && (
                <div className="bg-skrapper-darkPurple p-4 rounded-md">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">
                        {packageOptions.find(pkg => pkg.value === selectedPackage)?.label}
                      </h3>
                      <p className="text-gray-400 text-sm">One-time payment</p>
                    </div>
                    <div className="text-xl font-bold text-skrapper-accent">
                      ${packageOptions.find(pkg => pkg.value === selectedPackage)?.price.toFixed(2)}
                    </div>
                  </div>
                </div>
              )}
              
              <Button 
                className="w-full glowing-button"
                disabled={!selectedPackage || isSubmitting}
                onClick={initiateOrder}
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span>Processing...</span>
                  </div>
                ) : (
                  "Continue to Payment"
                )}
              </Button>
            </CardContent>
          </Card>
        )}
        
        {/* Credit Based Order */}
        {orderType === "credit" && (
          <Card className="bg-skrapper-cardBg border-[#2a2a4a]">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Credit Based Order</CardTitle>
                  <CardDescription className="text-gray-400">
                    Use your prepaid credits
                  </CardDescription>
                </div>
                <Button variant="outline" onClick={() => setOrderType(null)} className="border-gray-600">
                  Back
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-between items-center p-4 rounded-md bg-skrapper-darkPurple">
                <div className="text-sm text-gray-400">Available Credits</div>
                <div className="text-xl font-bold text-skrapper-accent">
                  {profile?.credits?.toLocaleString() || "0"}
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-medium">Number of Leads</label>
                <Input 
                  type="number" 
                  value={customLeadCount}
                  onChange={(e) => setCustomLeadCount(e.target.value)}
                  placeholder="Enter number of leads"
                  className="bg-skrapper-darkPurple border-[#2a2a4a]"
                  min="1"
                  max={profile?.credits?.toString() || "0"}
                />
              </div>
              
              <div className="bg-yellow-900/20 border border-yellow-700/50 p-4 rounded-md flex items-start gap-3">
                <AlertTriangle size={20} className="text-yellow-500 shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-300">
                  Please ensure you enter the correct number of leads. Once processed, this order cannot be modified.
                </p>
              </div>
              
              {parseInt(customLeadCount) > 0 && (
                <div className="bg-skrapper-darkPurple p-4 rounded-md">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium">
                        {parseInt(customLeadCount).toLocaleString()} Leads
                      </h3>
                      <p className="text-gray-400 text-sm">Using credits</p>
                    </div>
                    <div className="text-xl font-bold text-skrapper-accent">
                      {parseInt(customLeadCount).toLocaleString()} Credits
                    </div>
                  </div>
                </div>
              )}
              
              <Button 
                className="w-full glowing-button"
                disabled={!customLeadCount || parseInt(customLeadCount) <= 0 || parseInt(customLeadCount) > (profile?.credits || 0) || isSubmitting}
                onClick={initiateOrder}
              >
                {isSubmitting ? (
                  <div className="flex items-center">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span>Processing...</span>
                  </div>
                ) : (
                  "Place Order"
                )}
              </Button>
              
              {parseInt(customLeadCount) > (profile?.credits || 0) && (
                <div className="text-sm text-red-400 flex items-center gap-2">
                  <AlertTriangle size={16} />
                  <span>Not enough credits. <a href="/buy-credits" className="underline hover:text-skrapper-accent">Buy more credits</a></span>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
      
      {/* Terms and Conditions Modal */}
      <TermsAndConditionsModal 
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
        onAccept={handleTermsAccepted}
      />
    </DashboardLayout>
  );
};

export default PutOrder;
