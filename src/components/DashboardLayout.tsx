
import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { 
  LayoutDashboard, 
  PlusCircle, 
  CreditCard, 
  FileText, 
  Video, 
  LogOut, 
  User,
  Menu,
  X,
  List
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

type NavItemProps = {
  to: string;
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
};

const NavItem = ({ to, icon, label, isActive }: NavItemProps) => (
  <Link
    to={to}
    className={`flex items-center gap-2 px-4 py-3 rounded-md transition-all ${
      isActive 
        ? "bg-skrapper-accent text-white" 
        : "text-gray-200 hover:bg-skrapper-lightPurple"
    }`}
  >
    {icon}
    <span>{label}</span>
  </Link>
);

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  const { user, profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/auth");
    } catch (error) {
      toast({
        title: "Error signing out",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  const navigationItems = [
    { to: "/dashboard", icon: <LayoutDashboard size={20} />, label: "Dashboard" },
    { to: "/put-order", icon: <PlusCircle size={20} />, label: "Put Order" },
    { to: "/buy-credits", icon: <CreditCard size={20} />, label: "Buy Credits" },
    { to: "/orders", icon: <List size={20} />, label: "My Orders" },
    { to: "/listings", icon: <FileText size={20} />, label: "Listings" },
    { to: "/tutorials", icon: <Video size={20} />, label: "Tutorials" },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-skrapper-darkPurple text-white">
      {/* Mobile Menu Button */}
      <div className="md:hidden flex items-center justify-between p-4 bg-skrapper-lightPurple">
        <div className="flex items-center">
          <img 
            src="/lovable-uploads/1cdfa979-5a50-4dce-9e07-c542daf093ed.png" 
            alt="Skrapper Logo" 
            className="h-8 w-auto mr-2"
          />
          <span className="font-bold text-xl">Skrapper</span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-md"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar for Desktop / Mobile Menu */}
      <div 
        className={`
          ${mobileMenuOpen ? 'block' : 'hidden'} 
          md:block bg-skrapper-lightPurple w-full md:w-64 flex-shrink-0 
          md:h-screen overflow-y-auto transition-all duration-300 ease-in-out
        `}
      >
        {/* Logo and App Name */}
        <div className="hidden md:flex items-center justify-center p-6 border-b border-[#2a2a4a]">
          <img 
            src="/lovable-uploads/1cdfa979-5a50-4dce-9e07-c542daf093ed.png" 
            alt="Skrapper Logo" 
            className="h-10 w-auto mr-2"
          />
          <span className="font-bold text-xl">Skrapper</span>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-[#2a2a4a]">
          <div className="flex items-center space-x-3">
            <div className="bg-skrapper-accent rounded-full p-2">
              <User size={20} className="text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-medium">{user?.email}</span>
              <span className="text-sm text-gray-400">
                Credits: {profile?.credits?.toLocaleString() || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {navigationItems.map((item) => (
            <NavItem
              key={item.to}
              to={item.to}
              icon={item.icon}
              label={item.label}
              isActive={location.pathname === item.to}
            />
          ))}
        </nav>

        {/* Sign Out Button */}
        <div className="p-4 mt-auto border-t border-[#2a2a4a]">
          <Button 
            variant="outline" 
            className="w-full flex items-center justify-center space-x-2 border-gray-600"
            onClick={handleSignOut}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
