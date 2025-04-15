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
import { Clock, CheckCircle2, AlertTriangle, Loader2, DownloadCloud } from "lucide-react";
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

  const getStatusBadge = (status: string, paymentConfirmed: boolean, completedAt?: string) => {
    if (status === 'completed' || completedAt) {
      return (
        <Badge className="bg-green-600 hover:bg-green-700 px-3 py-1.5">
          <div className="flex items-center gap-1">
            <CheckCircle2 size={14} />
            <span>Completed</span>
          </div>
        </Badge>
      );
    } 
    else if (status === 'pending' && paymentConfirmed) {
      return (
        <Badge className="bg-blue-600 hover:bg-blue-700 px-3 py-1.5">
          <div className="flex items-center gap-1">
            <Clock size={14} />
            <span>Processing</span>
          </div>
        </Badge>
      );
    }
    else if (status === 'pending') {
      return (
        <Badge variant="outline" className="bg-amber-600 text-white hover:bg-amber-700 px-3 py-1.5 border-amber-500">
          <div className="flex items-center gap-1">
            <Clock size={14} />
            <span>Order Pending</span>
          </div>
        </Badge>
      );
    }
    else if (status === 'failed') {
      return (
        <Badge variant="destructive" className="px-3 py-1.5">
          <div className="flex items-center gap-1">
            <AlertTriangle size={14} />
            <span>Failed</span>
          </div>
        </Badge>
      );
    }
    else {
      return (
        <Badge variant="outline" className="px-3 py-1.5">
          <span>{status}</span>
        </Badge>
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">My Orders</h1>
          <p className="text-gray-400 mt-1">
            Track the status of your lead generation orders
          </p>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-12 w-12 animate-spin text-skrapper-accent" />
          </div>
        ) : orders.length === 0 ? (
          <Card className="bg-skrapper-cardBg border-[#2a2a4a]">
            <CardContent className="py-16">
              <div className="flex flex-col items-center text-center space-y-4">
                <AlertTriangle className="h-12 w-12 text-yellow-500" />
                <h3 className="text-xl font-medium">No orders found</h3>
                <p className="text-gray-400 max-w-md">
                  You haven't placed any orders yet. Head over to the Put Order section to generate leads.
                </p>
                <Button 
                  className="mt-4"
                  onClick={() => window.location.href = '/put-order'}
                >
                  Create Order
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.map((order) => (
              <Card key={order.id} className="bg-skrapper-cardBg border-[#2a2a4a]">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-xl">
                        {order.package_size?.toLocaleString()} Leads
                      </CardTitle>
                      <CardDescription className="text-gray-400">
                        {order.service_type === "pay-as-you-go" ? "Package Order" : "Credit-Based Order"}
                      </CardDescription>
                    </div>
                    {getStatusBadge(order.status, order.payment_confirmed, order.completed_at)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mt-4 space-y-4">
                    <div className="flex items-center text-gray-400 text-sm">
                      <Clock className="mr-2 h-4 w-4" />
                      {formatDate(order.created_at)}
                    </div>
                    
                    {order.status === 'pending' && !order.payment_confirmed && (
                      <div className="bg-amber-900/20 p-3 rounded-md border border-amber-700/30">
                        <div className="flex items-center justify-center text-amber-400 text-sm">
                          <Clock className="mr-2 h-4 w-4" />
                          <span>Order Pending</span>
                        </div>
                      </div>
                    )}
                    
                    {order.payment_confirmed && !order.completed_at && (
                      <div className="bg-blue-900/20 border border-blue-700/30 p-3 rounded-md">
                        <div className="flex items-center text-blue-400 text-sm">
                          <Clock className="mr-2 h-4 w-4" />
                          <span>Processing your order</span>
                        </div>
                      </div>
                    )}
                    
                    {order.completed_at && (
                      <div className="bg-green-900/20 border border-green-700/30 p-3 rounded-md">
                        <div className="flex items-center text-green-400 text-sm">
                          <CheckCircle2 className="mr-2 h-4 w-4" />
                          Completed on {formatDate(order.completed_at)}
                        </div>
                      </div>
                    )}
                    
                    {(order.status === 'completed' || order.completed_at) && order.spreadsheet_link && (
                      <Button 
                        className="w-full mt-2 bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 text-white flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
                        onClick={() => window.open(order.spreadsheet_link, "_blank", "noopener,noreferrer")}
                      >
                        <DownloadCloud size={18} />
                        <span>Download CSV</span>
                      </Button>
                    )}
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
