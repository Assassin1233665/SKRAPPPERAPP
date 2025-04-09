
import React, { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import TermsAndConditionsModal from "@/components/TermsAndConditionsModal";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Check, Download, FileText, Search, ShieldCheck, X, Loader2, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Mock data for listings
const mockListings = [
  {
    id: "list-1",
    name: "SaaS_Companies_USA_5k.csv",
    description: "SaaS company decision makers with verified emails",
    price: 19.99,
    leadCount: 5000,
    tags: ["SaaS", "USA", "Verified"],
    country: "USA",
    verified: true,
    industry: "Technology",
    lastUpdated: "2025-03-15T10:00:00Z",
    redirectUrl: "https://skrapper.gumroad.com/l/5000leads"
  },
  {
    id: "list-2",
    name: "Marketing_Agencies_Global_2k.csv",
    description: "Marketing agency owners and directors worldwide",
    price: 7.99,
    leadCount: 2000,
    tags: ["Marketing", "Global", "Agencies"],
    country: "Global",
    verified: false,
    industry: "Marketing",
    lastUpdated: "2025-03-20T14:30:00Z",
    redirectUrl: "https://skrapper.gumroad.com/l/2000leads"
  },
  {
    id: "list-3",
    name: "Tech_Startups_EU_3k.csv",
    description: "Tech startup founders and CTOs in European Union",
    price: 11.99,
    leadCount: 3000,
    tags: ["Startups", "EU", "Tech", "Founders"],
    country: "EU",
    verified: true,
    industry: "Technology",
    lastUpdated: "2025-04-01T09:15:00Z",
    redirectUrl: "https://skrapper.gumroad.com/l/3000leads"
  },
  {
    id: "list-4",
    name: "Healthcare_Professionals_USA_4k.csv",
    description: "Healthcare professionals and administrators in the USA",
    price: 15.99,
    leadCount: 4000,
    tags: ["Healthcare", "USA", "Medical"],
    country: "USA",
    verified: true,
    industry: "Healthcare",
    lastUpdated: "2025-03-25T11:45:00Z",
    redirectUrl: "https://skrapper.gumroad.com/l/4000leads"
  },
  {
    id: "list-5",
    name: "Finance_Executives_APAC_6k.csv",
    description: "Finance executives and decision makers in Asia-Pacific",
    price: 23.99,
    leadCount: 6000,
    tags: ["Finance", "APAC", "Executives"],
    country: "APAC",
    verified: false,
    industry: "Finance",
    lastUpdated: "2025-04-05T13:20:00Z",
    redirectUrl: "https://skrapper.gumroad.com/l/6000leads"
  },
  {
    id: "list-6",
    name: "Ecommerce_Owners_USA_10k.csv",
    description: "E-commerce store owners and managers in the USA",
    price: 39.99,
    leadCount: 10000,
    tags: ["Ecommerce", "USA", "Retail"],
    country: "USA",
    verified: true,
    industry: "Retail",
    lastUpdated: "2025-04-02T15:10:00Z",
    redirectUrl: "https://skrapper.gumroad.com/l/10kleads"
  },
];

// Unique filter values
const countries = Array.from(new Set(mockListings.map(listing => listing.country)));
const industries = Array.from(new Set(mockListings.map(listing => listing.industry)));
const allTags = Array.from(new Set(mockListings.flatMap(listing => listing.tags)));

const Listings = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  // Listing detail modal state
  const [selectedListing, setSelectedListing] = useState<any>(null);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Filter listings based on search and filters
  const filteredListings = mockListings.filter(listing => {
    // Search term filter
    const matchesSearch = 
      searchTerm === "" || 
      listing.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      listing.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    // Country filter
    const matchesCountry = 
      selectedCountries.length === 0 || 
      selectedCountries.includes(listing.country);
    
    // Industry filter
    const matchesIndustry = 
      selectedIndustries.length === 0 || 
      selectedIndustries.includes(listing.industry);
    
    // Tags filter
    const matchesTags = 
      selectedTags.length === 0 || 
      selectedTags.some(tag => listing.tags.includes(tag));
    
    // Verified filter
    const matchesVerified = 
      !verifiedOnly || 
      listing.verified;
    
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
    if (!selectedListing) return;
    
    setIsProcessing(true);
    setTermsModalOpen(false);
    
    try {
      // Simulate API call to record purchase intent
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Redirecting to payment",
        description: "You'll be redirected to complete your purchase.",
      });
      
      // Redirect to Gumroad for payment
      window.location.href = selectedListing.redirectUrl;
    } catch (error) {
      console.error("Purchase error:", error);
      toast({
        title: "Failed to process purchase",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };
  
  const resetFilters = () => {
    setSearchTerm("");
    setSelectedCountries([]);
    setSelectedIndustries([]);
    setSelectedTags([]);
    setVerifiedOnly(false);
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Pre-scraped Lead Listings</h1>
            <p className="text-gray-400 mt-1">
              Browse and purchase ready-to-download lead lists
            </p>
          </div>
          
          <Button 
            variant="outline" 
            className="md:hidden flex items-center gap-2 border-gray-600"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={18} />
            {showFilters ? "Hide Filters" : "Show Filters"}
          </Button>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters - Desktop */}
          <div className="hidden lg:block w-64 space-y-6 flex-shrink-0">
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
                {/* Verification Filter */}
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
                
                {/* Country Filter */}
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
                
                {/* Industry Filter */}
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
                
                {/* Tags Filter */}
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
              </CardContent>
            </Card>
          </div>
          
          {/* Filters - Mobile */}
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
                {/* Verification Filter */}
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
                
                {/* Country Filter */}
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
                
                {/* Industry Filter */}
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
                
                {/* Tags Filter */}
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
              </CardContent>
            </Card>
          )}
          
          {/* Listing Content */}
          <div className="flex-1">
            {/* Search Bar */}
            <div className="relative mb-6">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Search listings by name, description, or tags..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 bg-skrapper-darkPurple border-[#2a2a4a]"
              />
            </div>
            
            {/* Listings Grid */}
            {filteredListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredListings.map(listing => (
                  <Card 
                    key={listing.id} 
                    className="bg-skrapper-cardBg border-[#2a2a4a] hover:shadow-lg transition-all duration-300 cursor-pointer card-hover"
                    onClick={() => handleListingClick(listing)}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-lg font-bold truncate" title={listing.name}>
                          {listing.name}
                        </CardTitle>
                        {listing.verified && (
                          <Badge className="bg-green-600 hover:bg-green-700 flex items-center gap-1">
                            <ShieldCheck size={12} />
                            <span>Verified</span>
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-gray-300">{listing.description}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-2xl font-bold text-skrapper-accent">
                          ${listing.price.toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-400">
                          {listing.leadCount.toLocaleString()} leads
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {listing.tags.map(tag => (
                          <Badge 
                            key={tag} 
                            variant="outline"
                            className="border-gray-600"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                    <CardFooter className="pt-2 pb-4">
                      <div className="text-xs text-gray-500">
                        Last updated: {new Date(listing.lastUpdated).toLocaleDateString()}
                      </div>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="bg-skrapper-cardBg border-[#2a2a4a] rounded-lg p-8 text-center">
                <div className="flex justify-center mb-4">
                  <FileText size={48} className="text-gray-500" />
                </div>
                <h3 className="text-lg font-medium mb-2">No listings found</h3>
                <p className="text-gray-400 mb-4">
                  Try adjusting your filters or search terms to find what you're looking for.
                </p>
                <Button variant="outline" onClick={resetFilters} className="border-gray-600">
                  Reset Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Listing Detail Modal */}
      {selectedListing && (
        <Dialog open={!!selectedListing} onOpenChange={() => setSelectedListing(null)}>
          <DialogContent className="bg-skrapper-cardBg text-white border-[#2a2a4a] max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span className="text-xl">{selectedListing.name}</span>
                {selectedListing.verified && (
                  <Badge className="bg-green-600 hover:bg-green-700 flex items-center gap-1">
                    <ShieldCheck size={12} />
                    <span>Verified</span>
                  </Badge>
                )}
              </DialogTitle>
              <DialogDescription className="text-gray-400">
                {selectedListing.description}
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-400">Lead Count</h3>
                  <p className="text-xl font-bold">{selectedListing.leadCount.toLocaleString()}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-400">Price</h3>
                  <p className="text-2xl font-bold text-skrapper-accent">
                    ${selectedListing.price.toFixed(2)}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-400">Country</h3>
                  <p>{selectedListing.country}</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-gray-400">Industry</h3>
                  <p>{selectedListing.industry}</p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-400">Last Updated</h3>
                  <p>{new Date(selectedListing.lastUpdated).toLocaleDateString("en-US", {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}</p>
                </div>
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
              </div>
            </div>
            
            <div className="bg-skrapper-darkPurple p-4 rounded-md mt-4">
              <div className="flex items-start gap-2 text-sm">
                <div className="text-skrapper-accent mt-0.5">
                  <Check size={16} />
                </div>
                <div>
                  <p>
                    Each lead record includes full name, company, position, email, 
                    and additional contact information where available.
                  </p>
                </div>
              </div>
            </div>
            
            <DialogFooter className="mt-4">
              <Button 
                variant="outline" 
                onClick={() => setSelectedListing(null)}
                className="border-gray-600"
              >
                Cancel
              </Button>
              <Button 
                onClick={handlePurchase}
                className="bg-skrapper-accent hover:bg-skrapper-accentHover flex items-center gap-2"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Download size={18} />
                    <span>Purchase List</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      
      {/* Terms and Conditions Modal */}
      <TermsAndConditionsModal 
        isOpen={termsModalOpen}
        onClose={() => setTermsModalOpen(false)}
        onAccept={handleTermsAccepted}
      />
    </DashboardLayout>
  );
};

export default Listings;
