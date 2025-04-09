
import React from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DownloadCloud, Clock, AlertCircle, CheckCircle2, Trash2, Package2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

// Types
type Order = {
  id: string;
  service_type: "pay-as-you-go" | "credit-based";
  package_size: number;
  created_at: string;
  status: "pending" | "processing" | "completed" | "rejected";
  spreadsheet_link?: string;
  amount_paid?: number;
};

const Orders = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Fetch orders from Supabase
  const { data: orders = [], isLoading } = useQuery({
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

  // Delete order mutation
  const deleteOrderMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const { error } = await supabase
        .from("orders")
        .delete()
        .eq("id", orderId)
        .eq("user_id", user?.id);
      
      if (error) {
        throw new Error("Failed to delete order");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast({
        title: "Order deleted",
        description: "The order has been successfully deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error deleting order",
        description: "Failed to delete the order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteOrder = (orderId: string) => {
    if (window.confirm("Are you sure you want to delete this order?")) {
      deleteOrderMutation.mutate(orderId);
    }
  };

  const getStatusBadge = (status: Order["status"]) => {
    switch (status) {
      case "completed":
        return (
          <Badge className="bg-green-600 hover:bg-green-700 px-2 py-1">
            <div className="flex items-center gap-1">
              <CheckCircle2 size={14} />
              <span>Completed</span>
            </div>
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-amber-600 hover:bg-amber-700 px-2 py-1">
            <div className="flex items-center gap-1">
              <Clock size={14} />
              <span>Pending</span>
            </div>
          </Badge>
        );
      case "processing":
        return (
          <Badge className="bg-blue-600 hover:bg-blue-700 px-2 py-1">
            <div className="flex items-center gap-1">
              <Clock size={14} />
              <span>Processing</span>
            </div>
          </Badge>
        );
      case "rejected":
        return (
          <Badge className="bg-red-600 hover:bg-red-700 px-2 py-1">
            <div className="flex items-center gap-1">
              <AlertCircle size={14} />
              <span>Rejected</span>
            </div>
          </Badge>
        );
      default:
        return null;
    }
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-200 flex items-center gap-2">
            <Package2 className="text-skrapper-accent" size={26} />
            My Orders
          </h1>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-skrapper-accent"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {orders.map((order) => (
                  <Card 
                    key={order.id} 
                    className="dashboard-card hover:shadow-2xl card-hover overflow-hidden relative group"
                  >
                    <div className="absolute -right-20 -top-20 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <CardHeader className="pb-2 flex flex-row justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">
                          {order.package_size.toLocaleString()} Leads
                        </CardTitle>
                        <div className="text-gray-400 text-sm">
                          {order.service_type === "pay-as-you-go" ? "Package" : "Credit"} Order
                        </div>
                      </div>
                      {getStatusBadge(order.status)}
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
                      
                      <div className="flex justify-between mt-4">
                        {order.status === "completed" ? (
                          <Button 
                            className="bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-600 flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
                            onClick={() => window.open(order.spreadsheet_link, "_blank")}
                            disabled={!order.spreadsheet_link}
                          >
                            <DownloadCloud size={18} />
                            <span>Download</span>
                          </Button>
                        ) : (
                          <div className="flex items-center gap-2 text-sm">
                            <AlertCircle size={16} className={
                              order.status === "pending" ? "text-yellow-400" : 
                              order.status === "processing" ? "text-blue-400" : "text-red-400"
                            } />
                            <span className={
                              order.status === "pending" ? "text-yellow-400" : 
                              order.status === "processing" ? "text-blue-400" : "text-red-400"
                            }>
                              {order.status === "pending" && "Awaiting payment"}
                              {order.status === "processing" && "Processing order"}
                              {order.status === "rejected" && "Order rejected"}
                            </span>
                          </div>
                        )}
                        
                        <Button
                          variant="destructive"
                          size="icon"
                          onClick={() => handleDeleteOrder(order.id)}
                          disabled={deleteOrderMutation.isPending}
                          className="bg-red-600/80 hover:bg-red-600 transition-colors"
                        >
                          <Trash2 size={18} />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-gradient-to-br from-skrapper-cardBg to-skrapper-cardBgLight/80 rounded-xl border border-[#2a2a4a] backdrop-blur-sm shadow-xl">
                <div className="flex flex-col items-center">
                  <div className="relative w-20 h-20 mb-4">
                    <div className="absolute inset-0 bg-blue-500/20 rounded-full blur-xl animate-pulse"></div>
                    <div className="relative flex items-center justify-center w-full h-full">
                      <Package2 size={50} className="text-gray-400" />
                    </div>
                  </div>
                  <p className="text-gray-400 mb-4">You haven't placed any orders yet.</p>
                  <Button 
                    onClick={() => window.location.href = "/put-order"}
                    className="bg-gradient-to-r from-skrapper-accent to-blue-600 hover:from-blue-600 hover:to-skrapper-accent text-white shadow-lg hover:shadow-xl transition-all"
                  >
                    Place Your First Order
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Orders;
