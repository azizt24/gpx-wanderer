// GPX Navigation System - Main Landing Page

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { 
  MapPin, 
  Route, 
  Navigation, 
  Upload, 
  Link as LinkIcon, 
  Users, 
  Clock,
  CheckCircle,
  ArrowRight,
  Map as MapIcon
} from "lucide-react";
import DemoFeatures from "@/components/DemoFeatures";

const Index = () => {
  const features = [
    {
      icon: <Upload className="w-6 h-6" />,
      title: "Upload GPX Files",
      description: "Simply upload your .gpx files and they're ready for navigation"
    },
    {
      icon: <LinkIcon className="w-6 h-6" />,
      title: "Generate Links",
      description: "Create secure, single-use navigation links for any route"
    },
    {
      icon: <Navigation className="w-6 h-6" />,
      title: "Turn-by-Turn Navigation",
      description: "Real-time GPS navigation with voice guidance and live tracking"
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Live Monitoring",
      description: "Track user progress and completion status in real-time"
    }
  ];

  const steps = [
    {
      number: "1",
      title: "Admin uploads GPX file",
      description: "Upload your route file through the admin dashboard"
    },
    {
      number: "2", 
      title: "Generate navigation link",
      description: "Create a secure, single-use link for the route"
    },
    {
      number: "3",
      title: "User opens link",
      description: "Link automatically routes from current location to GPX start"
    },
    {
      number: "4",
      title: "Navigate & track",
      description: "Real-time GPS tracking with live admin monitoring"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative">
        <div className="absolute inset-0 nav-gradient opacity-5"></div>
        <div className="relative max-w-7xl mx-auto px-6 py-20">
          <div className="text-center">
            <Badge className="mb-6 px-4 py-2 text-sm font-medium">
              <MapIcon className="w-4 h-4 mr-2" />
              GPX Navigation System
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="bg-gradient-to-r from-primary via-primary-glow to-route bg-clip-text text-transparent">
                Navigate
              </span>
              <br />
              <span className="text-foreground">Any Route</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
              Browser-based GPX navigation with real-time tracking. Upload routes, generate secure links, 
              and monitor progress with professional-grade navigation tools.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                asChild 
                size="lg" 
                variant="nav"
                className="text-lg px-8 py-4 h-auto"
              >
                <Link to="/admin">
                  <Upload className="w-5 h-5 mr-2" />
                  Admin Dashboard
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
              
              <Button 
                asChild 
                size="lg" 
                variant="outline"
                className="text-lg px-8 py-4 h-auto"
              >
                <a href="#demo">
                  <Navigation className="w-5 h-5 mr-2" />
                  View Demo
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Complete Navigation Solution
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need for professional GPX route navigation and tracking
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-float hover:shadow-nav transition-nav transform hover:scale-105">
                <CardHeader className="text-center pb-4">
                  <div className="w-14 h-14 nav-gradient rounded-lg flex items-center justify-center mx-auto mb-4">
                    <div className="text-white">
                      {feature.icon}
                    </div>
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How It Works
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Simple workflow from upload to navigation completion
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <div className="text-center">
                  <div className="w-12 h-12 route-gradient rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-lg">
                    {step.number}
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
                
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-6 left-full w-full">
                    <div className="w-full h-0.5 bg-gradient-to-r from-route to-route-active transform translate-x-2"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Demo Section */}
      <DemoFeatures />

      {/* Benefits Section */}
      <div className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Why Choose Our GPX Navigation?
              </h2>
              
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-success/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Browser-Based Navigation</h3>
                    <p className="text-muted-foreground">No app installation required. Works on any device with a web browser.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-success/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Real-Time Tracking</h3>
                    <p className="text-muted-foreground">Live GPS updates with WebSocket technology for instant position monitoring.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-success/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">Secure Single-Use Links</h3>
                    <p className="text-muted-foreground">Generated links expire after use or time limit for enhanced security.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-success/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                    <CheckCircle className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">OSRM Integration</h3>
                    <p className="text-muted-foreground">Professional routing with turn-by-turn directions and road snapping.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-primary/20 to-route/20 rounded-2xl shadow-map flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="w-16 h-16 text-primary mx-auto mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Live Map Preview</h3>
                  <p className="text-muted-foreground max-w-xs">
                    Interactive maps with GPX route visualization and real-time position tracking
                  </p>
                </div>
              </div>
              
              {/* Floating elements */}
              <div className="absolute -top-4 -right-4 bg-success text-success-foreground px-3 py-1 rounded-full text-sm font-medium shadow-float">
                Live Tracking
              </div>
              <div className="absolute -bottom-4 -left-4 bg-route-active text-white px-3 py-1 rounded-full text-sm font-medium shadow-float">
                Turn-by-Turn
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20">
        <div className="max-w-4xl mx-auto text-center px-6">
          <div className="relative">
            <div className="absolute inset-0 nav-gradient opacity-5 rounded-2xl"></div>
            <div className="relative p-12 rounded-2xl border">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to Start Navigating?
              </h2>
              <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                Upload your first GPX file and experience professional-grade navigation in minutes.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  asChild 
                  size="lg" 
                  variant="nav"
                  className="text-lg px-8 py-4 h-auto"
                >
                  <Link to="/admin">
                    <Upload className="w-5 h-5 mr-2" />
                    Get Started Now
                  </Link>
                </Button>
                
                <div className="flex items-center justify-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    5 min setup
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    No downloads
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <MapIcon className="w-8 h-8 text-primary" />
              <span className="text-xl font-bold">GPX Navigation</span>
            </div>
            <p className="text-muted-foreground">
              Professional browser-based GPX navigation and tracking system
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
