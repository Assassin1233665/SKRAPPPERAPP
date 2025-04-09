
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
  UserCircle,
  Menu,
  X,
  List,
  BoltIcon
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
    className={`nav-item ${isActive ? 'nav-item-active' : 'nav-item-inactive'}`}
  >
    {icon}
    <span className="font-medium">{label}</span>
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
    { to: "/dashboard", icon: <LayoutDashboard size={20} strokeWidth={2} />, label: "Dashboard" },
    { to: "/put-order", icon: <PlusCircle size={20} strokeWidth={2} />, label: "Put Order" },
    { to: "/buy-credits", icon: <CreditCard size={20} strokeWidth={2} />, label: "Buy Credits" },
    { to: "/orders", icon: <List size={20} strokeWidth={2} />, label: "My Orders" },
    { to: "/listings", icon: <FileText size={20} strokeWidth={2} />, label: "Listings" },
    { to: "/tutorials", icon: <Video size={20} strokeWidth={2} />, label: "Tutorials" },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gradient-to-br from-skrapper-darkPurple to-black text-white">
      {/* Mobile Menu Button */}
      <div className="md:hidden flex items-center justify-between p-4 bg-black bg-opacity-40 backdrop-blur-md border-b border-[#2a2a4a]">
        <div className="flex items-center">
          <div className="flex items-center space-x-2">
            <BoltIcon size={28} className="text-skrapper-accent" />
            <span className="font-bold text-xl tracking-tight">Skrapper</span>
          </div>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-md text-white hover:bg-skrapper-lightPurple transition-colors"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar for Desktop / Mobile Menu */}
      <div 
        className={`
          ${mobileMenuOpen ? 'block' : 'hidden'} 
          md:block bg-black bg-opacity-50 backdrop-blur-md w-full md:w-64 flex-shrink-0 
          md:h-screen overflow-y-auto transition-all duration-300 ease-in-out border-r border-[#2a2a4a]
        `}
      >
        {/* Logo and App Name */}
        <div className="hidden md:flex items-center justify-start p-6 border-b border-[#2a2a4a]">
          <div className="flex items-center space-x-3">
            <BoltIcon size={28} className="text-skrapper-accent" />
            <span className="font-bold text-xl tracking-tight">Skrapper</span>
          </div>
        </div>

        {/* User Info */}
        <div className="p-5 border-b border-[#2a2a4a]">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-skrapper-accent to-blue-700 rounded-full p-2">
              <UserCircle size={24} className="text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-medium truncate max-w-[180px]">{user?.email}</span>
              <span className="text-sm text-blue-300 font-medium">
                Credits: {profile?.credits?.toLocaleString() || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1.5">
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
        <div className="p-4 mt-auto border-t border-[#2a2a4a] absolute bottom-0 w-full md:w-64">
          <Button 
            variant="outline" 
            className="w-full flex items-center justify-center space-x-2 border-gray-600 hover:bg-skrapper-lightPurple hover:text-white transition-all"
            onClick={handleSignOut}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden bg-gradient-to-br from-skrapper-darkPurple to-[#110c2a]">
        <main className="flex-1 overflow-y-auto p-5 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
