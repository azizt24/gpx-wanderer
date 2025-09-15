import React, { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Play, 
  MapPin, 
  Route, 
  Clock, 
  CheckCircle,
  Navigation,
  Upload
} from 'lucide-react';
import { initializeDemoData, sampleGpxData } from '@/services/mockApi';
import Map from './Map';

const DemoFeatures: React.FC = () => {
  const { toast } = useToast();

  useEffect(() => {
    // Initialize demo data when component mounts
    initializeDemoData();
  }, []);

  const handleDemoNavigation = () => {
    // Generate a demo navigation token
    const demoToken = `demo_${Date.now()}`;
    const navigationUrl = `/navigate/${demoToken}`;
    
    // Store demo data for the token
    localStorage.setItem(`demo_navigation_${demoToken}`, JSON.stringify({
      gpxData: sampleGpxData,
      filename: 'Central Park Loop.gpx'
    }));
    
    // Open in new tab to simulate the real user experience
    window.open(navigationUrl, '_blank');
    
    toast({
      title: 'Demo navigation started',
      description: 'Navigation opened in new tab. Allow location access to see live tracking.',
      duration: 5000,
    });
  };

  const features = [
    {
      icon: <Upload className="w-8 h-8" />,
      title: "File Upload",
      description: "Drag & drop GPX files with instant parsing",
      status: "ready"
    },
    {
      icon: <Route className="w-8 h-8" />,
      title: "Route Visualization", 
      description: "Interactive map with start/end markers",
      status: "ready"
    },
    {
      icon: <Navigation className="w-8 h-8" />,
      title: "Turn-by-Turn Navigation",
      description: "GPS tracking with live instructions",
      status: "ready"
    },
    {
      icon: <MapPin className="w-8 h-8" />,
      title: "Real-Time Tracking",
      description: "WebSocket updates to admin dashboard",
      status: "ready"
    }
  ];

  return (
    <div id="demo" className="py-20 bg-muted/30">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <Badge className="mb-4 px-4 py-2 text-sm font-medium">
            <Play className="w-4 h-4 mr-2" />
            Live Demo
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Try the Navigation System
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Experience the full GPX navigation workflow with our interactive demo
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
          {/* Demo Map */}
          <div className="order-2 lg:order-1">
            <Card className="overflow-hidden shadow-map">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-primary" />
                  Sample Route Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Map
                  className="h-80"
                  gpxData={sampleGpxData}
                  center={[40.7764, -73.9710]}
                  zoom={14}
                  showControls={false}
                />
              </CardContent>
            </Card>
          </div>

          {/* Demo Controls */}
          <div className="order-1 lg:order-2 space-y-6">
            <div>
              <h3 className="text-2xl font-bold mb-4">Interactive Demo</h3>
              <p className="text-muted-foreground mb-6">
                Test the complete navigation workflow with a sample Central Park route. 
                The demo includes GPS simulation and real-time tracking features.
              </p>
              
              <div className="space-y-4">
                <Button 
                  onClick={handleDemoNavigation}
                  size="lg"
                  variant="nav" 
                  className="w-full justify-center"
                >
                  <Navigation className="w-5 h-5 mr-2" />
                  Start Demo Navigation
                </Button>
                
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 bg-card rounded-lg border">
                    <Route className="w-6 h-6 text-route mx-auto mb-2" />
                    <div className="text-sm font-medium">2.1 km</div>
                    <div className="text-xs text-muted-foreground">Distance</div>
                  </div>
                  <div className="p-3 bg-card rounded-lg border">
                    <Clock className="w-6 h-6 text-route-active mx-auto mb-2" />
                    <div className="text-sm font-medium">~25 min</div>
                    <div className="text-xs text-muted-foreground">Duration</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Feature Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="text-center border-0 shadow-float">
              <CardContent className="p-6">
                <div className="w-16 h-16 bg-success/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <div className="text-success">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{feature.description}</p>
                <Badge variant="default" className="bg-success text-success-foreground">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  {feature.status}
                </Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Demo Instructions */}
        <Card className="mt-12 bg-primary/5 border-primary/20">
          <CardContent className="p-8">
            <div className="flex items-start space-x-4">
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                <Play className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-2">Demo Instructions</h3>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>• Click "Start Demo Navigation" to open the navigation interface</p>
                  <p>• Allow location access when prompted for GPS simulation</p>
                  <p>• The demo uses a sample Central Park route with mock GPS data</p>
                  <p>• Try the admin dashboard to see file management and link generation</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DemoFeatures;