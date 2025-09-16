import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Upload, Download, Eye, Trash2, Link, MapPin, Users, RefreshCw } from 'lucide-react';
import Map from './Map';
import { supabaseApi, realTimeService, type GPXFile, type NavigationLink, type UserSession } from '@/services/supabaseApi';

const AdminDashboard: React.FC = () => {
  const [gpxFiles, setGpxFiles] = useState<GPXFile[]>([]);
  const [navigationLinks, setNavigationLinks] = useState<NavigationLink[]>([]);
  const [userSessions, setUserSessions] = useState<UserSession[]>([]);
  const [selectedGpx, setSelectedGpx] = useState<{ file: GPXFile; content: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [webSocketConnected, setWebSocketConnected] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
    connectWebSocket();
    
    return () => {
      realTimeService.disconnect();
    };
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [gpxFiles, navigationLinks, userSessions] = await Promise.all([
        supabaseApi.getGpxFiles(),
        supabaseApi.getNavigationLinks(),
        supabaseApi.getUserSessions()
      ]);
      
      setGpxFiles(gpxFiles);
      setNavigationLinks(navigationLinks);
      setUserSessions(userSessions);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const connectWebSocket = async () => {
    try {
      await realTimeService.connect();
      realTimeService.onMessage((data) => {
        if (data.type === 'userLocationUpdate') {
          // Update user sessions in real-time
          setUserSessions(prev => {
            const updated = [...prev];
            const index = updated.findIndex(s => s.token === data.payload.token);
            if (index !== -1) {
              updated[index] = { ...updated[index], ...data.payload };
            } else {
              updated.push(data.payload);
            }
            return updated;
          });
        }
      });
      setWebSocketConnected(realTimeService.isConnectedState());
    } catch (error) {
      console.error('Real-time connection failed:', error);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.gpx')) {
      toast({
        title: "Invalid file type",
        description: "Please upload a .gpx file",
        variant: "destructive",
      });
      return;
    }

    try {
      setUploading(true);
      const gpxFile = await supabaseApi.uploadGpxFile(file);
      setGpxFiles(prev => [gpxFile, ...prev]);
      
      toast({
        title: "Success",
        description: "GPX file uploaded successfully",
      });
      
      // Reset file input
      event.target.value = '';
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to upload GPX file",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateLink = async (gpxFile: GPXFile) => {
    try {
      const link = await supabaseApi.generateNavigationLink(gpxFile.id, gpxFile.filename);
      setNavigationLinks(prev => [link, ...prev]);
      
      toast({
        title: "Link generated",
        description: "Navigation link created successfully",
      });
    } catch (error) {
      console.error('Generate link error:', error);
      toast({
        title: "Failed to generate link",
        description: error instanceof Error ? error.message : "Could not create navigation link",
        variant: "destructive",
      });
    }
  };

  const handleDeleteFile = async (id: string) => {
    try {
      await supabaseApi.deleteGpxFile(id);
      setGpxFiles(prev => prev.filter(f => f.id !== id));
      setNavigationLinks(prev => prev.filter(l => l.gpx_file_id !== id));
      
      if (selectedGpx?.file.id === id) {
        setSelectedGpx(null);
      }
      
      toast({
        title: "File deleted",
        description: "GPX file removed successfully",
      });
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: "Delete failed",
        description: error instanceof Error ? error.message : "Could not delete GPX file",
        variant: "destructive",
      });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/navigate/${text}`);
    toast({
      title: "Copied to clipboard",
      description: "Navigation link copied successfully",
    });
  };

  const handlePreviewFile = async (file: GPXFile) => {
    try {
      const content = await supabaseApi.getGpxFileContent(file.file_path);
      setSelectedGpx({ file, content });
    } catch (error) {
      console.error('Error loading GPX content:', error);
      toast({
        title: "Error",
        description: "Failed to load GPX file content",
        variant: "destructive",
      });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getActiveLinks = () => navigationLinks.filter(link => !link.used && new Date(link.expires_at) > new Date());
  const getActiveSessions = () => userSessions.filter(session => session.status === 'navigating');

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
            <h2 className="text-xl font-semibold mb-2">Loading Dashboard</h2>
            <p className="text-muted-foreground">Please wait...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
              GPX Navigation Admin
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage GPX files, generate navigation links, and monitor user progress
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant={webSocketConnected ? "default" : "destructive"}>
              {webSocketConnected ? "Live" : "Offline"}
            </Badge>
            <Button onClick={loadData} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total GPX Files</p>
                  <p className="text-2xl font-bold text-primary">{gpxFiles.length}</p>
                </div>
                <MapPin className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Links</p>
                  <p className="text-2xl font-bold text-route-active">{getActiveLinks().length}</p>
                </div>
                <Link className="h-8 w-8 text-route-active" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Users</p>
                  <p className="text-2xl font-bold text-success">{getActiveSessions().length}</p>
                </div>
                <Users className="h-8 w-8 text-success" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="files" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="files">GPX Files</TabsTrigger>
            <TabsTrigger value="links">Navigation Links</TabsTrigger>
            <TabsTrigger value="monitoring">Live Monitoring</TabsTrigger>
            <TabsTrigger value="preview">Map Preview</TabsTrigger>
          </TabsList>

          <TabsContent value="files" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload New GPX File</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="gpx-upload">Select GPX File</Label>
                    <Input
                      id="gpx-upload"
                      type="file"
                      accept=".gpx"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      className="mt-1"
                    />
                  </div>
                  <Button 
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="nav-gradient"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {uploading ? 'Uploading...' : 'Upload GPX File'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Uploaded GPX Files ({gpxFiles.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {gpxFiles.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                      No GPX files uploaded yet. Upload your first file to get started.
                    </p>
                  ) : (
                    gpxFiles.map((file) => (
                      <div key={file.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h3 className="font-medium">{file.original_name}</h3>
                          <p className="text-sm text-muted-foreground">
                            Uploaded: {new Date(file.uploaded_at).toLocaleString()} • {formatFileSize(file.size)}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePreviewFile(file)}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            Preview
                          </Button>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleGenerateLink(file)}
                            className="route-gradient"
                          >
                            <Link className="w-4 h-4 mr-1" />
                            Generate Link
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteFile(file.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="links" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Generated Navigation Links ({navigationLinks.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {navigationLinks.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                      No navigation links generated yet.
                    </p>
                  ) : (
                    navigationLinks.map((link) => (
                      <div key={link.token} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h3 className="font-medium">{link.filename}</h3>
                          <p className="text-sm text-muted-foreground">
                            Created: {new Date(link.created_at).toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Expires: {new Date(link.expires_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={
                            link.used ? "secondary" : 
                            new Date(link.expires_at) < new Date() ? "destructive" : 
                            "default"
                          }>
                            {link.used ? "Used" : new Date(link.expires_at) < new Date() ? "Expired" : "Active"}
                          </Badge>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyToClipboard(link.token)}
                          >
                            <Download className="w-4 h-4 mr-1" />
                            Copy Link
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="monitoring" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Live User Monitoring</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {getActiveSessions().length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                      No active navigation sessions.
                    </p>
                  ) : (
                    getActiveSessions().map((session) => (
                      <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h3 className="font-medium">Session {session.token.substring(0, 8)}...</h3>
                          <p className="text-sm text-muted-foreground">
                            Last update: {new Date(session.updated_at).toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            User: {session.user_id}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Position: {session.lat.toFixed(6)}, {session.lon.toFixed(6)}
                          </p>
                        </div>
                        <Badge className="bg-success text-success-foreground">
                          {session.status}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="preview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>GPX Route Preview</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedGpx ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium">{selectedGpx.file.original_name}</h3>
                      <Button
                        variant="outline"
                        onClick={() => setSelectedGpx(null)}
                      >
                        Clear Preview
                      </Button>
                    </div>
                    <Map
                      className="h-96"
                      gpxData={selectedGpx.content}
                      showControls={false}
                    />
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Select a GPX file to preview its route on the map
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;