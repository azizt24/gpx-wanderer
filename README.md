# GPX Navigation System

A web-based GPS navigation application that allows users to upload GPX files, generate shareable navigation links, and provide turn-by-turn directions.

## 🚀 Features

- **GPX File Upload**: Import GPS tracks and routes
- **Shareable Navigation Links**: Generate secure tokens for navigation sessions  
- **Turn-by-Turn Navigation**: Real-time GPS navigation with voice instructions
- **Admin Dashboard**: Monitor active navigation sessions
- **Mobile-Friendly**: Responsive design works on all devices
- **Real-Time Tracking**: WebSocket-based location updates

## 📋 Requirements

- Node.js 18+ and npm
- Modern web browser with GPS support
- Internet connection for map tiles

## 🛠️ Installation

After downloading from GitHub, follow these steps:

```bash
# 1. Navigate to project directory
cd your-project-name

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

The application will be available at `http://localhost:8080`

## 📦 Dependencies

This project uses:
- **React 18** - Frontend framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Leaflet** - Interactive maps
- **React Router** - Client-side routing
- **TanStack Query** - Data fetching

## 🚀 Deployment Options

### Option 1: Lovable Platform (Recommended)
1. Push your changes to GitHub
2. Open [Lovable](https://lovable.dev)
3. Click **Publish** button
4. Your app will be live at `yourapp.lovable.app`

### Option 2: Vercel
```bash
npm install -g vercel
vercel --prod
```

### Option 3: Netlify
```bash
npm run build
# Upload dist/ folder to Netlify
```

### Option 4: Traditional Hosting
```bash
npm run build
# Upload dist/ folder to your web server
```

## 🔧 Environment Setup

For full functionality, you may need:
- **Supabase** (for persistent storage)
- **Custom Domain** (optional)

## 📖 Usage

1. **Admin Dashboard**: Navigate to `/admin` to upload GPX files
2. **Generate Links**: Create navigation tokens for sharing
3. **Navigation**: Share the generated links via phone/messaging
4. **Mobile Navigation**: Recipients open links on mobile devices for GPS navigation

## 🌐 Browser Requirements

- GPS/Location services support
- Modern JavaScript (ES6+)
- WebSocket support for real-time features

## 📱 Mobile Usage

The app is fully responsive and optimized for mobile devices. Users can:
- Access navigation links on any smartphone
- Get turn-by-turn directions
- Use GPS tracking for real-time positioning

## 🔗 Links

- **Documentation**: [Lovable Docs](https://docs.lovable.dev/)
- **Support**: [Discord Community](https://discord.com/channels/1119885301872070706/1280461670979993613)

## 📄 License

This project is open source and available under the MIT License.