# FarmMonitorAI - Codebase Index

## Project Overview
**FarmMonitorAI** is a Smart India Hackathon (SIH) MVP project - an AI-powered agricultural advisory system for Kerala farmers. The system provides bilingual support (English/Malayalam), plant disease detection, and connects farmers with agricultural officers.

## Architecture
- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **AI Services**: OpenAI GPT-5 for responses and image analysis
- **Authentication**: Replit Auth
- **File Storage**: Local file system (uploads/)

## Directory Structure

```
FarmMonitorAI/
├── client/                    # Frontend React application
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── lib/              # Utility libraries
│   │   ├── pages/            # Page components
│   │   └── main.tsx          # Application entry point
│   └── index.html            # HTML template
├── server/                    # Backend Express server
│   ├── services/             # Business logic services
│   ├── routes.ts             # API route definitions
│   ├── storage.ts            # Database operations
│   └── index.ts              # Server entry point
├── shared/                    # Shared types and schemas
│   └── schema.ts             # Database schema definitions
├── data/                      # Static data files
│   └── knowledgeBase.json    # Agricultural knowledge base
└── uploads/                   # File upload directory
```

## Frontend Components

### Core Pages
- **`client/src/pages/landing.tsx`** - Landing page with feature overview
- **`client/src/pages/farmer.tsx`** - Farmer interface with chat and image upload
- **`client/src/pages/officer.tsx`** - Agricultural officer dashboard
- **`client/src/pages/not-found.tsx`** - 404 error page

### UI Components
- **`client/src/components/ChatMessage.tsx`** - Chat message display component
- **`client/src/components/ImageUpload.tsx`** - Drag & drop image upload
- **`client/src/components/VoiceInput.tsx`** - Speech-to-text input
- **`client/src/components/LanguageToggle.tsx`** - Language switcher
- **`client/src/components/ui/`** - Shadcn/ui component library

### Custom Hooks
- **`client/src/hooks/useChat.ts`** - Chat functionality and message management
- **`client/src/hooks/useLanguage.ts`** - Bilingual translation system
- **`client/src/hooks/useAuth.ts`** - Authentication state management
- **`client/src/hooks/useToast.ts`** - Toast notification system

## Backend Services

### API Routes (`server/routes.ts`)
- **Authentication**: `/api/auth/user` - User profile management
- **Farmer Management**: `/api/farmers` - Farmer registration and retrieval
- **Query System**: 
  - `POST /api/queries` - Create new farmer queries
  - `GET /api/queries/pending` - Get pending queries for officers
  - `POST /api/queries/:id/respond` - Officer response to queries
  - `POST /api/queries/:id/images` - Upload plant images for analysis
- **Knowledge Base**: `/api/knowledge/search` - Search agricultural knowledge
- **Translation**: `/api/translate` - Text translation service
- **Analytics**: `/api/officer/stats` - Query statistics and analytics

### Services (`server/services/`)
- **`openai.ts`** - OpenAI GPT-5 integration for AI responses and image analysis
- **`plantDisease.ts`** - Plant disease detection and analysis
- **`translation.ts`** - Malayalam-English translation service

### Database Layer (`server/storage.ts`)
- **DatabaseStorage class** - Implements IStorage interface
- **CRUD operations** for all entities (users, farmers, queries, etc.)
- **Analytics queries** for dashboard statistics

## Database Schema (`shared/schema.ts`)

### Core Tables
- **`users`** - Agricultural officers (Replit Auth integration)
- **`farmers`** - Farmer profiles and preferences
- **`queries`** - Farmer questions and AI/officer responses
- **`query_images`** - Plant images with AI analysis results
- **`knowledge_base`** - Agricultural knowledge repository
- **`feedback`** - Query response ratings and feedback
- **`sessions`** - User session management

### Key Relationships
- Farmers → Queries (one-to-many)
- Queries → QueryImages (one-to-many)
- Users → Queries (officer assignments)
- Queries → Feedback (one-to-many)

## Key Features

### 1. Bilingual Support
- **Languages**: English and Malayalam
- **Translation**: Google Translate API with fallback to mock translations
- **UI**: Complete interface translation system
- **Detection**: Automatic language detection for user input

### 2. AI-Powered Chat
- **Model**: OpenAI GPT-5
- **Capabilities**: Agricultural advice, disease diagnosis, crop recommendations
- **Context**: Kerala-specific farming conditions and practices
- **Response Format**: Structured JSON with recommendations and urgency levels

### 3. Plant Disease Detection
- **Image Analysis**: OpenAI Vision API for plant image analysis
- **Diseases Covered**: Rice, coconut, banana, pepper, cardamom diseases
- **Output**: Disease identification, treatment recommendations, prevention tips

