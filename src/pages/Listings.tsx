import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import TermsAndConditionsModal from "@/components/TermsAndConditionsModal";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Check, Download, FileText, Search, ShieldCheck, X, Loader2, Filter, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";

const Listings = () => {
  const { user, profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  const [selectedListing, setSelectedListing] = useState<any>(null);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const [listings, setListings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [countries, setCountries] = useState<string[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [allTags, setAllTags] = useState<string[]>([]);
  
  useEffect(() => {
    const fetchListings = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from("lead_listings")
          .select("*")
          .order("featured", { ascending: false });
        
        if (error) throw error;
        
        setListings(data || []);
        
        if (data && data.length > 0) {
          const uniqueCountries = Array.from(new Set(data.map(item => item.country).filter(Boolean)));
          const uniqueIndustries = Array.from(new Set(data.map(item => item.industry).filter(Boolean)));
          const uniqueTags = Array.from(new Set(data.flatMap(item => item.tags || [])));
          
          setCountries(uniqueCountries as string[]);
          setIndustries(uniqueIndustries as string[]);
          setAllTags(uniqueTags as string[]);
        }
      } catch (error) {
        console.error("Error fetching listings:", error);
        toast({
          title: "Failed to fetch listings",
          description: "Please try again later.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchListings();
  }, [toast]);
  
  const filteredListings = listings.filter(listing => {
    const matchesSearch = 
      searchTerm === "" || 
      listing.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (listing.tags && listing.tags.some((tag: string) => tag.toLowerCase().includes(searchTerm.toLowerCase())));
    
    const matchesCountry = 
      selectedCountries.length === 0 || 
      (listing.country && selectedCountries.includes(listing.country));
    
    const matchesIndustry = 
      selectedIndustries.length === 0 || 
      (listing.industry && selectedIndustries.includes(listing.industry));
    
    const matchesTags = 
      selectedTags.length === 0 || 
      (listing.tags && selectedTags.some(tag => listing.tags.includes(tag)));
    
    const matchesVerified = 
      !verifiedOnly || 
      (listing.verification_status === "verified");
    
    return matchesSearch && matchesCountry && matchesIndustry && matchesTags && matchesVerified;
  });
  
  const handleCountryChange = (country: string) => {
    setSelectedCountries(prev => 
      prev.includes(country) 
        ? prev.filter(c => c !== country) 
        : [...prev, country]
    );
  };
  
  const handleIndustryChange = (industry: string) => {
    setSelectedIndustries(prev => 
      prev.includes(industry) 
        ? prev.filter(i => i !== industry) 
        : [...prev, industry]
    );
  };
  
  const handleTagChange = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag) 
        : [...prev, tag]
    );
  };
  
  const handleListingClick = (listing: any) => {
    setSelectedListing(listing);
  };
  
  const handlePurchase = () => {
    setTermsModalOpen(true);
  };
  
  const handleTermsAccepted = async () => {
    if (!selectedListing || !user) return;
    
    setIsProcessing(true);
    setTermsModalOpen(false);
    
    try {
      const { error } = await supabase.from("orders").insert({
        user_id: user.id,
        service_type: "pay-as-you-go", // Changed from "lead-listing" to "pay-as-you-go" to match constraint
        package_size: selectedListing.lead_count,
        gumroad_link: selectedListing.redirect_url || "https://skrapper.gumroad.com/l/leadsmonthly",
        status: "pending",
        amount_paid: selectedListing.price
      });
      
      if (error) throw error;
      
      if (selectedListing.redirect_url && selectedListing.redirect_url.trim() !== "") {
        window.open(selectedListing.redirect_url, "_blank", "noopener,noreferrer");
        toast({
          title: "Redirecting to payment",
          description: "You'll be redirected to complete your purchase.",
        });
      } else {
        window.open("https://skrapper.gumroad.com/l/leadsmonthly", "_blank", "noopener,noreferrer");
        toast({
          title: "Redirecting to payment",
          description: "You'll be redirected to complete your purchase.",
        });
      }
    } catch (error) {
      console.error("Purchase error:", error);
      toast({
        title: "Failed to process purchase",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
      setSelectedListing(null);
    }
  };
  
  const resetFilters = () => {
    setSearchTerm("");
    setSelectedCountries([]);
    setSelectedIndustries([]);
    setSelectedTags([]);
    setVerifiedOnly(false);
  };
  
  const handleSampleView = (sampleLink: string) => {
    window.open(sampleLink, "_blank", "noopener,noreferrer");
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6 p-4 sm:p-0">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Pre-scraped Lead Listings</h1>
            <p className="text-gray-400 mt-1 text-sm sm:text-base">
              Browse and purchase ready-to-download lead lists
            </p>
          </div>
          
          <Button 
            variant="outline" 
            className="md:hidden flex items-center gap-2 border-gray-600 text-sm"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={16} />
            {showFilters ? "Hide Filters" : "Show Filters"}
          </Button>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
          <div className="hidden lg:block w-64 space-y-4 sm:space-y-6 flex-shrink-0">
            <Card className="bg-skrapper-cardBg border-[#2a2a4a]">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center justify-between">
                  <span>Filters</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={resetFilters}
                    className="h-8 px-2 text-gray-400 hover:text-white"
                  >
                    Reset
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="verified" 
                      checked={verifiedOnly} 
                      onCheckedChange={(checked) => setVerifiedOnly(checked === true)}
                      className="border-gray-500 data-[state=checked]:bg-skrapper-accent"
                    />
                    <label htmlFor="verified" className="text-sm font-medium cursor-pointer flex items-center gap-1">
                      <ShieldCheck size={15} className="text-green-500" />
                      Verified Only
                    </label>
                  </div>
                </div>
                
                {countries.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium">Country</h3>
                    <ScrollArea className="h-32 w-full rounded-md border border-[#2a2a4a] p-2">
                      <div className="space-y-2">
                        {countries.map(country => (
                          <div key={country} className="flex items-center space-x-2">
                            <Checkbox 
                              id={`country-${country}`} 
                              checked={selectedCountries.includes(country)} 
                              onCheckedChange={() => handleCountryChange(country)}
                              className="border-gray-500 data-[state=checked]:bg-skrapper-accent"
                            />
                            <label htmlFor={`country-${country}`} className="text-sm cursor-pointer">
                              {country}
                            </label>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                )}
                
                {industries.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium">Industry</h3>
                    <ScrollArea className="h-32 w-full rounded-md border border-[#2a2a4a] p-2">
                      <div className="space-y-2">
                        {industries.map(industry => (
                          <div key={industry} className="flex items-center space-x-2">
                            <Checkbox 
                              id={`industry-${industry}`} 
                              checked={selectedIndustries.includes(industry)} 
                              onCheckedChange={() => handleIndustryChange(industry)}
                              className="border-gray-500 data-[state=checked]:bg-skrapper-accent"
                            />
                            <label htmlFor={`industry-${industry}`} className="text-sm cursor-pointer">
                              {industry}
                            </label>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                )}
                
                {allTags.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {allTags.map(tag => (
                        <Badge 
                          key={tag}
                          variant="outline"
                          className={`cursor-pointer border-gray-600 ${
                            selectedTags.includes(tag) 
                              ? "bg-skrapper-accent border-skrapper-accent" 
                              : "hover:bg-skrapper-lightPurple"
                          }`}
                          onClick={() => handleTagChange(tag)}
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
          
          {showFilters && (
            <Card className="lg:hidden bg-skrapper-cardBg border-[#2a2a4a]">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center justify-between">
                  <span>Filters</span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={resetFilters}
                      className="h-8 px-2 text-gray-400 hover:text-white"
                    >
                      Reset
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowFilters(false)}
                      className="h-8 px-2 flex items-center gap-1"
                    >
                      <X size={16} />
                      <span>Close</span>
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="verified-mobile" 
                      checked={verifiedOnly} 
                      onCheckedChange={(checked) => setVerifiedOnly(checked === true)}
                      className="border-gray-500 data-[state=checked]:bg-skrapper-accent"
                    />
                    <label htmlFor="verified-mobile" className="text-sm font-medium cursor-pointer flex items-center gap-1">
                      <ShieldCheck size={15} className="text-green-500" />
                      Verified Only
                    </label>
                  </div>
                </div>
                
                {countries.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium">Country</h3>
                    <div className="flex flex-wrap gap-2">
                      {countries.map(country => (
                        <Badge 
                          key={country}
                          variant="outline"
                          className={`cursor-pointer border-gray-600 ${
                            selectedCountries.includes(country) 
                              ? "bg-skrapper-accent border-skrapper-accent" 
                              : "hover:bg-skrapper-lightPurple"
                          }`}
                          onClick={() => handleCountryChange(country)}
                        >
                          {country}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {industries.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium">Industry</h3>
                    <div className="flex flex-wrap gap-2">
                      {industries.map(industry => (
                        <Badge 
                          key={industry}
                          variant="outline"
                          className={`cursor-pointer border-gray-600 ${
                            selectedIndustries.includes(industry) 
                              ? "bg-skrapper-accent border-skrapper-accent" 
                              : "hover:bg-skrapper-lightPurple"
                          }`}
                          onClick={() => handleIndustryChange(industry)}
                        >
                          {industry}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {allTags.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {allTags.map(tag => (
                        <Badge 
                          key={tag}
                          variant="outline"
                          className={`cursor-pointer border-gray-600 ${
                            selectedTags.includes(tag) 
                              ? "bg-skrapper-accent border-skrapper-accent" 
                              : "hover:bg-skrapper-lightPurple"
                          }`}
                          onClick={() => handleTagChange(tag)}
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
          
          <div className="flex-1">
            <div className="relative mb-4 sm:mb-6">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Search listings by name, description, or tags..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-skrapper-darkPurple border-[#2a2a4a] text-sm sm:text-base"
              />
            </div>
            
            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 size={36} className="sm:size-12 animate-spin text-skrapper-accent" />
              </div>
            ) : filteredListings.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                {filteredListings.map(listing => (
                  <Card 
                    key={listing.id} 
                    className="bg-skrapper-cardBg border-[#2a2a4a] hover:shadow-lg transition-all duration-300 cursor-pointer card-hover"
                    onClick={() => handleListingClick(listing)}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base sm:text-lg font-bold truncate" title={listing.name}>
                          {listing.name}
                        </CardTitle>
                        {listing.verification_status === "verified" && (
                          <Badge className="bg-green-600 hover:bg-green-700 flex items-center gap-1 text-xs flex-shrink-0">
                            <ShieldCheck size={10} />
                            <span>Verified</span>
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3 sm:space-y-4">
                      <p className="text-gray-300 text-sm sm:text-base line-clamp-2">{listing.description}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-xl sm:text-2xl font-bold text-skrapper-accent">
                          ${listing.price.toFixed(2)}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-400">
                          {listing.lead_count.toLocaleString()} leads
                        </div>
                      </div>
                      
                      {listing.tags && listing.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 sm:gap-2">
                          {listing.tags.slice(0, 3).map((tag: string) => (
                            <Badge 
                              key={tag} 
                              variant="outline"
                              className="border-gray-600 text-xs"
                            >
                              {tag}
                            </Badge>
                          ))}
                          {listing.tags.length > 3 && (
                            <Badge variant="outline" className="border-gray-600 text-xs">
                              +{listing.tags.length - 3} more
                            </Badge>
                          )}
                        </div>
                      )}
                      
                      {listing.sample_link && (
                        <Button 
                          variant="outline"
                          className="w-full text-xs sm:text-sm flex items-center justify-center gap-2 border-purple-600 text-purple-300 hover:bg-purple-900/20"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSampleView(listing.sample_link);
                          }}
                        >
                          <Eye size={14} />
                          <span>View Sample</span>
                        </Button>
                      )}
                    </CardContent>
                    <CardFooter className="pt-2 pb-4">
                      <div className="text-xs text-gray-500">
                        Last updated: {new Date(listing.updated_at).toLocaleDateString()}
                      </div>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="bg-skrapper-cardBg border-[#2a2a4a] rounded-lg p-6 sm:p-8 text-center">
                <div className="flex justify-center mb-4">
                  <FileText size={36} className="sm:size-12 text-gray-500" />
                </div>
                <h3 className="text-base sm:text-lg font-medium mb-2">No listings found</h3>
                <p className="text-gray-400 mb-4 text-sm sm:text-base">
                  Try adjusting your filters or search terms to find what you're looking for.
                </p>
                <Button variant="outline" onClick={resetFilters} className="border-gray-600 text-sm sm:text-base">
                  Reset Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {selectedListing && (
        <Dialog open={!!selectedListing} onOpenChange={() => setSelectedListing(null)}>
          <DialogContent className="bg-skrapper-cardBg text-white border-[#2a2a4a] max-w-2xl mx-4 sm:mx-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between text-lg sm:text-xl">
                <span>{selectedListing.name}</span>
                {selectedListing.verification_status === "verified" && (
                  <Badge className="bg-green-600 hover:bg-green-700 flex items-center gap-1 text-xs">
                    <ShieldCheck size={10} />
                    <span>Verified</span>
                  </Badge>
                )}
              </DialogTitle>
              <DialogDescription className="text-gray-400 text-sm sm:text-base">
                {selectedListing.description}
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-400">Lead Count</h3>
                  <p className="text-xl font-bold">{selectedListing.lead_count.toLocaleString()}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-400">Price</h3>
                  <p className="text-2xl font-bold text-skrapper-accent">
                    ${selectedListing.price.toFixed(2)}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-400">Country</h3>
                  <p>{selectedListing.country || "Global"}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-400">Industry</h3>
                  <p>{selectedListing.industry || "Various"}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-400">Last Updated</h3>
                  <p>{new Date(selectedListing.updated_at).toLocaleDateString("en-US", {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}</p>
                </div>
                {selectedListing.tags && selectedListing.tags.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-400">Tags</h3>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedListing.tags.map((tag: string) => (
                        <Badge 
                          key={tag} 
                          variant="outline"
                          className="border-gray-600"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="bg-skrapper-darkPurple p-3 sm:p-4 rounded-md mt-4">
              <div className="flex items-start gap-2 text-sm">
                <div className="text-skrapper-accent mt-0.5">
                  <Check size={14} />
                </div>
                <div>
                  <p>
                    Each lead record includes full name, company, position, email, 
                    and additional contact information where available.
                  </p>
                </div>
              </div>
            </div>
            
            {selectedListing.sample_link && (
              <Button 
                variant="outline"
                className="w-full text-sm flex items-center justify-center gap-2 border-purple-600 text-purple-300 hover:bg-purple-900/20"
                onClick={() => handleSampleView(selectedListing.sample_link)}
              >
                <Eye size={16} />
                <span>View Sample</span>
              </Button>
            )}
            
            <DialogFooter className="mt-4 flex flex-col sm:flex-row gap-2 sm:gap-0">
              <Button 
                variant="outline" 
                onClick={() => setSelectedListing(null)}
                className="border-gray-600 text-sm order-2 sm:order-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={handlePurchase}
                className="bg-skrapper-accent hover:bg-skrapper-accentHover flex items-center gap-2 text-sm order-1 sm:order-2"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Download size={16} />
                    <span>Purchase List</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      
      <TermsAndConditionsModal 
        isOpen={termsModalOpen}
        onClose={() => setTermsModalOpen(false)}
        onAccept={handleTermsAccepted}
      />
    </DashboardLayout>
  );
};

export default Listings;
