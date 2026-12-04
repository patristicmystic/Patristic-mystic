# Orthodox Theosis App - Complete Build Guide

## Current Status
✅ Project structure created
✅ package.json configured
✅ TypeScript setup complete
✅ Theme system (colors, typography, spacing)
✅ Saints database (34 saints with theosis focus)
✅ Greek lexicon (25+ essential terms, expandable to 140+)
✅ Redux calendar slice created
✅ Configuration files ready

## Build Instructions

### Phase 1: Project Initialization (NEXT STEPS)

```bash
# 1. Navigate to project
cd /home/claude/orthodox-theosis-app

# 2. Install dependencies
npm install

# 3. Create required directories
mkdir -p src/{components,screens,navigation,services,hooks,database,database/schemas,config,types}
mkdir -p assets/{images,fonts,sounds}
mkdir -p __tests__/{unit,components,e2e}

# 4. Copy theme files (already created)
# Color system: src/theme/colors.ts
# Typography: src/theme/typography.ts
# Spacing: src/theme/spacing.ts
# Complete theme: src/theme/theme.ts

# 5. Copy data files (already created)
# Saints: src/data/saints.ts
# Greek lexicon: src/data/greekLexicon.ts

# 6. Create remaining Redux slices
touch src/store/slices/{dailySlice,lexiconSlice,settingsSlice,offlineSlice,notificationSlice}.ts
touch src/store/index.ts

# 7. Create services
touch src/services/{CalendarService,PaschalService,LexiconService,SaintService,ScriptureService,LiturgyService,NotificationService,OfflineService,SearchService}.ts

# 8. Create hooks
touch src/hooks/{useCalendar,useDailyContent,useGreekLexicon,usePushNotifications,useOfflineStatus,useSearch}.ts

# 9. Create components
mkdir -p src/components/{Calendar,GreekLexicon,DailyContent,Shared,Icons}
touch src/components/Calendar/{DualCalendarToggle,CalendarGrid,CalendarMonth,FeastDayBadge}.tsx
touch src/components/GreekLexicon/{LexiconModal,TermHighlighter,LexiconSearch,TermDetail}.tsx
touch src/components/DailyContent/{DailyDashboard,SaintCard,ScriptureView,LiturgyDisplay,PrayerView}.tsx
touch src/components/Shared/{Header,NavigationBar,LoadingIndicator,ErrorBoundary,SettingsButton}.tsx

# 10. Create screens
touch src/screens/{HomeScreen,CalendarScreen,LexiconScreen,LiturgyScreen,PsalterScreen,SearchScreen,SettingsScreen,SaintDetailScreen,ScriptureDetailScreen,LexiconDetailScreen}.tsx

# 11. Create navigation
touch src/navigation/{RootNavigator,HomeStackNavigator,CalendarStackNavigator,LinkingConfiguration,NavigationTypes}.ts

# 12. Create database
touch src/database/{realm,migrations}.ts
touch src/database/schemas/{SaintSchema,ScriptureSchema,GreekTermSchema,LiturgySchema,UserProgressSchema}.ts
touch src/database/seeders/{saintSeeder,lexiconSeeder,scriptureSeeder,liturgySeeder}.ts

# 13. Create root App.tsx
touch src/App.tsx
touch index.ts

# 14. Create environment file
cp .env.example .env

# 15. Start development server
npm start
```

### Phase 2: Core Services Implementation

Create the following services (in order):

1. **PaschalService.ts** - Pascha calculation algorithm
2. **CalendarService.ts** - Dual calendar logic and date conversion
3. **LexiconService.ts** - Full-text search and term highlighting
4. **SaintService.ts** - Saint data retrieval and filtering
5. **ScriptureService.ts** - Daily scripture assignment logic
6. **LiturgyService.ts** - Canonical hours and Psalter reading
7. **NotificationService.ts** - Push notification setup
8. **OfflineService.ts** - Data sync and offline handling
9. **SearchService.ts** - Global search across all content

### Phase 3: Redux Store Setup

Complete the following Redux files:

