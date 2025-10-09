# Savr - Save and Savor Your Favorite Places

A React Native mobile app that allows users to upload photos/videos from TikTok, Instagram, or their gallery, extract location information using OCR, and save restaurant locations on an interactive map.

## 🚀 Features

- **Authentication**: Secure user registration and login with Supabase Auth
- **Media Upload**: Upload photos and videos from camera or gallery
- **OCR Processing**: Extract text from images using Google Vision API
- **Interactive Map**: View saved restaurants on a Mapbox-powered map
- **Profile Management**: View your uploaded media and OCR results
- **Real-time Updates**: See processing status of your uploads

## 🛠 Tech Stack

### Frontend
- **React Native (Expo)** - Cross-platform mobile development
- **TypeScript** - Type-safe development
- **React Navigation** - Screen navigation
- **Mapbox** - Interactive maps and markers
- **Expo Image Picker** - Camera and gallery access
- **Expo SecureStore** - Secure local storage

### Backend
- **Supabase** - Database, authentication, and storage
- **Supabase Edge Functions** - Serverless functions for OCR processing
- **Google Cloud Vision API** - Text extraction from images

## 📋 Prerequisites

Before running this project, you'll need:

1. **Node.js** (v16 or higher)
2. **Expo CLI**: `npm install -g @expo/cli`
3. **Supabase Account**: [Create account](https://supabase.com)
4. **Google Cloud Account**: [Create account](https://cloud.google.com)
5. **Mapbox Account**: [Create account](https://mapbox.com)

## 🔧 Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd foodmap
npm install
```

### 2. Supabase Setup

1. Create a new Supabase project
2. Run the database migration:
   ```sql
   -- Copy and run the contents of supabase/migrations/001_initial_schema.sql
   ```
3. Get your project URL and anon key from Settings > API

### 3. Google Cloud Vision API Setup

1. Create a new Google Cloud project
2. Enable the Vision API
3. Create an API key in the Google Cloud Console
4. Restrict the API key to Vision API only

### 4. Mapbox Setup

1. Create a Mapbox account
2. Generate an access token
3. Optionally create a download token for the app

### 5. Environment Configuration

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=your_mapbox_access_token
```

### 6. Supabase Edge Function Setup

1. Install Supabase CLI: `npm install -g supabase`
2. Login to Supabase: `supabase login`
3. Link your project: `supabase link --project-ref your-project-ref`
4. Set secrets for the Edge Function:
   ```bash
   supabase secrets set GOOGLE_VISION_API_KEY=your_google_vision_api_key
   supabase secrets set SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```
5. Deploy the Edge Function:
   ```bash
   supabase functions deploy process-ocr
   ```

## 🚀 Running the App

### Development

```bash
# Start the Expo development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run on web
npm run web
```

### Production Build

```bash
# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

## 📱 App Structure

```
foodmap/
├── app/                    # App screens and navigation
│   ├── auth/              # Authentication screens
│   ├── import/            # Media upload screen
│   ├── map/               # Map view screen
│   ├── profile/           # User profile screen
│   └── navigation/        # Navigation configuration
├── lib/                   # Utility libraries
│   ├── supabase.ts        # Supabase client configuration
│   ├── mapbox.ts          # Mapbox configuration
│   └── mediaUpload.ts     # Media upload utilities
├── functions/             # Supabase Edge Functions
│   └── process-ocr/       # OCR processing function
├── types/                 # TypeScript type definitions
│   └── database.ts        # Database schema types
└── supabase/              # Database migrations
    └── migrations/
```

## 🔄 App Flow

1. **Authentication**: Users register/login with email and password
2. **Media Upload**: Users can take photos or select from gallery
3. **OCR Processing**: Uploaded media is processed by the Edge Function
4. **Text Extraction**: Google Vision API extracts text from images
5. **Map Display**: Restaurants are displayed as markers on the map
6. **Profile View**: Users can view their uploaded media and results

## 🗄️ Database Schema

### Tables

- **restaurants**: Stores restaurant information with location data
- **media**: Stores user-uploaded media with OCR results
- **place_cache**: Caches location data for performance

### Row Level Security (RLS)

- Users can only access their own media
- All users can view restaurants
- Service role has full access for Edge Functions

## 🔐 Security Features

- **Row Level Security**: Database-level access control
- **Secure Storage**: User sessions stored in Expo SecureStore
- **API Key Protection**: Sensitive keys only in Edge Functions
- **Input Validation**: All user inputs are validated

## 🚨 Troubleshooting

### Common Issues

1. **Map not loading**: Check Mapbox access token
2. **OCR not working**: Verify Google Vision API key and quotas
3. **Upload failures**: Check Supabase storage permissions
4. **Authentication issues**: Verify Supabase configuration

### Debug Mode

Enable debug logging by setting:
```env
EXPO_PUBLIC_DEBUG=true
```

## 📈 Future Enhancements

- [ ] Restaurant name extraction from OCR text
- [ ] Location geocoding for extracted restaurant names
- [ ] Social features (sharing, following users)
- [ ] Advanced filtering and search
- [ ] Offline support
- [ ] Push notifications for processing updates

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support, email support@savr.app or create an issue in the repository.
