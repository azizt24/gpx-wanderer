// Mock API service to simulate backend functionality
// In a real implementation, these would be HTTP requests to your Node.js backend

export interface GPXFile {
  id: string;
  filename: string;
  originalName: string;
  uploadedAt: string;
  size: number;
  gpxData: string;
}

export interface NavigationLink {
  token: string;
  gpxFileId: string;
  filename: string;
  used: boolean;
  expiresAt: string;
  createdAt: string;
}

export interface UserSession {
  token: string;
  userId: string;
  lat: number;
  lon: number;
  timestamp: string;
  status: 'navigating' | 'completed' | 'expired';
}

// Mock WebSocket service for real-time updates
class MockWebSocketService {
  private listeners: Array<(data: { type: string; payload: unknown }) => void> = [];
  private isConnected = false;

  connect(token?: string): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.isConnected = true;
        console.log('Mock WebSocket connected', token ? `for token: ${token}` : '(admin)');
        resolve();
      }, 500);
    });
  }

  disconnect(): void {
    this.isConnected = false;
    this.listeners = [];
    console.log('Mock WebSocket disconnected');
  }

  send(data: { type: string; payload: unknown }): void {
    if (!this.isConnected) return;

    console.log('Mock WebSocket sending:', data);

    // Simulate server response for GPS updates
    if (data.type === 'gpsUpdate') {
      setTimeout(() => {
        this.listeners.forEach(listener => {
          listener({
            type: 'userLocationUpdate',
            payload: data.payload
          });
        });
      }, 100);
    }
  }

  onMessage(callback: (data: { type: string; payload: unknown }) => void): void {
    this.listeners.push(callback);
  }

  isConnectedState(): boolean {
    return this.isConnected;
  }
}

