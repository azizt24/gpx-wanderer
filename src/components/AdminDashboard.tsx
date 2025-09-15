import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Upload, Download, Eye, Trash2, Link, MapPin, Users } from 'lucide-react';
import Map from './Map';
import { v4 as uuidv4 } from 'uuid';

interface GPXFile {
  id: string;
  filename: string;
  originalName: string;
  uploadedAt: string;
  size: number;
  gpxData: string;
}

interface GeneratedLink {
  token: string;
  gpxFileId: string;
  filename: string;
  used: boolean;
  expiresAt: string;
  createdAt: string;
}

interface UserSession {
  token: string;
  userId: string;
  lat: number;
  lon: number;
  timestamp: string;
  status: 'navigating' | 'completed' | 'expired';
}

const AdminDashboard: React.FC = () => {
  const [gpxFiles, setGpxFiles] = useState<GPXFile[]>([]);
  const [generatedLinks, setGeneratedLinks] = useState<GeneratedLink[]>([]);
  const [userSessions, setUserSessions] = useState<UserSession[]>([]);
  const [selectedGpx, setSelectedGpx] = useState<GPXFile | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.gpx')) {
      toast({
        title: 'Invalid file type',
        description: 'Please upload a .gpx file',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);
    
    try {
      const content = await file.text();
      const newGpxFile: GPXFile = {
        id: uuidv4(),
        filename: `${Date.now()}_${file.name}`,
        originalName: file.name,
        uploadedAt: new Date().toISOString(),
        size: file.size,
        gpxData: content,
      };

      setGpxFiles(prev => [newGpxFile, ...prev]);
      
      toast({
        title: 'GPX file uploaded successfully',
        description: `${file.name} has been processed and is ready for navigation.`,
      });
    } catch (error) {
      toast({
        title: 'Upload failed',
        description: 'Failed to process the GPX file. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const generateNavigationLink = (gpxFile: GPXFile) => {
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours
    
    const newLink: GeneratedLink = {
      token,
      gpxFileId: gpxFile.id,
      filename: gpxFile.originalName,
      used: false,
      expiresAt,
      createdAt: new Date().toISOString(),
    };

    setGeneratedLinks(prev => [newLink, ...prev]);
    
    const navigationUrl = `${window.location.origin}/navigate/${token}`;
    navigator.clipboard.writeText(navigationUrl);
    
    toast({
      title: 'Navigation link generated',
      description: 'Link copied to clipboard. Valid for 24 hours.',
    });
  };

  const deleteGpxFile = (id: string) => {
    setGpxFiles(prev => prev.filter(file => file.id !== id));
    setGeneratedLinks(prev => prev.filter(link => link.gpxFileId !== id));
    if (selectedGpx?.id === id) {
      setSelectedGpx(null);
    }
    
    toast({
      title: 'GPX file deleted',
      description: 'File and associated links have been removed.',
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getActiveLinks = () => generatedLinks.filter(link => !link.used && new Date(link.expiresAt) > new Date());
  const getActiveSessions = () => userSessions.filter(session => session.status === 'navigating');

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
            GPX Navigation Admin
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage GPX files, generate navigation links, and monitor user progress
          </p>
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
                    disabled={isUploading}
                    className="nav-gradient"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {isUploading ? 'Uploading...' : 'Upload GPX File'}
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
                          <h3 className="font-medium">{file.originalName}</h3>
                          <p className="text-sm text-muted-foreground">
                            Uploaded {new Date(file.uploadedAt).toLocaleDateString()} • {formatFileSize(file.size)}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedGpx(file)}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            Preview
                          </Button>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => generateNavigationLink(file)}
                            className="route-gradient"
                          >
                            <Link className="w-4 h-4 mr-1" />
                            Generate Link
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => deleteGpxFile(file.id)}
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
                <CardTitle>Generated Navigation Links ({generatedLinks.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {generatedLinks.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">
                      No navigation links generated yet.
                    </p>
                  ) : (
                    generatedLinks.map((link) => (
                      <div key={link.token} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h3 className="font-medium">{link.filename}</h3>
                          <p className="text-sm text-muted-foreground">
                            Created {new Date(link.createdAt).toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Expires {new Date(link.expiresAt).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={
                            link.used ? "secondary" : 
                            new Date(link.expiresAt) < new Date() ? "destructive" : 
                            "default"
                          }>
                            {link.used ? "Used" : new Date(link.expiresAt) < new Date() ? "Expired" : "Active"}
                          </Badge>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const url = `${window.location.origin}/navigate/${link.token}`;
                              navigator.clipboard.writeText(url);
                              toast({ title: 'Link copied to clipboard' });
                            }}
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
                      <div key={session.userId} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h3 className="font-medium">User {session.userId.substring(0, 8)}</h3>
                          <p className="text-sm text-muted-foreground">
                            Last update: {new Date(session.timestamp).toLocaleTimeString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Position: {session.lat.toFixed(6)}, {session.lon.toFixed(6)}
                          </p>
                        </div>
                        <Badge className="bg-success text-success-foreground">
                          Navigating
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
                      <h3 className="font-medium">{selectedGpx.originalName}</h3>
                      <Button
                        variant="outline"
                        onClick={() => setSelectedGpx(null)}
                      >
                        Clear Preview
                      </Button>
                    </div>
                    <Map
                      className="h-96"
                      gpxData={selectedGpx.gpxData}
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