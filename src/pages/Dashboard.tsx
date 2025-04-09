
import React, { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DownloadCloud, Clock, AlertCircle, CheckCircle2, PlusCircle, CreditCard } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

// Mock data for orders - this would come from Supabase in a real implementation
const mockOrders = [
  {
    id: "order-1",
    type: "Package",
    package: "5,000 Leads",
    createdAt: "2025-04-05T10:30:00Z",
    status: "completed",
    downloadUrl: "#",
    description: "Email verified leads for SaaS companies"
  },
  {
    id: "order-2",
    type: "Credit",
    leads: 10000,
    createdAt: "2025-04-07T14:15:00Z",
    status: "pending",
    description: "LinkedIn leads for marketing agencies"
  },
  {
    id: "order-3",
    type: "Package",
    package: "2,000 Leads",
    createdAt: "2025-04-08T09:45:00Z",
    status: "completed",
    downloadUrl: "#",
    description: "Tech startup founders in USA"
  },
];

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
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
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <div className="flex gap-3">
            <Button 
              onClick={() => navigate("/put-order")}
              className="flex items-center gap-2 glowing-button"
            >
              <PlusCircle size={18} />
              <span>Put Order</span>
            </Button>
            <Button 
              variant="outline"
              onClick={() => navigate("/buy-credits")}
              className="flex items-center gap-2 border-gray-600 hover:bg-skrapper-lightPurple"
            >
              <CreditCard size={18} />
              <span>Buy Credits</span>
            </Button>
          </div>
        </div>
        
        {/* Credit Status Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-skrapper-cardBg border-[#2a2a4a] col-span-1 md:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Your Credits</CardTitle>
              <CardDescription className="text-gray-400">
                Monitor your available credits and expiration
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-400">Available Credits</span>
                  <span className="text-3xl font-bold text-skrapper-accent">
                    {user?.credits?.toLocaleString() || "0"}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-400">Expiration Date</span>
                  <span className="text-lg font-medium">
                    {formatExpiryDate(user?.credits_expiry)}
                  </span>
                </div>
                <div>
                  <Button 
                    onClick={() => navigate("/buy-credits")}
                    className="mt-2 md:mt-0 glowing-button"
                  >
                    <span>Get More Credits</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-skrapper-cardBg border-[#2a2a4a]">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Quick Actions</CardTitle>
              <CardDescription className="text-gray-400">
                Get started with a new order
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={() => navigate("/put-order")}
                className="w-full bg-skrapper-accent text-white hover:bg-skrapper-accentHover flex items-center justify-center gap-2"
              >
                <PlusCircle size={18} />
                <span>New Order</span>
              </Button>
              <Button 
                onClick={() => navigate("/listings")}
                variant="outline" 
                className="w-full border-gray-600 hover:bg-skrapper-lightPurple"
              >
                Browse Available Listings
              </Button>
            </CardContent>
          </Card>
        </div>
        
        {/* Recent Orders Section */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Recent Orders</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockOrders.map((order) => (
              <Card 
                key={order.id} 
                className="bg-skrapper-cardBg border-[#2a2a4a] hover:shadow-lg transition-all duration-300"
              >
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">
                        {order.type === "Package" ? order.package : `${order.leads?.toLocaleString()} Leads`}
                      </CardTitle>
                      <CardDescription className="text-gray-400">
                        {order.description}
                      </CardDescription>
                    </div>
                    <Badge 
                      className={`${
                        order.status === "completed" 
                          ? "bg-green-600 hover:bg-green-700" 
                          : "bg-yellow-600 hover:bg-yellow-700"
                      }`}
                    >
                      {order.status === "completed" ? (
                        <div className="flex items-center gap-1">
                          <CheckCircle2 size={14} />
                          <span>Completed</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          <Clock size={14} />
                          <span>Pending</span>
                        </div>
                      )}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="pt-2 pb-1 text-sm text-gray-400 flex items-center gap-1">
                    <Clock size={14} />
                    <span>
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  
                  {order.status === "completed" ? (
                    <Button 
                      className="w-full mt-4 bg-skrapper-accent hover:bg-skrapper-accentHover flex items-center justify-center gap-2"
                      onClick={() => window.open(order.downloadUrl, "_blank")}
                    >
                      <DownloadCloud size={18} />
                      <span>Download CSV</span>
                    </Button>
                  ) : (
                    <div className="mt-4 flex items-center gap-2 text-yellow-500 text-sm">
                      <AlertCircle size={16} />
                      <span>Order is being processed</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
            
            {mockOrders.length === 0 && (
              <div className="col-span-3 text-center py-8">
                <p className="text-gray-400">You haven't placed any orders yet.</p>
                <Button 
                  onClick={() => navigate("/put-order")}
                  className="mt-4 glowing-button"
                >
                  Place Your First Order
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
