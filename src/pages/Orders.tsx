
import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, CheckCircle2, AlertTriangle, Loader2, DownloadCloud, FileText, Eye } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type Order = {
  id: string;
  user_id: string;
  service_type: string;
  package_size: number;
  status: string;
  amount_paid?: number;
  created_at: string;
  completed_at?: string;
  gumroad_link?: string;
  payment_confirmed: boolean;
  spreadsheet_link?: string;
  sample_link?: string;
};

const Orders = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        setOrders(data || []);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchOrders();
  }, [user]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handlePayNow = (order: Order) => {
    if (order.gumroad_link) {
      const gumroadLink = order.gumroad_link.startsWith('http') 
        ? order.gumroad_link 
        : `https://${order.gumroad_link}`;
      
      window.open(gumroadLink, "_blank", "noopener,noreferrer");
    } else {
      toast({
        title: "Processing payment",
        description: "Our team is currently reviewing your order. We'll update you once the payment is processed.",
        variant: "default",
      });
    }
  };

  const handleSampleView = (sampleLink: string) => {
    window.open(sampleLink, "_blank", "noopener,noreferrer");
  };

  const getStatusBadge = (status: string, paymentConfirmed: boolean, completedAt?: string) => {
    if (status === 'completed' || completedAt) {
      return (
        <Badge className="bg-green-600 hover:bg-green-700 px-2 py-1 text-xs sm:px-3 sm:py-1.5 sm:text-sm">
          <div className="flex items-center gap-1">
            <CheckCircle2 size={12} className="sm:size-3.5" />
            <span>Completed</span>
          </div>
        </Badge>
      );
    } 
    else if (status === 'pending' && paymentConfirmed) {
      return (
        <Badge className="bg-blue-600 hover:bg-blue-700 px-2 py-1 text-xs sm:px-3 sm:py-1.5 sm:text-sm">
          <div className="flex items-center gap-1">
            <Clock size={12} className="sm:size-3.5" />
            <span>Processing</span>
          </div>
        </Badge>
      );
    }
    else if (status === 'pending') {
      return (
        <Badge variant="outline" className="bg-amber-600 text-white hover:bg-amber-700 px-2 py-1 text-xs border-amber-500 sm:px-3 sm:py-1.5 sm:text-sm">
          <div className="flex items-center gap-1">
            <Clock size={12} className="sm:size-3.5" />
            <span>Order Pending</span>
          </div>
        </Badge>
      );
    }
    else if (status === 'failed') {
      return (
        <Badge variant="destructive" className="px-2 py-1 text-xs sm:px-3 sm:py-1.5 sm:text-sm">
          <div className="flex items-center gap-1">
            <AlertTriangle size={12} className="sm:size-3.5" />
            <span>Failed</span>
          </div>
        </Badge>
      );
    }
    else {
      return (
        <Badge variant="outline" className="px-2 py-1 text-xs sm:px-3 sm:py-1.5 sm:text-sm">
          <span>{status}</span>
        </Badge>
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6 p-4 sm:p-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">My Orders</h1>
          <p className="text-gray-400 mt-1 text-sm sm:text-base">
            Track the status of your lead generation orders
          </p>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 sm:h-12 sm:w-12 animate-spin text-skrapper-accent" />
          </div>
        ) : orders.length === 0 ? (
          <Card className="bg-skrapper-cardBg border-[#2a2a4a]">
            <CardContent className="py-12 sm:py-16">
              <div className="flex flex-col items-center text-center space-y-4">
                <AlertTriangle className="h-8 w-8 sm:h-12 sm:w-12 text-yellow-500" />
                <h3 className="text-lg sm:text-xl font-medium">No orders found</h3>
                <p className="text-gray-400 max-w-md text-sm sm:text-base">
                  You haven't placed any orders yet. Head over to the Put Order section to generate leads.
                </p>
                <Button 
                  className="mt-4 text-sm sm:text-base"
                  onClick={() => window.location.href = '/put-order'}
                >
                  Create Order
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {orders.map((order) => (
              <Card key={order.id} className="bg-skrapper-cardBg border-[#2a2a4a]">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <CardTitle className="flex items-center gap-2 text-lg sm:text-xl truncate">
                        {order.package_size?.toLocaleString()} Leads
                      </CardTitle>
                      <CardDescription className="text-gray-400 text-xs sm:text-sm">
                        {order.service_type === "pay-as-you-go" ? "Package Order" : "Credit-Based Order"}
                      </CardDescription>
                    </div>
                    <div className="flex-shrink-0">
                      {getStatusBadge(order.status, order.payment_confirmed, order.completed_at)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mt-4 space-y-3 sm:space-y-4">
                    <div className="flex items-center text-gray-400 text-xs sm:text-sm">
                      <Clock className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                      {formatDate(order.created_at)}
                    </div>
                    
                    {order.status === 'pending' && !order.payment_confirmed && (
                      <div className="bg-amber-900/20 p-2 sm:p-3 rounded-md border border-amber-700/30">
                        <div className="flex items-center justify-center text-amber-400 text-xs sm:text-sm">
                          <Clock className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                          <span>Order Pending</span>
                        </div>
                      </div>
                    )}
                    
                    {order.payment_confirmed && !order.completed_at && (
                      <div className="bg-blue-900/20 border border-blue-700/30 p-2 sm:p-3 rounded-md">
                        <div className="flex items-center text-blue-400 text-xs sm:text-sm">
                          <Clock className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                          <span>Processing your order</span>
                        </div>
                      </div>
                    )}
                    
                    {order.completed_at && (
                      <div className="bg-green-900/20 border border-green-700/30 p-2 sm:p-3 rounded-md">
                        <div className="flex items-center text-green-400 text-xs sm:text-sm">
                          <CheckCircle2 className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                          Completed on {formatDate(order.completed_at)}
                        </div>
                      </div>
                    )}
                    
                    <div className="flex flex-col gap-2">
                      {order.sample_link && (
                        <Button 
                          variant="outline"
                          className="w-full text-xs sm:text-sm flex items-center justify-center gap-2 border-purple-600 text-purple-300 hover:bg-purple-900/20"
                          onClick={() => handleSampleView(order.sample_link!)}
                        >
                          <Eye size={14} className="sm:size-4" />
                          <span>View Sample</span>
                        </Button>
                      )}
                      
                      {(order.status === 'completed' || order.completed_at) && order.spreadsheet_link && (
                        <Button 
                          className="w-full bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 text-white flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all text-xs sm:text-sm"
                          onClick={() => window.open(order.spreadsheet_link, "_blank", "noopener,noreferrer")}
                        >
                          <DownloadCloud size={14} className="sm:size-4" />
                          <span>Download CSV</span>
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Orders;
