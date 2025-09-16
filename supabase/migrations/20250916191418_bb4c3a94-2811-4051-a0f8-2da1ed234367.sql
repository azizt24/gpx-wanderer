-- Create tables for GPX navigation system

-- GPX Files table
CREATE TABLE public.gpx_files (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  size INTEGER NOT NULL,
  file_path TEXT NOT NULL, -- Supabase storage path
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Navigation Links table
CREATE TABLE public.navigation_links (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  gpx_file_id UUID NOT NULL REFERENCES public.gpx_files(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  used BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- User Sessions table for tracking navigation progress
CREATE TABLE public.user_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  token TEXT NOT NULL,
  user_id TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lon DOUBLE PRECISION NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('navigating', 'completed', 'expired')) DEFAULT 'navigating',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.gpx_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;

-- Create policies (public access for now, can be restricted later)
CREATE POLICY "GPX files are publicly accessible" ON public.gpx_files FOR ALL USING (true);
CREATE POLICY "Navigation links are publicly accessible" ON public.navigation_links FOR ALL USING (true);  
CREATE POLICY "User sessions are publicly accessible" ON public.user_sessions FOR ALL USING (true);

-- Create indexes for better performance
CREATE INDEX idx_navigation_links_token ON public.navigation_links(token);
CREATE INDEX idx_navigation_links_expires_at ON public.navigation_links(expires_at);
CREATE INDEX idx_user_sessions_token ON public.user_sessions(token);
CREATE INDEX idx_user_sessions_updated_at ON public.user_sessions(updated_at);

-- Create storage bucket for GPX files
INSERT INTO storage.buckets (id, name, public) VALUES ('gpx-files', 'gpx-files', true);

-- Create policies for GPX file storage
CREATE POLICY "GPX files are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'gpx-files');
CREATE POLICY "Anyone can upload GPX files" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'gpx-files');
CREATE POLICY "Anyone can update GPX files" ON storage.objects FOR UPDATE USING (bucket_id = 'gpx-files');
CREATE POLICY "Anyone can delete GPX files" ON storage.objects FOR DELETE USING (bucket_id = 'gpx-files');

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_gpx_files_updated_at
  BEFORE UPDATE ON public.gpx_files
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_navigation_links_updated_at
  BEFORE UPDATE ON public.navigation_links
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_sessions_updated_at
  BEFORE UPDATE ON public.user_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for user_sessions table for live tracking
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_sessions;
ALTER TABLE public.user_sessions REPLICA IDENTITY FULL;