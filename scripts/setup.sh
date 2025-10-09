#!/bin/bash

# Savr App Setup Script
echo "🚀 Setting up Savr - Save and Savor Your Favorite Places"
echo "=================================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm."
    exit 1
fi

# Check if Expo CLI is installed
if ! command -v expo &> /dev/null; then
    echo "📦 Installing Expo CLI..."
    npm install -g @expo/cli
fi

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "📦 Installing Supabase CLI..."
    npm install -g supabase
fi

echo "✅ Prerequisites check completed"

# Install dependencies
echo "📦 Installing project dependencies..."
npm install

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp env.example .env
    echo "⚠️  Please edit .env file with your actual API keys:"
    echo "   - EXPO_PUBLIC_SUPABASE_URL"
    echo "   - EXPO_PUBLIC_SUPABASE_ANON_KEY"
    echo "   - EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN"
else
    echo "✅ .env file already exists"
fi

# Create assets directory if it doesn't exist
if [ ! -d assets ]; then
    echo "📁 Creating assets directory..."
    mkdir assets
    echo "⚠️  Please add the following files to the assets directory:"
    echo "   - icon.png (1024x1024)"
    echo "   - splash.png (1284x2778)"
    echo "   - adaptive-icon.png (1024x1024)"
    echo "   - favicon.png (48x48)"
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Edit .env file with your API keys"
echo "2. Add app icons to the assets directory"
echo "3. Set up your Supabase project:"
echo "   - Create a new Supabase project"
echo "   - Run the migration: supabase/migrations/001_initial_schema.sql"
echo "   - Get your project URL and anon key"
echo "4. Set up Google Cloud Vision API:"
echo "   - Create a Google Cloud project"
echo "   - Enable Vision API"
echo "   - Create an API key"
echo "5. Set up Mapbox:"
echo "   - Create a Mapbox account"
echo "   - Generate an access token"
echo "6. Deploy Supabase Edge Function:"
echo "   - supabase login"
echo "   - supabase link --project-ref YOUR_PROJECT_REF"
echo "   - supabase secrets set GOOGLE_VISION_API_KEY=your_key"
echo "   - supabase secrets set SERVICE_ROLE_KEY=your_key"
echo "   - supabase functions deploy process-ocr"
echo "7. Start the development server:"
echo "   - npm start"
echo ""
echo "Happy coding! 🎊"