1. Create all slices (already started with calendarSlice.ts):
   - dailySlice.ts - Daily content state
   - lexiconSlice.ts - Greek term search state
   - settingsSlice.ts - User preferences
   - offlineSlice.ts - Offline sync status
   - notificationSlice.ts - Notification state

2. Create store/index.ts with:
   - Combine all reducers
   - Configure middlewares
   - Setup Redux Persist
   - Type exports (RootState, AppDispatch)

### Phase 4: Components Implementation

Build components in this order (start with most visible):

**Navigation & Layout:**
1. RootNavigator - Tab-based navigation
2. Header component
3. NavigationBar component
4. ErrorBoundary component

**Home Screen:**
5. HomeScreen (container)
6. DailyDashboard component
7. SaintCard component
8. ScriptureView component
9. LiturgyDisplay component

**Calendar:**
10. CalendarScreen (container)
11. DualCalendarToggle button
12. CalendarGrid component
13. CalendarMonth component
14. FeastDayBadge component

**Greek Lexicon:**
15. LexiconScreen (container)
16. LexiconSearch component
17. TermHighlighter component
18. LexiconModal popup
19. TermDetail component

**Other Screens:**
20. LiturgyScreen - Book of Hours
21. PsalterScreen - Psalter viewer
22. SearchScreen - Global search
23. SettingsScreen - Preferences
24. SaintDetailScreen - Full biography
25. ScriptureDetailScreen - Full scripture + commentary
26. LexiconDetailScreen - Full term detail

### Phase 5: Database Setup

1. Create Realm schemas for all entity types
2. Create migration scripts
3. Create seeders to populate initial data
4. Initialize Realm database in App.tsx

### Phase 6: Custom Hooks

Create hooks that wrap services and Redux:

1. useCalendar - Calendar state & navigation
2. useDailyContent - Get today's saint, scripture, prayer
3. useGreekLexicon - Lexicon search and highlighting
4. usePushNotifications - Notification setup & handling
5. useOfflineStatus - Check connection state
6. useSearch - Global search functionality

### Phase 7: Testing

1. Setup test files in __tests__/
2. Create unit tests for services
3. Create component tests for UI
4. Create E2E tests for critical flows

### Phase 8: Polish & Optimization

1. Performance optimization (memoization, lazy loading)
2. Accessibility improvements
3. Dark mode refinement
4. Offline mode testing

### Phase 9: Firebase & Notifications

1. Setup Firebase configuration
2. Configure FCM
3. Implement notification handlers
4. Schedule daily reminders

### Phase 10: Production Build & Submission

1. Create production builds for iOS and Android
2. Submit to App Store and Google Play
3. Setup monitoring and analytics

---

## File Checklist

### ✅ Already Created:
- package.json
- app.json
- tsconfig.json
- babel.config.js
- jest.config.js
- .env.example
- src/theme/colors.ts
- src/theme/typography.ts
- src/theme/spacing.ts
- src/theme/theme.ts
- src/data/saints.ts (34 saints)
- src/data/greekLexicon.ts (25+ terms)
- src/store/slices/calendarSlice.ts

### 🔲 TODO: Redux Slices (Need to Create)
- [ ] src/store/slices/dailySlice.ts
- [ ] src/store/slices/lexiconSlice.ts
- [ ] src/store/slices/settingsSlice.ts
- [ ] src/store/slices/offlineSlice.ts
- [ ] src/store/slices/notificationSlice.ts
- [ ] src/store/index.ts

### 🔲 TODO: Services (Need to Create)
- [ ] src/services/PaschalService.ts
- [ ] src/services/CalendarService.ts
- [ ] src/services/LexiconService.ts
- [ ] src/services/SaintService.ts
- [ ] src/services/ScriptureService.ts
- [ ] src/services/LiturgyService.ts
- [ ] src/services/NotificationService.ts
- [ ] src/services/OfflineService.ts
- [ ] src/services/SearchService.ts