// Mock API functions
export const mockApi = {
  // GPX file operations
  uploadGpxFile: async (file: File): Promise<GPXFile> => {
    const content = await file.text();
    
    return new Promise((resolve) => {
      setTimeout(() => {
        const gpxFile: GPXFile = {
          id: `gpx_${Date.now()}`,
          filename: `${Date.now()}_${file.name}`,
          originalName: file.name,
          uploadedAt: new Date().toISOString(),
          size: file.size,
          gpxData: content,
        };
        resolve(gpxFile);
      }, 1000);
    });
  },

  getGpxFiles: async (): Promise<GPXFile[]> => {
    // Return mock GPX files from localStorage or generate demo data
    const stored = localStorage.getItem('gpxFiles');
    if (stored) {
      return JSON.parse(stored);
    }
    return [];
  },

  deleteGpxFile: async (id: string): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const stored = localStorage.getItem('gpxFiles');
        if (stored) {
          const files = JSON.parse(stored);
          const filtered = files.filter((f: GPXFile) => f.id !== id);
          localStorage.setItem('gpxFiles', JSON.stringify(filtered));
        }
        resolve();
      }, 500);
    });
  },

  // Navigation link operations
  generateNavigationLink: async (gpxFileId: string, filename: string): Promise<NavigationLink> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const link: NavigationLink = {
          token: `nav_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          gpxFileId,
          filename,
          used: false,
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          createdAt: new Date().toISOString(),
        };
        
        // Store in localStorage for demo
        const stored = localStorage.getItem('navigationLinks');
        const links = stored ? JSON.parse(stored) : [];
        links.unshift(link);
        localStorage.setItem('navigationLinks', JSON.stringify(links));
        
        resolve(link);
      }, 500);
    });
  },

  getNavigationLinks: async (): Promise<NavigationLink[]> => {
    const stored = localStorage.getItem('navigationLinks');
    return stored ? JSON.parse(stored) : [];
  },

  getNavigationByToken: async (token: string): Promise<{ gpxData: string; filename: string } | null> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const stored = localStorage.getItem('navigationLinks');
        const links: NavigationLink[] = stored ? JSON.parse(stored) : [];
        
        const link = links.find(l => l.token === token);
        if (!link || link.used || new Date(link.expiresAt) < new Date()) {
          resolve(null);
          return;
        }

        // Mark as used
        link.used = true;
        localStorage.setItem('navigationLinks', JSON.stringify(links));

        // Get GPX data
        const gpxStored = localStorage.getItem('gpxFiles');
        const gpxFiles: GPXFile[] = gpxStored ? JSON.parse(gpxStored) : [];
        const gpxFile = gpxFiles.find(f => f.id === link.gpxFileId);

        if (gpxFile) {
          resolve({
            gpxData: gpxFile.gpxData,
            filename: gpxFile.originalName
          });
        } else {
          resolve(null);
        }
      }, 800);
    });
  },

  // User session operations
  getUserSessions: async (): Promise<UserSession[]> => {
    const stored = localStorage.getItem('userSessions');
    return stored ? JSON.parse(stored) : [];
  },

  updateUserLocation: async (token: string, lat: number, lon: number): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const stored = localStorage.getItem('userSessions');
        const sessions: UserSession[] = stored ? JSON.parse(stored) : [];
        
        const existingSession = sessions.find(s => s.token === token);
        if (existingSession) {
          existingSession.lat = lat;
          existingSession.lon = lon;
          existingSession.timestamp = new Date().toISOString();
        } else {
          sessions.push({
            token,
            userId: `user_${Math.random().toString(36).substr(2, 8)}`,
            lat,
            lon,
            timestamp: new Date().toISOString(),
            status: 'navigating'
          });
        }
        
        localStorage.setItem('userSessions', JSON.stringify(sessions));
        resolve();
      }, 100);
    });
  }
};

// Export singleton WebSocket service
export const mockWebSocket = new MockWebSocketService();

// Sample GPX data for demo purposes
export const sampleGpxData = `<?xml version="1.0"?>
<gpx version="1.1" creator="GPX Navigation Demo">
  <metadata>
    <name>Central Park Loop</name>
    <desc>A scenic route through Central Park, NYC</desc>
  </metadata>
  <trk>
    <name>Central Park Loop</name>
    <desc>Starting from Columbus Circle, through the park, and back</desc>
    <trkseg>
      <trkpt lat="40.7681" lon="-73.9819"><ele>15</ele><time>2024-01-01T12:00:00Z</time></trkpt>
      <trkpt lat="40.7697" lon="-73.9810"><ele>18</ele><time>2024-01-01T12:02:00Z</time></trkpt>
      <trkpt lat="40.7716" lon="-73.9792"><ele>22</ele><time>2024-01-01T12:04:00Z</time></trkpt>
      <trkpt lat="40.7736" lon="-73.9765"><ele>25</ele><time>2024-01-01T12:06:00Z</time></trkpt>
      <trkpt lat="40.7751" lon="-73.9734"><ele>28</ele><time>2024-01-01T12:08:00Z</time></trkpt>
      <trkpt lat="40.7764" lon="-73.9710"><ele>30</ele><time>2024-01-01T12:10:00Z</time></trkpt>
      <trkpt lat="40.7773" lon="-73.9682"><ele>32</ele><time>2024-01-01T12:12:00Z</time></trkpt>
      <trkpt lat="40.7779" lon="-73.9650"><ele>35</ele><time>2024-01-01T12:14:00Z</time></trkpt>
      <trkpt lat="40.7783" lon="-73.9615"><ele>38</ele><time>2024-01-01T12:16:00Z</time></trkpt>
      <trkpt lat="40.7785" lon="-73.9580"><ele>40</ele><time>2024-01-01T12:18:00Z</time></trkpt>
      <trkpt lat="40.7784" lon="-73.9545"><ele>42</ele><time>2024-01-01T12:20:00Z</time></trkpt>
      <trkpt lat="40.7781" lon="-73.9512"><ele>44</ele><time>2024-01-01T12:22:00Z</time></trkpt>
      <trkpt lat="40.7776" lon="-73.9481"><ele>46</ele><time>2024-01-01T12:24:00Z</time></trkpt>
      <trkpt lat="40.7768" lon="-73.9453"><ele>48</ele><time>2024-01-01T12:26:00Z</time></trkpt>
      <trkpt lat="40.7757" lon="-73.9428"><ele>50</ele><time>2024-01-01T12:28:00Z</time></trkpt>
    </trkseg>
  </trk>
</gpx>`;

// Initialize demo data if none exists
export const initializeDemoData = () => {
  const hasGpxFiles = localStorage.getItem('gpxFiles');
  if (!hasGpxFiles) {
    const demoFile: GPXFile = {
      id: 'demo_gpx_1',
      filename: 'demo_central_park_loop.gpx',
      originalName: 'Central Park Loop.gpx',
      uploadedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      size: sampleGpxData.length,
      gpxData: sampleGpxData,
    };
    
    localStorage.setItem('gpxFiles', JSON.stringify([demoFile]));
  }
};