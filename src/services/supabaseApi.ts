import { supabase } from "@/integrations/supabase/client";
<<<<<<< HEAD
import { SupabaseClient, SupabaseRealtimePayload } from '@supabase/supabase-js';
=======
>>>>>>> ed4e41b764ecd0bd3a38149e4df9a61a4b859f7c

export interface GPXFile {
  id: string;
  filename: string;
<<<<<<< HEAD
  data: string;
  uploadedAt: string;
=======
  original_name: string;
  uploaded_at: string;
  size: number;
  file_path: string;
>>>>>>> ed4e41b764ecd0bd3a38149e4df9a61a4b859f7c
}

export interface NavigationLink {
  id: string;
  token: string;
<<<<<<< HEAD
  gpxFileId: string;
  createdAt: string;
=======
  gpx_file_id: string;
  filename: string;
  used: boolean;
  expires_at: string;
  created_at: string;
>>>>>>> ed4e41b764ecd0bd3a38149e4df9a61a4b859f7c
}

export interface UserSession {
  id: string;
  token: string;
<<<<<<< HEAD
  location: [number, number];
  startedAt: string;
  completedAt?: string;
}

export class RealTimeService {
  private channel: ReturnType<SupabaseClient['channel']> | null = null;
  private listeners: Array<(data: { type: string; payload: unknown }) => void> = [];

  constructor(private supabase: SupabaseClient) {}

  connect(token?: string): Promise<void> {
    return new Promise((resolve) => {
      this.channel = this.supabase.channel('user-sessions-changes')
=======
  user_id: string;
  lat: number;
  lon: number;
  status: 'navigating' | 'completed' | 'expired';
  created_at: string;
  updated_at: string;
}

// Real-time WebSocket service for live updates
class RealTimeService {
  private channel: any = null;
  private listeners: ((data: any) => void)[] = [];

  connect(token?: string): Promise<void> {
    return new Promise((resolve) => {
      this.channel = supabase.channel('user-sessions-changes')
>>>>>>> ed4e41b764ecd0bd3a38149e4df9a61a4b859f7c
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'user_sessions'
<<<<<<< HEAD
        }, (payload: SupabaseRealtimePayload<unknown>) => {
=======
        }, (payload) => {
>>>>>>> ed4e41b764ecd0bd3a38149e4df9a61a4b859f7c
          this.listeners.forEach(listener => {
            listener({
              type: 'userLocationUpdate',
              payload: payload.new || payload.old
            });
          });
        })
<<<<<<< HEAD
        .subscribe((status: string) => {
=======
        .subscribe((status) => {
>>>>>>> ed4e41b764ecd0bd3a38149e4df9a61a4b859f7c
          if (status === 'SUBSCRIBED') {
            console.log('Real-time connection established', token ? `for token: ${token}` : '(admin)');
            resolve();
          }
        });
    });
  }

  disconnect(): void {
    if (this.channel) {
<<<<<<< HEAD
      this.supabase.removeChannel(this.channel);
=======
      supabase.removeChannel(this.channel);
>>>>>>> ed4e41b764ecd0bd3a38149e4df9a61a4b859f7c
      this.channel = null;
    }
    this.listeners = [];
    console.log('Real-time connection disconnected');
  }

<<<<<<< HEAD
  send(data: unknown): void {
=======
  send(data: any): void {
>>>>>>> ed4e41b764ecd0bd3a38149e4df9a61a4b859f7c
    // Location updates are handled via updateUserLocation API call
    console.log('Real-time sending:', data);
  }

<<<<<<< HEAD
  onMessage(callback: (data: { type: string; payload: unknown }) => void): void {
=======
  onMessage(callback: (data: any) => void): void {
>>>>>>> ed4e41b764ecd0bd3a38149e4df9a61a4b859f7c
    this.listeners.push(callback);
  }

  isConnectedState(): boolean {
    return this.channel !== null;
  }
}

// Supabase API functions
export const supabaseApi = {
  // GPX file operations
  uploadGpxFile: async (file: File): Promise<GPXFile> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${file.name}`;
    const filePath = `${fileName}`;

    // Upload file to Supabase storage
    const { error: uploadError } = await supabase.storage
      .from('gpx-files')
      .upload(filePath, file);

    if (uploadError) {
      throw new Error(`Upload failed: ${uploadError.message}`);
    }

    // Insert file record into database
    const { data, error } = await supabase
      .from('gpx_files')
      .insert({
        filename: fileName,
        original_name: file.name,
        size: file.size,
        file_path: filePath
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Database insert failed: ${error.message}`);
    }

    return {
      id: data.id,
      filename: data.filename,
      original_name: data.original_name,
      uploaded_at: data.uploaded_at,
      size: data.size,
      file_path: data.file_path
    };
  },

  getGpxFiles: async (): Promise<GPXFile[]> => {
    const { data, error } = await supabase
      .from('gpx_files')
      .select('*')
      .order('uploaded_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch GPX files: ${error.message}`);
    }

    return data.map(file => ({
      id: file.id,
      filename: file.filename,
      original_name: file.original_name,
      uploaded_at: file.uploaded_at,
      size: file.size,
      file_path: file.file_path
    }));
  },

  deleteGpxFile: async (id: string): Promise<void> => {
    // Get file path first
    const { data: fileData, error: fetchError } = await supabase
      .from('gpx_files')
      .select('file_path')
      .eq('id', id)
      .single();

    if (fetchError) {
      throw new Error(`Failed to fetch file data: ${fetchError.message}`);
    }

    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from('gpx-files')
      .remove([fileData.file_path]);

    if (storageError) {
      throw new Error(`Failed to delete from storage: ${storageError.message}`);
    }

    // Delete from database (this will cascade to navigation_links)
    const { error: dbError } = await supabase
      .from('gpx_files')
      .delete()
      .eq('id', id);

    if (dbError) {
      throw new Error(`Failed to delete from database: ${dbError.message}`);
    }
  },

  // Get GPX file content
  getGpxFileContent: async (filePath: string): Promise<string> => {
    const { data, error } = await supabase.storage
      .from('gpx-files')
      .download(filePath);

    if (error) {
      throw new Error(`Failed to download GPX file: ${error.message}`);
    }

    return await data.text();
  },

  // Navigation link operations
  generateNavigationLink: async (gpxFileId: string, filename: string): Promise<NavigationLink> => {
    const token = `nav_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const { data, error } = await supabase
      .from('navigation_links')
      .insert({
        token,
        gpx_file_id: gpxFileId,
        filename,
        expires_at: expiresAt
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to generate navigation link: ${error.message}`);
    }

    return {
      id: data.id,
      token: data.token,
      gpx_file_id: data.gpx_file_id,
      filename: data.filename,
      used: data.used,
      expires_at: data.expires_at,
      created_at: data.created_at
    };
  },

