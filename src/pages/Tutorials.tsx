
import React, { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, LockKeyhole, User, Store, Mail, BarChart } from "lucide-react";

// Mock data for package-based tutorials
const packageTutorials = [
  {
    id: "pkg-tutorial-1",
    title: "Getting Started with Skrapper",
    description: "Learn the basics of using our lead generation platform",
    videoId: "dQw4w9WgXcQ", // This would be replaced with actual YouTube embedID
    duration: "4:30",
    category: "Beginners",
    icon: <User size={20} />
  },
  {
    id: "pkg-tutorial-2",
    title: "How to Order Custom Lead Lists",
    description: "Step-by-step guide to ordering and customizing lead packages",
    videoId: "dQw4w9WgXcQ", 
    duration: "8:15",
    category: "Packages",
    icon: <Store size={20} />
  },
  {
    id: "pkg-tutorial-3",
    title: "Using Your Leads Effectively",
    description: "Best practices for reaching out to your new leads",
    videoId: "dQw4w9WgXcQ", 
    duration: "12:45",
    category: "Marketing",
    icon: <Mail size={20} />
  },
  {
    id: "pkg-tutorial-4",
    title: "Analyzing Lead Conversion Rates",
    description: "How to measure and optimize your lead conversion success",
    videoId: "dQw4w9WgXcQ", 
    duration: "9:20",
    category: "Analytics",
    icon: <BarChart size={20} />
  },
];

// Mock data for credit-based tutorials
const creditTutorials = [
  {
    id: "credit-tutorial-1",
    title: "Understanding the Credit System",
    description: "Learn how credits work and how to get the most value",
    videoId: "dQw4w9WgXcQ", 
    duration: "5:10",
    category: "Beginners",
    icon: <User size={20} />
  },
  {
    id: "credit-tutorial-2",
    title: "Optimizing Credit Usage",
    description: "Advanced strategies for maximizing your credit allocation",
    videoId: "dQw4w9WgXcQ", 
    duration: "11:30",
    category: "Advanced",
    icon: <BarChart size={20} />
  },
  {
    id: "credit-tutorial-3",
    title: "Bulk Orders with Credits",
    description: "How to efficiently place and manage large credit-based orders",
    videoId: "dQw4w9WgXcQ", 
    duration: "7:25",
    category: "Orders",
    icon: <Store size={20} />
  },
];

const Tutorials = () => {
  const [selectedTab, setSelectedTab] = useState("package");
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  
  const renderVideoTutorial = (tutorial: any) => (
    <Card 
      key={tutorial.id} 
      className="bg-skrapper-cardBg border-[#2a2a4a] hover:shadow-lg transition-all duration-300 cursor-pointer card-hover"
      onClick={() => setSelectedVideo(tutorial.videoId)}
    >
      <div className="relative">
        <div className="aspect-video bg-gradient-to-br from-skrapper-darkPurple to-skrapper-lightPurple rounded-t-lg flex items-center justify-center">
          <PlayCircle size={48} className="text-white opacity-80" />
        </div>
        <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
          {tutorial.duration}
        </div>
      </div>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-lg">{tutorial.title}</CardTitle>
        </div>
        <CardDescription className="text-gray-400">
          {tutorial.description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Badge 
          variant="outline" 
          className="bg-skrapper-accent/20 text-skrapper-accent border-skrapper-accent/30 flex items-center gap-1 w-fit"
        >
          {tutorial.icon}
          {tutorial.category}
        </Badge>
      </CardContent>
    </Card>
  );
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Tutorials</h1>
          <p className="text-gray-400 mt-1">
            Learn how to get the most out of Skrapper
          </p>
        </div>
        
        {selectedVideo ? (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Video Tutorial</h2>
              <button 
                onClick={() => setSelectedVideo(null)}
                className="text-sm text-gray-400 hover:text-white"
              >
                Back to tutorials
              </button>
            </div>
            
            <div className="aspect-video rounded-lg overflow-hidden border border-[#2a2a4a]">
              <iframe
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${selectedVideo}`}
                title="YouTube video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
            
            <div className="p-4 bg-yellow-900/20 border border-yellow-700/50 rounded-md">
              <p className="text-yellow-300 text-sm">
                This is a placeholder. In the actual implementation, when connected to Supabase, 
                tutorial videos would be dynamically loaded from the database.
              </p>
            </div>
          </div>
        ) : (
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
            <TabsList className="bg-skrapper-lightPurple w-full md:w-auto">
              <TabsTrigger 
                value="package"
                className="flex-1 md:flex-initial data-[state=active]:bg-skrapper-accent data-[state=active]:text-white"
              >
                Package-Based Tutorials
              </TabsTrigger>
              <TabsTrigger 
                value="credit"
                className="flex-1 md:flex-initial data-[state=active]:bg-skrapper-accent data-[state=active]:text-white"
              >
                Credit-Based Tutorials
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="package" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {packageTutorials.map(tutorial => renderVideoTutorial(tutorial))}
              </div>
            </TabsContent>
            
            <TabsContent value="credit" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {creditTutorials.map(tutorial => renderVideoTutorial(tutorial))}
                
                {/* Premium Tutorial Placeholder */}
                <Card className="bg-skrapper-cardBg border-[#2a2a4a]">
                  <div className="relative">
                    <div className="aspect-video bg-gradient-to-br from-skrapper-darkPurple to-skrapper-lightPurple rounded-t-lg flex items-center justify-center opacity-70">
                      <LockKeyhole size={48} className="text-white" />
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Badge className="bg-yellow-600">Premium</Badge>
                    </div>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Advanced Credit Strategies</CardTitle>
                    <CardDescription className="text-gray-400">
                      Unlock premium tutorials with a subscription
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Badge 
                      variant="outline" 
                      className="bg-yellow-900/20 text-yellow-500 border-yellow-700/50 flex items-center gap-1 w-fit"
                    >
                      <BarChart size={20} />
                      Advanced
                    </Badge>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Tutorials;
