# 🎬 ChillTogether - Modern Video Chat & Collaboration Platform

A stunning, modern real-time video chat and collaboration platform built with React 18, Spring Boot, Supabase, and WebRTC. Create rooms, share screens, chat in real-time, and collaborate seamlessly with friends and colleagues!

![ChillTogether Screenshot](https://via.placeholder.com/800x400/667eea/ffffff?text=ChillTogether+Screenshot)

## ✨ Features

### 🎯 Core Features
- **Room Management**: Create and join rooms with unique IDs and customizable settings
- **Video/Audio Calls**: High-quality WebRTC-based peer-to-peer communication
- **Screen Sharing**: Share your screen with crystal clear quality and audio
- **Real-time Chat**: Instant messaging with message history and emoji support
- **User Authentication**: Secure JWT-based authentication with OTP verification
- **Admin Dashboard**: Comprehensive admin controls and analytics

### 🎨 Design Features
- **Modern UI/UX**: Glassmorphism design with smooth animations
- **Dark/Light Mode**: Toggle between themes with system preference detection
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Accessibility**: WCAG compliant with keyboard navigation and screen reader support
- **Smooth Animations**: Framer Motion powered transitions and micro-interactions

### 🔧 Technical Features
- **Real-time Updates**: Live participant count, status updates, and chat
- **Media Controls**: Mute/unmute, camera on/off, screen share, HD quality settings
- **Error Handling**: Graceful fallbacks and user-friendly error messages
- **Performance Optimized**: Code splitting, lazy loading, and efficient rendering
- **PWA Ready**: Offline support and app-like experience
- **Production-Ready**: Comprehensive security, monitoring, and scalability features

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ and npm
- Supabase account
- Modern browser with WebRTC support

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/chill-together.git
   cd chill-together/frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env.local
   ```
   
   Update the environment variables:
   ```env
   REACT_APP_SUPABASE_URL=your_supabase_url
   REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Database Setup**

    Run the organized SQL scripts in your Supabase SQL editor in this order:

    1. **[`database/schema.sql`](database/schema.sql)** - Creates all core tables, indexes, and constraints
    2. **[`database/security.sql`](database/security.sql)** - Applies Row Level Security policies and permissions
    3. **[`database/functions.sql`](database/functions.sql)** - Adds database functions and triggers
    4. **[`database/setup.sql`](database/setup.sql)** - Configures Supabase-specific settings and migrations

    These scripts provide a complete, production-ready database setup with proper security, performance optimizations, and real-time capabilities.

5. **Start the development server**
   ```bash
   npm start
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks, context, and concurrent features
- **JavaScript (ES6+)** - Modern JavaScript with async/await and modules
- **Tailwind CSS** - Utility-first CSS framework with custom design system
- **Framer Motion** - Smooth animations and transitions
- **React Router v6** - Client-side routing with future flags
- **React Hot Toast** - Beautiful toast notifications
- **Custom Hooks** - Reusable logic for media queries and common functionality

### Backend & Database
- **Spring Boot 3.0** - Production-ready Java backend
- **Supabase** - Backend-as-a-Service with PostgreSQL
  - JWT Authentication & User Management
  - Real-time subscriptions via WebSockets
  - Row-Level Security (RLS) policies
  - RESTful API endpoints

### Real-time Communication
- **WebRTC** - Native browser peer-to-peer video/audio communication
- **WebSockets** - Real-time messaging and signaling
- **STOMP over WebSocket** - Protocol for WebSocket communication
- **Custom WebRTC Service** - Media stream management and peer connections

### Styling & UI
- **Tailwind CSS** - Responsive design system with custom theme
- **Glassmorphism Design** - Modern translucent UI aesthetic
- **Custom Components** - Reusable Button, Input, Card, Modal components
- **Theme Context** - Dark/light mode with system preference detection
- **Responsive Breakpoints** - Mobile-first design approach

## 📁 Project Structure

```
frontend/
├── public/                 # Static assets
│   ├── index.html         # Main HTML template
│   ├── manifest.json      # PWA manifest
│   ├── logo.jpg           # App logo
│   └── system-test.html   # System testing page
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── ui/           # Basic UI components (Button, Input, Card, Modal)
│   │   └── room/         # Room-specific components (VideoGrid, Chat, RoomControls)
│   ├── contexts/         # React contexts
│   │   └── ThemeContext.jsx # Theme management (dark/light mode)
│   ├── hooks/            # Custom React hooks
│   │   └── useCommon.js  # Common utilities hook
│   ├── pages/            # Main page components
│   │   ├── AuthPage.jsx  # Authentication page
│   │   ├── HomePage.jsx  # Home/dashboard page
│   │   ├── RoomPageNew.jsx # Main room interface
│   │   └── ...           # Other pages
│   ├── services/         # API and external services
│   │   ├── apiService.js # REST API client
│   │   ├── webrtcService.js # WebRTC media management
│   │   └── supabaseClient.js # Supabase client
│   ├── utils/            # Helper functions
│   │   └── helpers.js    # Utility functions
│   ├── App.jsx           # Main app component
│   ├── App.css           # Global styles
│   └── index.js          # App entry point
├── config/                # Configuration files
│   └── .env.example       # Environment variables template
├── tailwind.config.js     # Tailwind CSS configuration
├── postcss.config.js      # PostCSS configuration
├── package.json           # Dependencies and scripts
└── .eslintrc.json         # ESLint configuration
```

## 🎨 Component Architecture

### UI Components (`src/components/ui/`)
- **Button** - Versatile button with variants (primary, secondary, danger, glow), loading states, and smooth animations
- **Input** - Form inputs with validation, error states, icons, and accessibility features
- **Card** - Container component with glassmorphism effects and immersive variants
- **Modal** - Reusable modal with animations, icons, and responsive design
- **Loading** - Spinner and skeleton loading states with custom animations
- **ThemeToggle** - Dark/light mode switcher with system preference detection

### Room Components (`src/components/room/`)
- **VideoGrid** - Responsive video tile layout with participant management
- **Chat** - Real-time messaging interface with message history
- **RoomControls** - Media controls (mute, video, screen share) and room actions
- **RoomSettingsModal** - Comprehensive room configuration modal

### Page Components (`src/pages/`)
- **LandingPage** - Welcome page with feature overview
- **HomePage** - Dashboard with room management
- **RoomPageNew** - Main video chat interface with full functionality
- **AuthPage** - Authentication with OTP verification
- **AdminDashboard** - Administrative controls and analytics
- **MembershipPage** - Subscription and membership management

## 🔧 Configuration

### Tailwind CSS
The project uses a custom Tailwind configuration with:
- Custom color palette
- Dark mode support
- Responsive breakpoints
- Animation keyframes
- Glassmorphism utilities

### Environment Variables
```env
# Supabase Configuration
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key

# Backend API Configuration
REACT_APP_BACKEND_URL=http://localhost:8080/api

# Feature Flags
REACT_APP_ENABLE_SCREEN_SHARE=true
REACT_APP_DEFAULT_THEME=dark
```

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push

### Netlify
1. Build the project: `npm run build`
2. Deploy the `build` folder to Netlify
3. Set environment variables in Netlify dashboard

### Docker
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🧪 Testing

### Unit Tests
Run the test suite:
```bash
npm test
```

### Build Verification
Build for production:
```bash
npm run build
```

### Code Quality
Lint code:
```bash
npm run lint
npm run lint:fix
```

### System Testing
Run end-to-end system tests:
```bash
# Open the system test page in browser
open frontend/public/system-test.html
```

### Testing Stack
- **ESLint** - Code linting and style enforcement
- **Jest** - Unit testing framework (configured)
- **React Testing Library** - Component testing utilities
- **System Tests** - Manual end-to-end testing

## 🎯 Performance Optimization

### Build Metrics (Latest)
- **Main Bundle**: ~96KB (gzipped)
- **Total JS**: ~300KB (gzipped)
- **CSS**: ~15KB (gzipped)
- **Build Time**: < 30 seconds
- **ESLint**: ✅ 0 warnings/errors

### Bundle Analysis
```bash
npm run build
npx bundle-analyzer build/static/js/*.js
```

### Optimization Techniques Implemented
- **Code Splitting** - Lazy loading with React.lazy() for all pages
- **Tree Shaking** - Automatic removal of unused code
- **Compression** - Gzip compression enabled
- **Efficient Rendering** - React.memo, useCallback, useMemo optimization
- **Memory Management** - Proper cleanup in useEffect hooks
- **WebRTC Optimization** - Efficient peer connection management
- **Image Optimization** - Optimized static assets

## 🔒 Security Best Practices

### Authentication & Authorization
- **JWT-based Authentication** - Secure token-based auth with Spring Boot backend
- **OTP Verification** - Email/phone verification for account security
- **Session Management** - Proper token storage and refresh mechanisms
- **Role-based Access** - User and admin role separation

### Data Protection
- **Input Sanitization** - XSS prevention and SQL injection protection
- **Row Level Security** - Database-level access control with Supabase RLS
- **CORS Configuration** - Strict cross-origin resource sharing policies
- **Rate Limiting** - API rate limiting to prevent abuse

### WebRTC Security
- **DTLS Encryption** - Secure peer-to-peer communication
- **SRTP Encryption** - Encrypted media streams
- **Secure Signaling** - Authenticated WebSocket connections

### Code Security
- **ESLint Security Rules** - Automated security linting
- **Dependency Auditing** - Regular security updates
- **Input Validation** - Client and server-side validation
- **Error Handling** - Secure error messages without information leakage

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Style
- Use ESLint and Prettier
- Follow React best practices
- Write meaningful commit messages
- Add tests for new features

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Supabase** - Amazing backend-as-a-service
- **Vercel** - Seamless deployment platform
- **Tailwind CSS** - Beautiful utility-first CSS
- **Framer Motion** - Smooth animations
- **React Community** - Continuous inspiration

## 📞 Support & Community

### Getting Help
- **Documentation**: Comprehensive docs in [`docs/`](docs/) directory
- **Issues**: [GitHub Issues](https://github.com/yourusername/chill-together/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/chill-together/discussions)
- **Email**: support@chilltogether.com
- **Phone**: +91 9966169755 (Mon-Fri, 8am-5pm IST)
- **Location**: Chitkara University

### Recent Updates
- ✅ **Database Reorganized** - Streamlined from 10 files to 4 logical SQL scripts
- ✅ **Comprehensive Testing** - Full test suite with unit, integration, and configuration tests
- ✅ **Database Verified** - Live Supabase integration tested and confirmed working
- ✅ **Code Audit Completed** - Zero critical issues found
- ✅ **Production Ready** - Comprehensive security and performance validation
- ✅ **Documentation Updated** - All README files refreshed with current state

### Contributing
We welcome contributions! Please see the main [`README.md`](README.md) for contribution guidelines.

---

Made with ❤️ by the ChillTogether team at Chitkara University
