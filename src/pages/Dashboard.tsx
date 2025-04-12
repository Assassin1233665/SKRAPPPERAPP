import React, { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { 
  DownloadCloud, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  PlusCircle, 
  CreditCard,
  TrendingUp, 
  Zap,
  Shield,
  Loader2
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

// Types
type Order = {
  id: string;
  service_type: "pay-as-you-go" | "credit-based";
  package_size: number;
  created_at: string;
  status: "pending" | "processing" | "completed" | "rejected";
  payment_confirmed: boolean;
  spreadsheet_link?: string;
  amount_paid?: number;
  gumroad_link?: string;
};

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
  created_at: string;
};

const Dashboard = () => {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  
  // Fetch orders from Supabase
  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      
      if (error) {
        console.error("Error fetching orders:", error);
        return [];
      }
      
      return data as Order[];
    },
    enabled: !!user,
  });

  // Fetch subscription plans
  const { data: subscriptionPlans = [], isLoading: plansLoading } = useQuery({
    queryKey: ["subscription_plans"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("subscription_plans")
        .select("*")
        .order("display_order");
      
      if (error) {
        console.error("Error fetching subscription plans:", error);
        return [];
      }
      
      return data as SubscriptionPlan[];
    },
  });

  // Fetch pending subscription
  const { data: pendingSubscription = null, isLoading: pendingLoading } = useQuery({
    queryKey: ["pending_subscription"],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from('subscription_history')
        .select('*, subscription_plans(name)')
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false })
        .limit(1);
      
      if (error) {
        console.error("Error fetching pending subscription:", error);
        return null;
      }
      
      if (data && data.length > 0) {
        return {
          id: data[0].id,
          plan_id: data[0].plan_id,
          plan_name: data[0].subscription_plans.name,
          created_at: data[0].created_at
        } as PendingSubscription;
      }
      
      return null;
    },
    enabled: !!user,
  });
  
  // Format the credit expiry date if it exists
  const formatExpiryDate = (dateString?: string) => {
    if (!dateString) return "Not active";
    
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handlePaymentRedirect = (gumroadLink?: string) => {
    if (gumroadLink) {
      toast({
        title: "Payment Verification",
        description: "Our team is verifying your payment. Your order will be processed soon.",
        variant: "default"
      });
      
      window.open(gumroadLink, "_blank", "noopener,noreferrer");
    }
  };

  // Admin only - activate subscription for testing
  const isAdmin = user?.email === "admin@example.com"; // Replace with your admin check
  
  const openAdminModal = () => {
    setSelectedUserId(user?.id || null);
    setShowAdminModal(true);
  };

  const activateUserSubscription = async () => {
    if (!selectedUserId || !selectedPlanId) {
      toast({
        title: "Error",
        description: "Missing user ID or plan ID",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase.rpc('activate_user_subscription', {
        p_user_id: selectedUserId,
        p_plan_id: selectedPlanId
      });

      if (error) throw error;

      // Record in subscription history
      const selectedPlan = subscriptionPlans.find(plan => plan.id === selectedPlanId);
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + (selectedPlan?.validity_days || 30));

      const { error: historyError } = await supabase
        .from('subscription_history')
        .insert({
          user_id: selectedUserId,
          plan_id: selectedPlanId,
          expires_at: expiryDate.toISOString(),
          status: 'active'
        });

      if (historyError) throw historyError;

      // If there's a pending subscription, update its status
      if (pendingSubscription) {
        const { error: updateError } = await supabase
          .from('subscription_history')
          .update({ status: 'active' })
          .eq('id', pendingSubscription.id);
          
        if (updateError) {
          console.error("Error updating pending subscription:", updateError);
        }
      }

      toast({
        title: "Success",
        description: "Subscription activated successfully",
      });

      // Refresh profile to get updated credits and subscription status
      await refreshProfile();
      setShowAdminModal(false);
    } catch (error: any) {
      console.error("Error activating subscription:", error);
      toast({
        title: "Error",
        description: error.message || "Could not activate subscription",
        variant: "destructive",
      });
    }
  };

  // Reject a pending subscription (admin only)
  const rejectPendingSubscription = async () => {
    if (!pendingSubscription) return;
    
    try {
      const { error } = await supabase
        .from('subscription_history')
        .update({ status: 'rejected' })
        .eq('id', pendingSubscription.id);
      
      if (error) throw error;
      
      toast({
        title: "Subscription rejected",
        description: "The pending subscription has been rejected.",
      });
      
      // Refresh data
      await refreshProfile();
    } catch (error: any) {
      console.error("Error rejecting subscription:", error);
      toast({
        title: "Error",
        description: error.message || "Could not reject subscription",
        variant: "destructive",
      });
    }
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-200">Dashboard</h1>
          <div className="flex gap-3">
            <Button 
              onClick={() => navigate("/put-order")}
              className="flex items-center gap-2 bg-gradient-to-r from-skrapper-accent to-blue-600 hover:from-blue-600 hover:to-skrapper-accent text-white shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <PlusCircle size={18} />
              <span>Put Order</span>
            </Button>
            <Button 
              variant="outline"
              onClick={() => navigate("/buy-credits")}
              className="flex items-center gap-2 border border-blue-500/50 hover:bg-skrapper-lightPurple hover:border-blue-500 transition-all"
            >
              <CreditCard size={18} />
              <span>Buy Credits</span>
            </Button>
            
            {/* Admin button - only for testing */}
            {isAdmin && (
              <Button 
                variant="admin"
                onClick={openAdminModal}
                className="flex items-center gap-2"
              >
                <Shield size={18} />
                <span>Admin</span>
              </Button>
            )}
          </div>
        </div>
        
        {/* Pending Subscription Notice */}
        {pendingSubscription && (
          <Card className="dashboard-card bg-amber-900/30 border-amber-600/50">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl text-amber-300 flex items-center gap-2">
                    <AlertCircle className="text-amber-400" size={20} />
                    <span>Pending Subscription</span>
                  </CardTitle>
                  <CardDescription className="text-amber-200/80">
                    Your subscription payment is being verified
                  </CardDescription>
                </div>
                <Badge variant="outline" className="bg-amber-600 hover:bg-amber-700 px-3 py-1.5 text-white border-amber-500">
                  <div className="flex items-center gap-1">
                    <Clock size={14} />
                    <span>Pending</span>
                  </div>
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <p className="text-sm text-amber-200/80">Plan</p>
                  <p className="font-medium text-amber-100">
                    {pendingSubscription.plan_name}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-amber-200/80">Requested On</p>
                  <p className="font-medium text-amber-100">
                    {new Date(pendingSubscription.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-amber-200/80">Status</p>
                  <p className="font-medium text-amber-100">
                    Awaiting payment verification
                  </p>
                </div>
              </div>
              
              {isAdmin && (
                <div className="mt-4 flex justify-end gap-3">
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    onClick={rejectPendingSubscription}
                  >
                    Reject
                  </Button>
                  <Button 
                    variant="default" 
                    size="sm" 
                    onClick={openAdminModal}
                  >
                    Approve
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
        
        {/* Subscription Status Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="dashboard-card col-span-1 md:col-span-2 overflow-hidden relative group">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl flex items-center gap-2">
                    <Zap className="text-purple-400" size={24} />
                    <span>Your Credits</span>
                  </CardTitle>
                  <CardDescription className="text-purple-300/80">
                    Monitor your available credits and expiration
                  </CardDescription>
                </div>
                {profile?.subscription_active && (
                  <Badge className="bg-green-600 hover:bg-green-700 px-3 py-1.5">
                    <div className="flex items-center gap-1">
                      <CheckCircle2 size={14} />
                      <span>Active Subscription</span>
                    </div>
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="flex flex-col">
                  <span className="text-sm text-purple-300/80">Available Credits</span>
                  <span className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-300 to-indigo-300">
                    {profile?.credits?.toLocaleString() || "0"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-purple-300/80">Expiration Date</span>
                  <span className="text-lg font-medium">
                    {formatExpiryDate(profile?.credits_expiry)}
                  </span>
                </div>
                <div>
                  <Button 
                    onClick={() => navigate("/buy-credits")}
                    className="mt-2 md:mt-0 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md hover:shadow-lg transition-all"
                    disabled={!!pendingSubscription}
                  >
                    <span>Get More Credits</span>
                  </Button>
                </div>
              </div>
              
              {/* Subscription details - show only if active */}
              {profile?.subscription_active && (
                <div className="mt-6 p-4 bg-purple-800/20 rounded-lg border border-purple-700/30">
                  <h3 className="text-lg font-medium mb-2">Subscription Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-purple-300/80">Status</p>
                      <p className="font-medium text-green-400">Active</p>
                    </div>
                    <div>
                      <p className="text-sm text-purple-300/80">Start Date</p>
                      <p className="font-medium">
                        {profile?.subscription_start ? new Date(profile.subscription_start).toLocaleDateString() : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-purple-300/80">End Date</p>
                      <p className="font-medium">
                        {profile?.subscription_end ? new Date(profile.subscription_end).toLocaleDateString() : '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-purple-300/80">Renewal</p>
                      <p className="font-medium text-gray-300">
                        No auto-renewal
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          
          <Card className="dashboard-card overflow-hidden relative group">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardHeader className="pb-2">
              <CardTitle className="text-2xl flex items-center gap-2">
                <TrendingUp className="text-purple-400" size={22} />
                <span>Quick Actions</span>
              </CardTitle>
              <CardDescription className="text-purple-300/80">
                Get started with a new order
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={() => navigate("/put-order")}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-md hover:shadow-lg flex items-center justify-center gap-2 transition-all duration-300"
              >
                <PlusCircle size={18} />
                <span>New Order</span>
              </Button>
              <Button 
                onClick={() => navigate("/listings")}
                variant="outline" 
                className="w-full border-purple-500/30 hover:border-purple-500 hover:bg-skrapper-lightPurple text-white transition-all"
              >
                Browse Available Listings
              </Button>
            </CardContent>
          </Card>
        </div>
        
        {/* Recent Orders Section */}
        <div>
          <h2 className="text-2xl font-bold mb-5 flex items-center gap-2 bg-clip-text text-transparent bg-gradient-to-r from-purple-300 via-indigo-300 to-purple-200">
            <Clock className="text-purple-400" size={20} />
            Recent Orders
          </h2>
          
          {ordersLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {orders.length > 0 ? (
                orders.slice(0, 3).map((order) => (
                  <Card 
                    key={order.id} 
                    className="dashboard-card hover:shadow-2xl card-hover overflow-hidden relative group"
                  >
                    <div className="absolute -right-20 -top-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl">
                            {order.package_size.toLocaleString()} Leads
                          </CardTitle>
                          <CardDescription className="text-purple-300/80">
                            {order.service_type === "pay-as-you-go" ? "Package" : "Credit"} Order
                          </CardDescription>
                        </div>
                        {order.status === "completed" ? (
                          <Badge className="bg-green-600 hover:bg-green-700 px-2 py-1">
                            <div className="flex items-center gap-1">
                              <CheckCircle2 size={14} />
                              <span>Completed</span>
                            </div>
                          </Badge>
                        ) : order.status === "pending" && order.payment_confirmed ? (
                          <Badge className="bg-blue-600 hover:bg-blue-700 px-2 py-1">
                            <div className="flex items-center gap-1">
                              <Clock size={14} />
                              <span>Processing</span>
                            </div>
                          </Badge>
                        ) : order.status === "pending" && !order.payment_confirmed ? (
                          <Badge 
                            variant="outline" 
                            className="bg-amber-600 hover:bg-amber-700 px-2 py-1 text-white border-amber-500"
                          >
                            <div className="flex items-center gap-1">
                              <Clock size={14} />
                              <span>Pending</span>
                            </div>
                          </Badge>
                        ) : order.status === "processing" ? (
                          <Badge className="bg-blue-600 hover:bg-blue-700 px-2 py-1">
                            <div className="flex items-center gap-1">
                              <Clock size={14} />
                              <span>Processing</span>
                            </div>
                          </Badge>
                        ) : (
                          <Badge className="bg-red-600 hover:bg-red-700 px-2 py-1">
                            <div className="flex items-center gap-1">
                              <AlertCircle size={14} />
                              <span>Rejected</span>
                            </div>
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="pt-2 pb-1 text-sm text-gray-400 flex items-center gap-1">
                        <Clock size={14} />
                        <span>
                          {new Date(order.created_at).toLocaleDateString("en-US", {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      
                      {order.status === "completed" && order.spreadsheet_link ? (
                        <Button 
                          className="w-full mt-4 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 text-white flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
                          onClick={() => window.open(order.spreadsheet_link, "_blank", "noopener,noreferrer")}
                        >
                          <DownloadCloud size={18} />
                          <span>Download CSV</span>
                        </Button>
                      ) : !order.payment_confirmed && order.status === "pending" && order.gumroad_link ? (
                        <Button
                          className="w-full mt-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
                          onClick={() => handlePaymentRedirect(order.gumroad_link)}
                        >
                          <AlertCircle size={18} />
                          <span>Pay Now</span>
                        </Button>
                      ) : (
                        <div className="mt-4 flex items-center gap-2 text-sm">
                          {order.status === "pending" && !order.payment_confirmed && (
                            <div className="flex items-center gap-2 text-yellow-400">
                              <AlertCircle size={16} />
                              <span>Waiting for payment confirmation</span>
                            </div>
                          )}
                          {(order.status === "processing" || (order.status === "pending" && order.payment_confirmed)) && (
                            <div className="flex items-center gap-2 text-blue-400">
                              <Clock size={16} />
                              <span>Order is being processed</span>
                            </div>
                          )}
                          {order.status === "rejected" && (
                            <div className="flex items-center gap-2 text-red-400">
                              <AlertCircle size={16} />
                              <span>Order was rejected</span>
                            </div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-3 text-center py-10 bg-gradient-to-br from-skrapper-cardBg to-skrapper-cardBgLight/80 rounded-xl border border-purple-800/30 backdrop-blur-sm shadow-xl">
                  <div className="flex flex-col items-center">
                    <div className="relative w-20 h-20 mb-4">
                      <div className="absolute inset-0 bg-purple-500/20 rounded-full blur-xl animate-pulse"></div>
                      <div className="relative flex items-center justify-center w-full h-full">
                        <PlusCircle size={50} className="text-purple-400" />
                      </div>
                    </div>
                    <p className="text-gray-400 mb-4">You haven't placed any orders yet.</p>
                    <Button 
                      onClick={() => navigate("/put-order")}
                      className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg hover:shadow-xl transition-all"
                    >
                      Place Your First Order
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Admin Modal - Only for testing purposes */}
      <Dialog open={showAdminModal} onOpenChange={setShowAdminModal}>
        <DialogContent className="sm:max-w-[425px] bg-skrapper-darkPurple text-white border-purple-800">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Admin Controls</DialogTitle>
            <DialogDescription className="text-gray-300">
              Activate subscription for testing purposes
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4 space-y-4">
            {plansLoading ? (
              <div className="flex justify-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
              </div>
            ) : (
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-gray-300">Select a Plan:</h3>
                <div className="grid grid-cols-1 gap-2">
                  {subscriptionPlans.map(plan => (
                    <div
                      key={plan.id}
                      className={`p-3 rounded-md border cursor-pointer transition-all ${
                        selectedPlanId === plan.id
                          ? "border-purple-500 bg-purple-800/30"
                          : "border-gray-700 hover:border-gray-500"
                      }`}
                      onClick={() => setSelectedPlanId(plan.id)}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium">{plan.name}</h4>
                          <p className="text-sm text-gray-400">{plan.lead_credits.toLocaleString()} credits</p>
                        </div>
                        <p className="font-bold">${plan.price}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="flex justify-end space-x-2 pt-4">
              <Button variant="outline" onClick={() => setShowAdminModal(false)}>
                Cancel
              </Button>
              <Button 
                variant="admin" 
                onClick={activateUserSubscription}
                disabled={!selectedPlanId}
              >
                Activate Subscription
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Dashboard;
