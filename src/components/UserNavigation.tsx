import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Navigation, MapPin, Clock, Route, AlertTriangle, CheckCircle, Play, Pause } from 'lucide-react';
import Map from './Map';

interface NavigationProps {
  token?: string;
}

interface NavigationState {
  status: 'loading' | 'ready' | 'navigating' | 'completed' | 'expired' | 'error';
  gpxData?: string;
  fileName?: string;
  currentLocation?: [number, number];
  targetLocation?: [number, number];
  routeCoordinates?: [number, number][];
  distance?: number;
  estimatedTime?: number;
  progress?: number;
  currentInstruction?: string;
  nextInstruction?: string;
}

const UserNavigation: React.FC<NavigationProps> = ({ token }) => {
  const [navState, setNavState] = useState<NavigationState>({ status: 'loading' });
  const [isTracking, setIsTracking] = useState(false);
  const [watchId, setWatchId] = useState<number | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const { toast } = useToast();

  // Mock GPX data for demonstration
  const mockGpxData = `<?xml version="1.0"?>
<gpx version="1.1" creator="GPX Navigation Demo">
  <trk>
    <name>Sample Route</name>
    <trkseg>
      <trkpt lat="40.7589" lon="-73.9851"><ele>10</ele></trkpt>
      <trkpt lat="40.7614" lon="-73.9776"><ele>12</ele></trkpt>
      <trkpt lat="40.7648" lon="-73.9734"><ele>15</ele></trkpt>
      <trkpt lat="40.7692" lon="-73.9715"><ele>18</ele></trkpt>
      <trkpt lat="40.7736" lon="-73.9708"><ele>20</ele></trkpt>
      <trkpt lat="40.7764" lon="-73.9710"><ele>22</ele></trkpt>
      <trkpt lat="40.7790" lon="-73.9718"><ele>25</ele></trkpt>
    </trkseg>
  </trk>
</gpx>`;

  useEffect(() => {
    if (!token) {
      setNavState({ status: 'error' });
      return;
    }

    // Check if this is a demo token
    const isDemoToken = token.startsWith('demo_');
    
    if (isDemoToken) {
      // Load demo data
      const demoData = localStorage.getItem(`demo_navigation_${token}`);
      if (demoData) {
        const { gpxData, filename } = JSON.parse(demoData);
        const firstCoord = getFirstGpxCoordinate(gpxData);
        setTimeout(() => {
          setNavState({
            status: 'ready',
            gpxData,
            fileName: filename,
            targetLocation: firstCoord, // Use parsed coordinate
            distance: 2.1,
            estimatedTime: 25,
            progress: 0,
            currentInstruction: 'Head to the starting point at Columbus Circle',
            nextInstruction: 'Follow the blue route through Central Park'
          });
        }, 1500);
      } else {
        setNavState({ status: 'expired' });
      }
      return;
    }

    // Regular token handling - simulate loading GPX data
    const firstCoord = getFirstGpxCoordinate(mockGpxData);
    setTimeout(() => {
      setNavState({
        status: 'ready',
        gpxData: mockGpxData,
        fileName: 'Central Park Route.gpx',
        targetLocation: firstCoord, // Use parsed coordinate
        distance: 2.1,
        estimatedTime: 25,
        progress: 0,
        currentInstruction: 'Head north toward the starting point',
        nextInstruction: 'Turn right on E 59th St'
      });
    }, 1500);
  }, [token, mockGpxData]);

  const startNavigation = () => {
    if (!('geolocation' in navigator)) {
      toast({
        title: 'Geolocation not supported',
        description: 'Your browser does not support location tracking.',
        variant: 'destructive',
      });
      return;
    }

    setIsTracking(true);
    setNavState(prev => ({ ...prev, status: 'navigating', progress: 0 }));

    // Start watching position
    const id = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const newLocation: [number, number] = [latitude, longitude];
        
        setNavState(prev => ({
          ...prev,
          currentLocation: newLocation,
          progress: Math.min((prev.progress || 0) + 5, 100), // Simulate progress
        }));

        // Simulate WebSocket update
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({
            type: 'gpsUpdate',
            payload: {
              token,
              lat: latitude,
              lon: longitude,
              timestamp: new Date().toISOString(),
            }
          }));
        }

        // Update instructions based on progress
        const progress = navState.progress || 0;
        if (progress > 80) {
          setNavState(prev => ({
            ...prev,
            currentInstruction: 'You have arrived at your destination',
            nextInstruction: 'Navigation complete',
            status: 'completed'
          }));
          stopTracking();
        } else if (progress > 60) {
          setNavState(prev => ({
            ...prev,
            currentInstruction: 'Continue straight for 200m',
            nextInstruction: 'Destination will be on your right'
          }));
        } else if (progress > 30) {
          setNavState(prev => ({
            ...prev,
            currentInstruction: 'Turn left and follow the path',
            nextInstruction: 'Continue straight for 200m'
          }));
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        toast({
          title: 'Location error',
          description: 'Unable to get your current location.',
          variant: 'destructive',
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 1000
      }
    );

    setWatchId(id);

    // Simulate WebSocket connection
    try {
      const ws = new WebSocket(`ws://localhost:3001/ws`);
      ws.onopen = () => {
        ws.send(JSON.stringify({ type: 'role', role: 'user', token }));
      };
      wsRef.current = ws;
    } catch (error) {
      console.log('WebSocket connection failed (demo mode)');
    }

    toast({
      title: 'Navigation started',
      description: 'Follow the blue route to your destination.',
    });
  };

  const stopTracking = () => {
    setIsTracking(false);
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  };

  const pauseNavigation = () => {
    if (isTracking) {
      stopTracking();
      toast({
        title: 'Navigation paused',
        description: 'Tap resume to continue navigation.',
      });
    } else {
      startNavigation();
    }
  };

  const getStatusIcon = () => {
    switch (navState.status) {
      case 'loading':
        return <Clock className="w-5 h-5 animate-spin" />;
      case 'ready':
        return <MapPin className="w-5 h-5" />;
      case 'navigating':
        return <Navigation className="w-5 h-5" />;
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-success" />;
      case 'error':
      case 'expired':
        return <AlertTriangle className="w-5 h-5 text-error" />;
      default:
        return <Route className="w-5 h-5" />;
    }
  };

  // Update getStatusColor to return only allowed variants
  const getStatusColor = (): "default" | "secondary" | "destructive" => {
    switch (navState.status) {
      case 'ready':
        return 'default';
      case 'navigating':
        return 'secondary';
      case 'completed':
        return 'default';
      case 'error':
      case 'expired':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  function getFirstGpxCoordinate(gpxData?: string): [number, number] | undefined {
    if (!gpxData) return undefined;
    const match = gpxData.match(/<trkpt lat="([0-9.-]+)" lon="([0-9.-]+)"/);
    if (match) {
      return [parseFloat(match[1]), parseFloat(match[2])];
    }
    return undefined;
  }

  useEffect(() => {
    if (!token) {
      setNavState({ status: 'error' });
      return;
    }

    // Load GPX data for the token/key
    const storedData = localStorage.getItem(`navigation_${token}`);
    if (storedData) {
      const { gpxData, filename } = JSON.parse(storedData);
      const startCoord = getFirstGpxCoordinate(gpxData);

      // Get user's current location
      navigator.geolocation.getCurrentPosition((pos) => {
        const userLocation: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setNavState({
          status: 'ready',
          gpxData,
          fileName: filename,
          targetLocation: startCoord,
          currentLocation: userLocation,
          // ...other fields as needed
        });
      }, () => {
        // If location fails, just show the route
        setNavState({
          status: 'ready',
          gpxData,
          fileName: filename,
          targetLocation: startCoord,
          // ...other fields as needed
        });
      });
    } else {
      setNavState({ status: 'error' }); // No GPX found for this key
    }
  }, [token]);



  if (navState.status === 'loading') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="w-6 h-6 text-primary animate-spin" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Loading Route</h2>
            <p className="text-muted-foreground">Preparing your navigation...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (navState.status === 'error' || navState.status === 'expired') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-12 h-12 bg-error/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6 text-error" />
            </div>
            <h2 className="text-xl font-semibold mb-2">
              {navState.status === 'expired' ? 'Link Expired' : 'Navigation Error'}
            </h2>
            <p className="text-muted-foreground mb-4">
              {navState.status === 'expired' 
                ? 'This navigation link has expired or been used already.'
                : 'Unable to load the navigation route. Please check the link and try again.'
              }
            </p>
            <Button variant="outline" onClick={() => window.location.href = '/'}>
              Return to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <div className="bg-card border-b shadow-sm">
        <div className="max-w-4xl mx-auto p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {getStatusIcon()}
              <div>
                <h1 className="font-semibold">{navState.fileName}</h1>
                <div className="flex items-center space-x-2">
                  <Badge variant={getStatusColor()}>
                    {navState.status === 'ready' && 'Ready to Start'}
                    {navState.status === 'navigating' && 'Navigating'}
                    {navState.status === 'completed' && 'Completed'}
                  </Badge>
                  {navState.distance && (
                    <span className="text-sm text-muted-foreground">
                      {navState.distance}km • ~{navState.estimatedTime}min
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {navState.status === 'ready' && (
                <Button onClick={startNavigation} className="nav-gradient">
                  <Play className="w-4 h-4 mr-2" />
                  Start Navigation
                </Button>
              )}
              {navState.status === 'navigating' && (
                <Button onClick={pauseNavigation} variant="outline">
                  <Pause className="w-4 h-4 mr-2" />
                  {isTracking ? 'Pause' : 'Resume'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Instructions */}
      {navState.status === 'navigating' && (
        <div className="bg-primary text-primary-foreground shadow-nav">
          <div className="max-w-4xl mx-auto p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="font-medium text-lg">{navState.currentInstruction}</p>
                <p className="text-primary-foreground/80 text-sm">{navState.nextInstruction}</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold">{navState.progress}%</p>
                <p className="text-sm text-primary-foreground/80">Complete</p>
              </div>
            </div>
            <Progress 
              value={navState.progress} 
              className="mt-3 h-2 bg-primary-foreground/20"
            />
          </div>
        </div>
      )}

      {/* Map */}
      <div className="flex-1">
        <Map
          className="h-[calc(100vh-120px)]"
          gpxData={navState.gpxData}
          userLocation={navState.currentLocation}
          routeCoordinates={navState.routeCoordinates}
          onLocationUpdate={(lat, lng) => {
            setNavState(prev => ({
              ...prev,
              currentLocation: [lat, lng]
            }));
          }}
          center={navState.currentLocation || navState.targetLocation}
          zoom={16}
        />
      </div>

      {/* Completion Card */}
      {navState.status === 'completed' && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
          <Card className="w-full max-w-md shadow-float">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-success" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Navigation Complete!</h2>
              <p className="text-muted-foreground mb-6">
                You have successfully reached your destination.
              </p>
              <Button 
                onClick={() => window.location.href = '/'}
                className="w-full nav-gradient"
              >
                Finish Navigation
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default UserNavigation;