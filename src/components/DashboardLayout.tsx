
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
    <div className="flex flex-col md:flex-row min-h-screen bg-skrapper-darkPurple text-white">
      {/* Mobile Menu Button */}
      <div className="md:hidden flex items-center justify-between p-4 bg-black bg-opacity-40 backdrop-blur-md border-b border-purple-900/30">
        <div className="flex items-center">
          <div className="flex items-center space-x-2">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 blur-lg animate-pulse opacity-80 rounded-lg"></div>
              <div className="relative z-10 flex items-center justify-center w-10 h-10 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 rounded-lg shadow-lg">
                <span className="text-white font-bold text-2xl tracking-tight filter drop-shadow-[0_0_8px_rgba(255,255,255,0.8)] animate-lightning-glow">S</span>
              </div>
            </div>
            <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-300 to-indigo-300">krapper</span>
          </div>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-md text-white hover:bg-purple-900/50 transition-colors"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar for Desktop / Mobile Menu */}
      <div 
        className={`
          ${mobileMenuOpen ? 'block' : 'hidden'} 
          md:block bg-gradient-to-b from-skrapper-cardBg to-black/90 backdrop-blur-md w-full md:w-64 flex-shrink-0 
          md:h-screen overflow-y-auto transition-all duration-300 ease-in-out border-r border-purple-900/30
        `}
      >
        {/* Logo and App Name */}
        <div className="hidden md:flex items-center justify-start p-6 border-b border-purple-900/30">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 blur-lg animate-pulse opacity-80 rounded-lg"></div>
              <div className="relative z-10 flex items-center justify-center w-10 h-10 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 rounded-lg shadow-lg">
                <span className="text-white font-bold text-2xl tracking-tight filter drop-shadow-[0_0_8px_rgba(255,255,255,0.8)] animate-lightning-glow">S</span>
              </div>
            </div>
            <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-300 to-indigo-300">krapper</span>
          </div>
        </div>

        {/* User Info */}
        <div className="p-5 border-b border-purple-900/30">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-purple-600 to-indigo-700 rounded-full p-2 shadow-purple">
              <UserCircle size={24} className="text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-medium truncate max-w-[180px]">{user?.email}</span>
              <span className="text-sm text-purple-300 font-medium">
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
        <div className="p-4 mt-auto border-t border-purple-900/30 absolute bottom-0 w-full md:w-64">
          <Button 
            variant="outline" 
            className="w-full flex items-center justify-center space-x-2 border-purple-800/30 hover:bg-purple-900/50 hover:text-white transition-all"
            onClick={handleSignOut}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-5 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
