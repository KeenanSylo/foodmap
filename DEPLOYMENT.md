# Deployment Guide for Savr

This guide will walk you through deploying the Savr app to production.

## 🚀 Quick Start

Run the setup script to get started:

```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

## 📋 Prerequisites

### Required Accounts
1. **Supabase Account** - [Sign up here](https://supabase.com)
2. **Google Cloud Account** - [Sign up here](https://cloud.google.com)
3. **Mapbox Account** - [Sign up here](https://mapbox.com)
4. **Expo Account** - [Sign up here](https://expo.dev) (for app builds)

### Required Tools
- Node.js v16+
- Expo CLI: `npm install -g @expo/cli`
- Supabase CLI: `npm install -g supabase`
- EAS CLI: `npm install -g eas-cli`

## 🔧 Step-by-Step Setup

### 1. Supabase Project Setup

1. Create a new Supabase project
2. Go to Settings > API and copy:
   - Project URL
   - Anon public key
   - Service role key (keep this secret!)

3. Run the database migration:
   ```sql
   -- Copy and paste the contents of supabase/migrations/001_initial_schema.sql
   -- into the SQL Editor in your Supabase dashboard
   ```

4. Enable Row Level Security (RLS) is already configured in the migration

### 2. Google Cloud Vision API Setup

1. Create a new Google Cloud project
2. Enable the Vision API:
   ```bash
   gcloud services enable vision.googleapis.com
   ```
3. Create an API key:
   - Go to APIs & Services > Credentials
   - Click "Create Credentials" > "API Key"
   - Restrict the key to Vision API only
4. Note down your API key

### 3. Mapbox Setup

1. Create a Mapbox account
2. Go to Account > Access tokens
3. Create a new token with these scopes:
   - `styles:read`
   - `fonts:read`
   - `datasets:read`
   - `geocoding:read`
4. Note down your access token

### 4. Environment Configuration

Create a `.env` file in your project root:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=your_mapbox_token
```

### 5. Supabase Edge Function Deployment

1. Login to Supabase:
   ```bash
   supabase login
   ```

2. Link your project:
   ```bash
   supabase link --project-ref your-project-ref
   ```

3. Set secrets:
   ```bash
   supabase secrets set GOOGLE_VISION_API_KEY=your_google_vision_api_key
   supabase secrets set SERVICE_ROLE_KEY=your_supabase_service_role_key
   ```

4. Deploy the Edge Function:
   ```bash
   supabase functions deploy process-ocr
   ```

### 6. App Assets

Add these files to the `assets/` directory:
- `icon.png` (1024x1024) - App icon
- `splash.png` (1284x2778) - Splash screen
- `adaptive-icon.png` (1024x1024) - Android adaptive icon
- `favicon.png` (48x48) - Web favicon

### 7. Build Configuration

Update `app.json` with your project details:
```json
{
  "expo": {
    "name": "Savr",
    "slug": "savr",
    "owner": "your-expo-username",
    "ios": {
      "bundleIdentifier": "com.yourcompany.savr"
    },
    "android": {
      "package": "com.yourcompany.savr"
    }
  }
}
```

## 📱 Building for Production

### iOS Build

1. Install EAS CLI:
   ```bash
   npm install -g eas-cli
   ```

2. Login to Expo:
   ```bash
   eas login
   ```

3. Configure EAS:
   ```bash
   eas build:configure
   ```

4. Build for iOS:
   ```bash
   eas build --platform ios
   ```

### Android Build

1. Build for Android:
   ```bash
   eas build --platform android
   ```

### Web Build

1. Build for web:
   ```bash
   expo export:web
   ```

2. Deploy to your hosting service (Vercel, Netlify, etc.)

## 🔍 Testing

### Local Development

1. Start the development server:
   ```bash
   npm start
   ```

2. Test on device/simulator:
   ```bash
   npm run ios    # iOS Simulator
   npm run android # Android Emulator
   npm run web    # Web browser
   ```

### Production Testing

1. Test the Edge Function:
   ```bash
   curl -X POST https://your-project.supabase.co/functions/v1/process-ocr \
     -H "Authorization: Bearer your_anon_key" \
     -H "Content-Type: application/json" \
     -d '{"media_id": "test", "image_url": "https://example.com/image.jpg"}'
   ```

2. Test media upload flow:
   - Register a new user
   - Upload a photo
   - Check OCR processing
   - Verify map display

## 🚨 Troubleshooting

### Common Issues

1. **Map not loading**
   - Check Mapbox access token
   - Verify token permissions

2. **OCR not working**
   - Check Google Vision API key
   - Verify API quotas
   - Check Edge Function logs

3. **Upload failures**
   - Check Supabase storage permissions
   - Verify RLS policies

4. **Authentication issues**
   - Check Supabase configuration
   - Verify email settings

### Debug Mode

Enable debug logging:
```env
EXPO_PUBLIC_DEBUG=true
```

### Logs

Check Supabase Edge Function logs:
```bash
supabase functions logs process-ocr
```

## 🔐 Security Checklist

- [ ] API keys are properly restricted
- [ ] RLS policies are enabled
- [ ] Service role key is kept secret
- [ ] Environment variables are not committed
- [ ] HTTPS is enabled for all endpoints
- [ ] Input validation is implemented

## 📊 Monitoring

### Supabase Dashboard
- Monitor database usage
- Check Edge Function performance
- Review authentication metrics

### Google Cloud Console
- Monitor Vision API usage
- Check API quotas
- Review billing

### Mapbox Dashboard
- Monitor API usage
- Check token usage
- Review billing

## 🚀 Going Live

1. **Final Testing**
   - Test all features end-to-end
   - Verify error handling
   - Check performance

2. **App Store Submission**
   - Follow platform guidelines
   - Prepare app store assets
   - Submit for review

3. **Monitoring**
   - Set up error tracking
   - Monitor user feedback
   - Track key metrics

## 📈 Post-Launch

- Monitor app performance
- Collect user feedback
- Plan feature updates
- Scale infrastructure as needed

## 🆘 Support

For deployment issues:
- Check the troubleshooting section
- Review platform documentation
- Contact support channels

Happy deploying! 🎉
