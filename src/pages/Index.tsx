
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

const Index = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();
  
  useEffect(() => {
    if (!isLoading) {
      // Redirect based on authentication status
      navigate(isAuthenticated ? "/dashboard" : "/auth");
    }
  }, [navigate, isAuthenticated, isLoading]);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-skrapper-darkPurple">
      <div className="animate-pulse text-white text-lg">Redirecting...</div>
    </div>
  );
};

export default Index;
