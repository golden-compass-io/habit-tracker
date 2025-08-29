# Habit Tracker with Streaks

A modern, responsive Progressive Web App (PWA) built with Nuxt 3 that helps users track their habits, build streaks, and earn achievements.

## Features

- 🔐 **Authentication** with Supabase (email + social login)
- 📝 **Habit Management**: Create, edit, delete habits with categories and schedules
- ✅ **Habit Logging**: Mark habits as completed for specific days/weeks
- 📊 **Progress Visualization**: Streak counters, charts, and completion trends
- 🏆 **Streak Badges**: Gamified progress with bronze, silver, and gold achievements
- 🔔 **Push Notifications**: Reminders via service workers
- 🌙 **Dark/Light Theme**: Auto-detect system preferences
- 📱 **Mobile-First**: Responsive design optimized for all devices
- ⚡ **PWA Ready**: Installable with offline support

## Tech Stack

- **Framework**: Nuxt 3 with Composition API
- **State Management**: Pinia
- **Database**: Supabase (PostgreSQL with Row Level Security)
- **Styling**: Tailwind CSS with custom components
- **Charts**: Chart.js with Vue Chart 3
- **PWA**: @vite-pwa/nuxt
- **Icons**: Heroicons
- **UI Components**: Headless UI

## Setup

1. **Install dependencies**:
```bash
npm install
```

2. **Set up Supabase**:
   - Create a new project at [supabase.com](https://supabase.com)
   - Copy your project URL and anon key
   - Create `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   - Fill in your Supabase credentials in `.env`

3. **Run database migrations**:
   - Go to your Supabase project's SQL Editor
   - Run the migration file: `supabase/migrations/001_initial_schema.sql`

4. **Start development server**:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## Database Schema

The app uses the following main tables:

- **categories**: Habit categories (Health, Learning, etc.)
- **habits**: User habits with frequency, status, and targets
- **habit_logs**: Daily/weekly completion records
- **achievements**: Available badges and milestones
- **user_achievements**: Earned achievements per user

## Project Structure

```
├── assets/css/           # Global styles and Tailwind
├── components/           # Vue components
│   ├── habits/          # Habit-related components
│   ├── auth/            # Authentication components
│   └── ui/              # Reusable UI components
├── composables/         # Vue composables
├── layouts/             # App layouts
├── pages/               # App pages and routes
├── stores/              # Pinia stores
├── supabase/            # Database migrations
├── types/               # TypeScript type definitions
└── utils/               # Utility functions
```

## Key Components

- `HabitForm.vue` - Modal form for creating/editing habits
- `HabitList.vue` - Grid display of habits with streak indicators
- `StreakBadge.vue` - Achievement badges with animations
- `ProgressChart.vue` - Data visualization for trends
- `DashboardLayout.vue` - Main app layout with sidebar

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run generate` - Generate static site
- `./scripts/deploy.sh` - Complete deployment build with checks

## Performance & Optimization

The app includes comprehensive performance optimizations:

### Core Web Vitals Monitoring
- Real-time LCP, FID, and CLS tracking
- Performance alerts and suggestions
- Memory usage monitoring

### Optimization Features
- **Image Optimization**: Lazy loading and responsive images
- **Code Splitting**: Dynamic imports for better loading
- **Virtual Scrolling**: Efficient rendering of large lists
- **Caching**: Smart cache management with TTL
- **Error Boundaries**: Graceful error handling with recovery
- **Service Worker**: Offline support with background sync
- **Resource Preloading**: Critical fonts and assets

### SEO & PWA
- **Meta Tags**: Comprehensive OpenGraph and Twitter Cards
- **Structured Data**: Schema.org markup for better indexing  
- **PWA Manifest**: Full app installation support
- **Offline Support**: Background sync for habit logging

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

## 👨‍💻 Author

Built with ❤️ using clean, modular JavaScript and CSS by Golden Compass. Website: [goldencompass.io](https://goldencompass.io)