  getNavigationLinks: async (): Promise<NavigationLink[]> => {
    const { data, error } = await supabase
      .from('navigation_links')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch navigation links: ${error.message}`);
    }

    return data.map(link => ({
      id: link.id,
      token: link.token,
      gpx_file_id: link.gpx_file_id,
      filename: link.filename,
      used: link.used,
      expires_at: link.expires_at,
      created_at: link.created_at
    }));
  },

  getNavigationByToken: async (token: string): Promise<{ gpxData: string; filename: string } | null> => {
    // Get navigation link
    const { data: linkData, error: linkError } = await supabase
      .from('navigation_links')
      .select(`
        *,
        gpx_files (
          original_name,
          file_path
        )
      `)
      .eq('token', token)
      .single();

    if (linkError || !linkData) {
      return null;
    }

    // Check if link is valid (not used and not expired)
    if (linkData.used || new Date(linkData.expires_at) < new Date()) {
      return null;
    }

    // Mark link as used
    const { error: updateError } = await supabase
      .from('navigation_links')
      .update({ used: true })
      .eq('token', token);

    if (updateError) {
      throw new Error(`Failed to mark link as used: ${updateError.message}`);
    }

    // Get GPX file content
    const gpxData = await supabaseApi.getGpxFileContent(linkData.gpx_files.file_path);

    return {
      gpxData,
      filename: linkData.gpx_files.original_name
    };
  },

  // User session operations
  getUserSessions: async (): Promise<UserSession[]> => {
    const { data, error } = await supabase
      .from('user_sessions')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch user sessions: ${error.message}`);
    }

    return data.map(session => ({
      id: session.id,
      token: session.token,
      user_id: session.user_id,
      lat: session.lat,
      lon: session.lon,
      status: session.status as 'navigating' | 'completed' | 'expired',
      created_at: session.created_at,
      updated_at: session.updated_at
    }));
  },

  updateUserLocation: async (token: string, lat: number, lon: number): Promise<void> => {
    const userId = `user_${Math.random().toString(36).substr(2, 8)}`;

    // First try to update existing session
    const { data: existingSession } = await supabase
      .from('user_sessions')
      .select('id')
      .eq('token', token)
      .single();

    if (existingSession) {
      // Update existing session
      const { error } = await supabase
        .from('user_sessions')
        .update({
          lat,
          lon,
          updated_at: new Date().toISOString()
        })
        .eq('token', token);

      if (error) {
        throw new Error(`Failed to update user location: ${error.message}`);
      }
    } else {
      // Create new session
      const { error } = await supabase
        .from('user_sessions')
        .insert({
          token,
          user_id: userId,
          lat,
          lon,
          status: 'navigating'
        });

      if (error) {
        throw new Error(`Failed to create user session: ${error.message}`);
      }
    }
  }
};

// Export singleton real-time service
export const realTimeService = new RealTimeService();