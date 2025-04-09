
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { HomeIcon } from "lucide-react";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-skrapper-darkPurple to-skrapper-lightPurple p-4">
      <div className="text-center max-w-md">
        <div className="mb-6 text-skrapper-accent font-bold text-8xl">404</div>
        
        <h1 className="text-3xl font-bold text-white mb-4">Page Not Found</h1>
        
        <p className="text-gray-300 mb-8">
          The page you are looking for doesn't exist or has been moved.
        </p>
        
        <Button 
          onClick={() => navigate("/dashboard")}
          className="glowing-button flex items-center gap-2"
        >
          <HomeIcon size={18} />
          <span>Return to Dashboard</span>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