### 🔲 TODO: Hooks (Need to Create)
- [ ] src/hooks/useCalendar.ts
- [ ] src/hooks/useDailyContent.ts
- [ ] src/hooks/useGreekLexicon.ts
- [ ] src/hooks/usePushNotifications.ts
- [ ] src/hooks/useOfflineStatus.ts
- [ ] src/hooks/useSearch.ts

### 🔲 TODO: Components (Need to Create)
- [ ] src/components/Calendar/*
- [ ] src/components/GreekLexicon/*
- [ ] src/components/DailyContent/*
- [ ] src/components/Shared/*

### 🔲 TODO: Screens (Need to Create)
- [ ] src/screens/HomeScreen.tsx
- [ ] src/screens/CalendarScreen.tsx
- [ ] src/screens/LexiconScreen.tsx
- [ ] src/screens/LiturgyScreen.tsx
- [ ] src/screens/PsalterScreen.tsx
- [ ] src/screens/SearchScreen.tsx
- [ ] src/screens/SettingsScreen.tsx
- [ ] src/screens/SaintDetailScreen.tsx
- [ ] src/screens/ScriptureDetailScreen.tsx
- [ ] src/screens/LexiconDetailScreen.tsx

### 🔲 TODO: Navigation (Need to Create)
- [ ] src/navigation/RootNavigator.tsx
- [ ] src/navigation/HomeStackNavigator.tsx
- [ ] src/navigation/CalendarStackNavigator.tsx
- [ ] src/navigation/LinkingConfiguration.ts
- [ ] src/navigation/NavigationTypes.ts

### 🔲 TODO: Database (Need to Create)
- [ ] src/database/realm.ts
- [ ] src/database/schemas/*
- [ ] src/database/seeders/*

### 🔲 TODO: Root Files (Need to Create)
- [ ] src/App.tsx
- [ ] index.ts

### 🔲 TODO: Additional Data Files (Need to Create)
- [ ] src/data/scripture.ts (365 daily scriptures)
- [ ] src/data/liturgy.ts (prayers, offices, psalms)
- [ ] src/data/psalter.ts (151 psalms Septuagint)
- [ ] src/data/calendarMappings.ts (Julian/Gregorian dates)
- [ ] src/data/paschalData.ts (Pascha dates for 100 years)

---

## Quick Reference

### To Continue Building From Here:

1. Next file to create: `src/store/slices/dailySlice.ts`
2. Then: `src/store/index.ts` (Redux store configuration)
3. Then: `src/services/PaschalService.ts` (Pascha calculation)
4. Then: `src/App.tsx` (root component)
5. Then: Navigation system
6. Then: Components
7. Then: Screens

### Development Commands:

```bash
npm start          # Start development server
npm run ios        # Run on iOS simulator
npm run android    # Run on Android emulator
npm test           # Run tests
npm run lint       # Check code quality
```

### Key Architecture Patterns:

1. **Redux for state management** - All global state via Redux
2. **Custom hooks for logic** - Wrap Redux + services
3. **Services for business logic** - Calendar, Lexicon, Search, etc.
4. **Components for UI** - Reusable, presentational
5. **Screens for navigation** - Top-level containers
6. **Theme system** - Centralized styling

### Data Structure:

- Saints: 100+ with theosis focus
- Greek Terms: 140+ with patristic definitions
- Daily Scriptures: 365 + moveable feasts
- Canonical Hours: 8 complete offices
- Psalms: 151 (Septuagint numbering)
- Liturgical Prayers: 50+ unique

### Key Features:

✅ Dual calendar (Julian/Gregorian toggle)
✅ Daily saint, scripture, prayer
✅ Full Greek lexicon with highlighting
✅ Complete Book of Hours
✅ Full Psalter
✅ Push notifications
✅ Offline-first
✅ Full-text search

---

**Total Estimated Build Time:** 16-20 weeks (with 2-3 developers)
**Estimated Lines of Code:** 50,000+
**Database Size:** 5-7 MB (embedded)

Start with Phase 1 setup, then work through services, Redux, components, screens, and navigation in sequence.
