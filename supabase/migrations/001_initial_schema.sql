-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create restaurants table
CREATE TABLE restaurants (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    place_provider TEXT NOT NULL DEFAULT 'google',
    place_id TEXT NOT NULL,
    tags TEXT[] DEFAULT '{}',
    created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create media table
CREATE TABLE media (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE SET NULL,
    storage_path TEXT NOT NULL,
    source_app TEXT NOT NULL CHECK (source_app IN ('tiktok', 'instagram', 'gallery')),
    type TEXT NOT NULL CHECK (type IN ('video', 'photo')),
    ocr_text TEXT,
    status TEXT DEFAULT 'uploaded' CHECK (status IN ('uploaded', 'processing', 'done', 'error')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create place_cache table
CREATE TABLE place_cache (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    normalized_query TEXT NOT NULL,
    name TEXT NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    country TEXT NOT NULL,
    city TEXT NOT NULL,
    provider TEXT DEFAULT 'google',
    place_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(normalized_query, provider)
);

-- Create indexes for better performance
CREATE INDEX idx_restaurants_created_by ON restaurants(created_by);
CREATE INDEX idx_restaurants_location ON restaurants(lat, lng);
CREATE INDEX idx_media_user_id ON media(user_id);
CREATE INDEX idx_media_restaurant_id ON media(restaurant_id);
CREATE INDEX idx_media_status ON media(status);
CREATE INDEX idx_place_cache_query ON place_cache(normalized_query);

-- Enable Row Level Security
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;
ALTER TABLE place_cache ENABLE ROW LEVEL SECURITY;

-- RLS Policies for restaurants
CREATE POLICY "Users can view all restaurants" ON restaurants
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own restaurants" ON restaurants
    FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own restaurants" ON restaurants
    FOR UPDATE USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their own restaurants" ON restaurants
    FOR DELETE USING (auth.uid() = created_by);

-- RLS Policies for media
CREATE POLICY "Users can view their own media" ON media
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own media" ON media
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own media" ON media
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own media" ON media
    FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for place_cache (read-only for users, full access for service role)
CREATE POLICY "Users can view place cache" ON place_cache
    FOR SELECT USING (true);

CREATE POLICY "Service role can manage place cache" ON place_cache
    FOR ALL USING (auth.role() = 'service_role');

-- Create storage bucket for media files
INSERT INTO storage.buckets (id, name, public) VALUES ('media', 'media', false);

-- Storage policies for media bucket
CREATE POLICY "Users can upload their own media" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'media' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can view their own media" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'media' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can update their own media" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'media' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can delete their own media" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'media' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );
