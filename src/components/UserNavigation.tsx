import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Navigation, MapPin, Clock, Route, AlertTriangle, CheckCircle, Play, Pause } from 'lucide-react';
import Map from './Map';
import { supabaseApi, realTimeService } from '@/services/supabaseApi';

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

const UserNavigation: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [navState, setNavState] = useState<NavigationState>({ status: 'loading' });
  const [isTracking, setIsTracking] = useState(false);
  const [watchId, setWatchId] = useState<number | null>(null);
  const [webSocketConnected, setWebSocketConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!token) {
      setError('No navigation token provided');
      setLoading(false);
      return;
    }

<<<<<<< HEAD
    const storedData = localStorage.getItem(`navigation_${token}`);
    if (storedData) {
      const { gpxData, filename } = JSON.parse(storedData);
      const startCoord = getFirstGpxCoordinate(gpxData);

      navigator.geolocation.getCurrentPosition((pos) => {
        const userLocation: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setNavState({
          status: 'ready',
          gpxData,
          fileName: filename,
          targetLocation: startCoord,
          currentLocation: userLocation,
        });
      }, () => {
        setNavState({
          status: 'ready',
          gpxData,
          fileName: filename,
          targetLocation: startCoord,
        });
      });
    } else {
      setNavState({ status: 'error' });
    }
  }, [token]);

=======
    loadNavigationData();

    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
      realTimeService.disconnect();
    };
  }, [token]);

>>>>>>> ed4e41b764ecd0bd3a38149e4df9a61a4b859f7c
  const loadNavigationData = async () => {
    try {
      const data = await supabaseApi.getNavigationByToken(token!);
      if (!data) {
        setError('Navigation link is invalid, expired, or already used.');
        return;
      }
      
      const firstCoord = getFirstGpxCoordinate(data.gpxData);
      setNavState({
        status: 'ready',
        gpxData: data.gpxData,
        fileName: data.filename,
        targetLocation: firstCoord,
        distance: 2.1, // This would be calculated from GPX data
        estimatedTime: 25,
        progress: 0,
        currentInstruction: 'Head to the starting point',
        nextInstruction: 'Follow the blue route'
      });
      
      await connectWebSocket();
    } catch (error) {
      console.error('Error loading navigation data:', error);
      setError('Failed to load navigation data.');
    } finally {
      setLoading(false);
    }
  };

  const connectWebSocket = async () => {
    try {
      await realTimeService.connect(token);
      setWebSocketConnected(realTimeService.isConnectedState());
    } catch (error) {
      console.error('Real-time connection failed:', error);
    }
  };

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
      async (position) => {
        const { latitude, longitude } = position.coords;
        const newLocation: [number, number] = [latitude, longitude];
        
        setNavState(prev => ({
          ...prev,
          currentLocation: newLocation,
          progress: Math.min((prev.progress || 0) + 5, 100), // Simulate progress
        }));

        // Send real-time updates
        if (realTimeService.isConnectedState()) {
          realTimeService.send({
            type: 'gpsUpdate',
            payload: {
              token,
              lat: position.coords.latitude,
              lon: position.coords.longitude,
              timestamp: new Date().toISOString()
            }
          });
        }

        // Update location via API (this will trigger real-time updates)
        try {
          await supabaseApi.updateUserLocation(token!, position.coords.latitude, position.coords.longitude);
        } catch (error) {
          console.error('Failed to update location via API:', error);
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

  if (loading) {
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

  if (error || navState.status === 'error' || navState.status === 'expired') {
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
              {error || (navState.status === 'expired' 
                ? 'This navigation link has expired or been used already.'
                : 'Unable to load the navigation route. Please check the link and try again.')}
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
                  {webSocketConnected && (
                    <Badge variant="secondary" className="text-xs">Live</Badge>
                  )}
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