### 4. Officer Dashboard
- **Query Management**: View and respond to farmer queries
- **Analytics**: Query statistics, common issues, district-wise data
- **Assignment**: Self-assign queries for response
- **Translation**: Automatic response translation to farmer's language

### 5. Knowledge Base
- **Content**: 10+ agricultural knowledge entries
- **Categories**: Rice farming, coconut farming, pest control, irrigation, etc.
- **Search**: Full-text search in both languages
- **Context**: District and season-specific advice

## Dependencies

### Frontend Dependencies
- **React 18.3.1** - UI framework
- **TypeScript 5.6.3** - Type safety
- **Vite 5.4.19** - Build tool
- **Tailwind CSS 3.4.17** - Styling
- **Radix UI** - Component primitives
- **TanStack Query 5.60.5** - Data fetching
- **Wouter 3.3.5** - Routing
- **Framer Motion 11.13.1** - Animations

### Backend Dependencies
- **Express 4.21.2** - Web framework
- **Drizzle ORM 0.39.1** - Database ORM
- **OpenAI 5.20.3** - AI services
- **Multer 2.0.2** - File upload handling
- **Passport 0.7.0** - Authentication
- **Zod 3.24.2** - Schema validation

### Database
- **PostgreSQL** - Primary database
- **Neon Serverless** - Database hosting

## Environment Variables
```bash
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key

# Google Translate (Optional)
GOOGLE_TRANSLATE_API_KEY=your_google_translate_key

# Database
DATABASE_URL=your_postgresql_connection_string

# Server
PORT=5000
NODE_ENV=development|production
```

## Development Scripts
```bash
# Development
npm run dev          # Start development server

# Production
npm run build        # Build for production
npm run start        # Start production server

# Database
npm run db:push      # Push schema changes to database

# Type Checking
npm run check        # TypeScript type checking
```

## API Endpoints Summary

### Public Endpoints
- `GET /` - Landing page
- `GET /farmer` - Farmer interface
- `GET /officer` - Officer interface
- `POST /api/farmers` - Create farmer profile
- `POST /api/queries` - Submit farmer query
- `POST /api/queries/:id/images` - Upload plant image
- `GET /api/knowledge/search` - Search knowledge base
- `POST /api/translate` - Translate text
- `POST /api/feedback` - Submit feedback

### Protected Endpoints (Officer Authentication Required)
- `GET /api/auth/user` - Get user profile
- `POST /api/queries/:id/respond` - Respond to query
- `POST /api/queries/:id/assign` - Assign query to officer
- `GET /api/officer/queries` - Get officer's queries
- `GET /api/officer/stats` - Get query statistics
- `GET /api/officer/analytics` - Get analytics data

## Data Flow

### Farmer Query Flow
1. Farmer submits query (text/image) via farmer interface
2. System detects language and translates if needed
3. Query is categorized and sent to OpenAI for AI response
4. AI response is translated back to farmer's language
5. Query stored in database with AI response
6. Officer can view and provide additional response

### Image Analysis Flow
1. Farmer uploads plant image
2. Image processed by OpenAI Vision API
3. Disease analysis and recommendations generated
4. Results stored and displayed to farmer
5. Analysis integrated with chat conversation

## Security Considerations
- **File Upload**: Image type validation and size limits (5MB)
- **Authentication**: Replit Auth integration for officers
- **Input Validation**: Zod schema validation for all inputs
- **CORS**: Configured for development and production
- **File Cleanup**: Temporary files automatically cleaned up

## Performance Optimizations
- **Query Caching**: TanStack Query for API response caching
- **Image Optimization**: Client-side image validation
- **Database Indexing**: Optimized queries with proper indexes
- **Lazy Loading**: Component-based code splitting
- **Static Assets**: Efficient static file serving

## Testing Strategy
- **Component Testing**: React Testing Library integration
- **API Testing**: Endpoint testing with proper error handling
- **E2E Testing**: User flow testing for critical paths
- **Data Validation**: Schema validation testing

## Deployment
- **Frontend**: Static build served by Express
- **Backend**: Node.js server with Express
- **Database**: PostgreSQL with connection pooling
- **File Storage**: Local filesystem (can be upgraded to cloud storage)
- **Environment**: Development and production configurations

## Future Enhancements
- **Real-time Chat**: WebSocket integration for live officer chat
- **Mobile App**: React Native mobile application
- **Cloud Storage**: AWS S3 or similar for image storage
- **Advanced Analytics**: Machine learning insights
- **Offline Support**: PWA capabilities for offline access
- **Multi-language**: Support for additional Indian languages

---

*This index provides a comprehensive overview of the FarmMonitorAI codebase structure, components, and functionality. For detailed implementation, refer to the individual source files.*
