# CLAUDE.md

AI Assistant Guidelines for Student Projects Built on This Starter Template

## 🚀 Quick Start: Common Student Requests

### 1. "Delete the welcome page and update auth flow to redirect to /[page-name]"
```bash
# What to do:
1. Delete src/app/welcome folder
2. Update redirects in:
   - src/app/login/page.tsx (line 20 & 77)
   - src/app/page.tsx (line 42) 
   - src/app/admin/page.tsx (line 33)
   - src/app/auth/confirm/route.ts (line 33)
3. Update button text from "Welcome" to appropriate name
```

### 2. "Create a new protected page at /[page-name]"
- Copy the auth pattern from welcome/page.tsx
- Keep the useAuth() hook and redirect logic
- Add logout button (users need it!)
- Consider where to place admin panel link (if needed)

### 3. "Change the app name/branding"
- Update [Your App Name] placeholder in navigation
- Update NEXT_PUBLIC_APP_NAME in .env
- Update footer copyright text

### 4. "Customize colors/design"
- Current template uses black/white/gray design
- Students are FREE to change this!
- Tailwind CSS makes it easy to update colors

### 5. "Add global state management for app data"
- Use React Context pattern (see `/src/lib/useNotebooks.tsx` example)
- Create provider component and wrap in layout.tsx
- Export custom hook for consuming components
- Keep interfaces strongly typed with TypeScript

## Project Context

This is an educational AI starter template that students will build upon. When helping students:
- Maintain the existing folder/file structure
- Build new features on top of what exists
- Keep the authentication and security patterns intact
- Follow the established coding patterns
- Encourage the student to document their progress and commit to Github often

## 🔴 IMPORTANT: Documentation Best Practices

**As an AI assistant, you should ACTIVELY ENCOURAGE documentation throughout the development process:**

1. **After implementing features**, suggest students update `/CLAUDE.md` with new patterns or important notes
2. **For significant features**, guide them to create development logs:
   ```bash
   # Example prompt to student:
   "Great work on the chat feature! Let's document what you built:
   Create a new file: /docs/devlog/002-chat-feature.md"
   ```
3. **Encourage meaningful commits** after each working feature:
   ```bash
   git add .
   git commit -m "feat: add real-time chat with websockets"
   ```

**Why This Matters:**
- Helps students build a professional portfolio
- Reinforces learning through reflection
- Makes their code maintainable
- Helps future AI assistants understand their codebase

**Remember:** Suggest documentation AFTER implementation, not before. Let them build first, then reflect.

## When Students Ask for Help

1. **First**: Understand what they're trying to build
2. **Maintain**: The existing authentication and security patterns
3. **Extend**: Build on top of existing structures
4. **Guide**: Show them how to use existing utilities
5. **Explain**: Why certain patterns are important for security
6. **Encourage**: Documentation of their progress and learnings

Remember: This is a learning environment. Help students understand not just what to do, but why it matters for building secure, scalable applications.

## Development Logs

For detailed development logs and phase-by-phase changes, see `/docs/devlog/`.

## Architecture Overview

### Core Technologies
- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: PostgreSQL via Supabase
- **ORM**: Prisma
- **Authentication**: Supabase Auth (magic links)
- **AI**: OpenAI API (gpt-4.1-mini)
- **Email**: SendGrid for user communications
- **File Storage**: Supabase Storage

### Project Structure
```
src/
├── app/                    # Next.js App Router pages and API routes
│   ├── api/               # API endpoints
│   │   ├── admin/         # Admin-only endpoints
│   │   ├── ai/            # AI processing (text/image)
│   │   ├── auth/          # Authentication endpoints
│   │   └── upload/        # File upload endpoint
│   ├── admin/             # Admin panel
│   ├── auth/              # Auth flow pages
│   ├── welcome/           # Temporary welcome page (students will replace this)
│   ├── login/             # Login page
│   └── page.tsx           # Public homepage/marketing page
├── components/            # React components
│   └── admin/             # Admin-specific components
│       ├── AddUserForm.tsx # User creation form
│       └── UserTable.tsx   # User management table
├── lib/                   # Utilities and services
│   ├── auth.ts           # Auth utilities (server-side)
│   ├── email-service.ts  # SendGrid integration
│   ├── prisma.ts         # Database client
│   ├── rate-limit.ts     # Rate limiting utility
│   ├── supabase.ts       # Supabase clients
│   └── useAuth.tsx       # Auth React hook (client-side)
└── types/                 # TypeScript definitions
```

## 🛑 DO NOT MODIFY - CRITICAL FILES

**⚠️ WARNING: Modifying these files will break core functionality! ⚠️**

These files contain critical configurations that ensure the app works correctly:

**Authentication & Security:**
1. `/src/lib/supabase.ts` - SSR cookie handling for auth
2. `/src/lib/rate-limit.ts` - Production-ready rate limiting
3. `/src/app/api/auth/login/route.ts` - Rate limiting implementation
4. `/scripts/setup-database.mjs` - RLS policies and database setup

**AI Configuration:**
5. `/src/app/api/ai/text/route.ts` - Uses special responses.create() API
6. `/src/app/api/ai/image/route.ts` - Configured for gpt-4.1-mini model

**Core Infrastructure:**
7. `/src/app/layout.tsx` - Root layout with AuthProvider
8. `/.env.example` - Template for required environment variables
9. `/prisma/schema.prisma` - Core database models (User, File)

Modifying these files may break authentication, security, or core functionality.

## Out-of-the-Box Services

### 1. Authentication (Supabase Auth)
- **Magic Link Only**: No passwords, users sign in via email
- **Whitelist Approach**: Admin must create users first
- **Rate Limited**: 5 login attempts per IP per 15 minutes
- **How it works**:
  1. Admin creates user in admin panel
  2. User receives welcome email via SendGrid
  3. User requests magic link on login page
  4. Supabase sends magic link email
  5. User clicks link and is authenticated
- **Security**: 
  - RLS ensures users only see their own data
  - Rate limiting prevents email bombing
  - Session auto-refresh keeps users logged in

### 2. Email Communications (SendGrid)
- **Purpose**: User notifications, welcome emails, custom alerts
- **NOT for**: Authentication emails (handled by Supabase)
- **Configuration**: Uses SENDGRID_API_KEY or SMTP settings
- **Templates**: Welcome email and notification templates included
- **Usage**: 
  ```typescript
  import { sendWelcomeEmail, sendNotificationEmail } from '@/lib/email-service';
  ```

### 3. AI Processing (OpenAI)
- **IMPORTANT**: Uses gpt-4.1-mini model (do NOT change to gpt-4o-mini)
- **Text API** (`/api/ai/text`):
  - Uses new `openai.responses.create()` method
  - NOT the older chat completions API
- **Image API** (`/api/ai/image`):
  - Analyzes uploaded images
  - Uses vision capabilities
- **Both require**: User authentication

### 4. Database (Supabase PostgreSQL + Prisma)
- **Models**: User and File (extendable)
- **RLS Enabled**: Users can only access their own data
- **Admin Override**: Service role key for admin operations
- **Commands**:
  ```bash
  npm run db:migrate    # Run migrations
  npm run db:seed       # Seed database (custom command)
  npm run db:generate   # Generate Prisma client
  npm run studio        # Open Prisma Studio
  npm run setup         # First-time database setup
  npm run lint          # Check code quality
  npm run build         # Build for production
  ```

### 5. File Storage (Supabase Storage)
- **Bucket**: "uploads" (public read access)
- **Limits**: 5MB max, images only
- **Organization**: Files stored by user ID
- **Access**: Through signed URLs

## Authentication Flow

1. **User Creation** (Admin only):
   - Admin adds user via `/admin` panel
   - User record created in database
   - Supabase Auth user created if needed
   - Welcome email sent via SendGrid

2. **User Login**:
   - User enters email on `/login`
   - System checks if user exists in database
   - Supabase sends magic link
   - User clicks link → redirected to `/welcome` (students will change this)

3. **Session Management**:
   - Tokens stored in cookies via Supabase SSR
   - `useAuth()` hook provides user state
   - Protected routes check authentication
   - Sessions auto-refresh every 5 minutes

## Common Modifications Students Make

### Removing Welcome Page & Changing Auth Redirect
When students want to redirect to their custom page instead of `/welcome`:
1. Delete the `/src/app/welcome` folder
2. Update all redirect references (see Quick Start section)
3. Ensure the new destination page has auth protection

### Moving Admin Panel Link
The admin panel button is currently in the navigation. Students often move it to:
- `/profile` or `/account` page
- Settings dropdown menu
- Side navigation drawer
Remember: Only show it when `user.role === 'admin'`

### Keeping Logout Accessible
The logout button should ALWAYS be easily accessible:
- Keep it in the top navigation (typical location)
- Can be in a dropdown menu, but make it obvious
- Use the `logout` function from `useAuth()` hook

### Customizing Design & Branding
- The template uses a clean black/white/gray design
- Students should feel free to customize ALL styling
- Common changes:
  - Brand colors in buttons and links
  - Font families
  - Spacing and layout
  - Dark mode preferences
  - Component styles

### After Making Changes
ALWAYS remind students to:
1. Run `npm run lint` to check for errors
2. Run `npm run build` to ensure production build works
3. Test the auth flow (login → redirect → logout)
4. Commit their changes with descriptive messages

## Adding New Features

### Creating New API Routes
```typescript
// src/app/api/your-feature/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const user = await requireAuth(request);
    
    // Your logic here
    
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Response) return error;
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
```

### Adding Database Models
1. Edit `prisma/schema.prisma`
2. Add your model with proper relations
3. Run `npm run db:migrate`
4. Update seed file if needed

### Creating Protected Pages
```typescript
// src/app/your-page/page.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';

export default function YourPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  return (
    <div className="min-h-screen">
      {/* Add your navigation here */}
      
      {/* Your page content */}
      <div className="container mx-auto p-6">
        <h1>Your protected content here</h1>
        
        {/* Don't forget the logout button! */}
        <button onClick={logout}>Logout</button>
      </div>
    </div>
  );
}
```

## Environment Variables

Required for deployment (all from .env.example):
```bash
# OpenAI API key (required for AI features)
OPENAI_API_KEY=your_openai_api_key_here

# Supabase Configuration (required for database and storage)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Database URLs for Prisma
# DATABASE_URL uses transaction pooler (port 6543) for better app performance
DATABASE_URL=postgres://postgres.your_project_ref:your_password@aws-0-your-region.pooler.supabase.com:6543/postgres?schema=public&pgbouncer=true&sslmode=require
# DIRECT_DATABASE_URL uses session pooler (port 5432) for migrations and schema changes
DIRECT_DATABASE_URL=postgres://postgres.your_project_ref:your_password@aws-0-your-region.pooler.supabase.com:5432/postgres?sslmode=require

# Email Configuration (for SendGrid)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your_sendgrid_api_key_here
EMAIL_FROM=noreply@yourdomain.com

# App Configuration
NEXT_PUBLIC_APP_NAME="My App"
ADMIN_EMAIL=admin@yourdomain.com
```

## Security Best Practices

1. **Authentication Required**: All API routes except `/api/auth/*` require authentication
2. **RLS Enforcement**: Database queries respect Row Level Security
3. **User Isolation**: Users can only access their own data
4. **Admin Separation**: Admin features require role check
5. **File Security**: Uploads organized by user ID
6. **Input Validation**: Always validate user input
7. **Error Handling**: Don't expose internal errors
8. **Rate Limiting**: Login endpoint protected against abuse (5 attempts/15 min)
9. **Session Refresh**: Automatic token refresh prevents unexpected logouts

## Common Patterns

### Data Consistency Best Practices
```typescript
// ❌ Avoid: Manually maintained counts that can become inconsistent
{chapter.noteCount} notes

// ✅ Prefer: Real-time calculated values from actual data
{chapter.notes.length} notes

// Smart sorting for mixed content states
const getSortDate = (item: DataItem) => {
  if (item.hasContent) {
    return mostRecentActivityDate; // Sort by activity
  } else {
    return item.createdDate; // Sort by creation for empty items
  }
};
```

### Form Validation Patterns
```typescript
// Real-time validation with progressive enhancement
const isFormValid = title.trim() !== '' && photos.length > 0;

// Dynamic button states with clear feedback
<button 
  disabled={!isFormValid || isSubmitting}
  className={isFormValid ? 'enabled-styles' : 'disabled-styles'}
>
  {isSubmitting ? 'Saving...' : 'Save'}
</button>

// Clear error messaging
{errorMessage && (
  <div className="error-container">
    <p className="error-text">{errorMessage}</p>
  </div>
)}
```

### Global State Management with React Context
```typescript
// Example: /src/lib/useNotebooks.tsx
interface DataType {
  id: string;
  // ... other fields
}

interface ContextType {
  items: DataType[];
  addItem: (item: Omit<DataType, 'id'>) => void;
  updateItem: (id: string, updates: Partial<DataType>) => void;
  deleteItem: (id: string) => void;
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<DataType[]>([]);
  
  const addItem = (itemData: Omit<DataType, 'id'>) => {
    const newItem = { ...itemData, id: Date.now().toString() };
    setItems(prev => [newItem, ...prev]); // Add to beginning for visibility
  };
  
  return (
    <DataContext.Provider value={{ items, addItem, updateItem, deleteItem }}>
      {children}
    </DataContext.Provider>
  );
}

// In layout.tsx: <DataProvider><YourApp /></DataProvider>
// In components: const { items, addItem } = useData();
```

### Form Validation Patterns
```typescript
// State management
const [field, setField] = useState('');
const [errorMessage, setErrorMessage] = useState('');
const [isSubmitting, setIsSubmitting] = useState(false);

// Validation
const isFormValid = field.trim() !== '';

// Submit handler with validation
const handleSubmit = async () => {
  if (!field.trim()) {
    setErrorMessage('Please fill in required fields');
    return;
  }
  
  setIsSubmitting(true);
  try {
    // Process form
    setSuccessMessage('Success!');
    setTimeout(() => router.push('/next-page'), 1500);
  } catch {
    setErrorMessage('Failed to submit');
  } finally {
    setIsSubmitting(false);
  }
};

// Dynamic button state
<button 
  disabled={!isFormValid || isSubmitting}
  className={isFormValid ? 'bg-black text-white' : 'bg-gray-300 text-gray-500'}
>
  {isSubmitting ? 'Saving...' : 'Save'}
</button>
```

### Sending User Notifications
```typescript
import { sendNotificationEmail } from '@/lib/email-service';

// In your API route or server action
await sendNotificationEmail(
  user.email,
  'Important Update',
  'Your process has completed successfully!',
  user.name
);
```

### Protecting Admin Routes
```typescript
import { requireAdmin } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const admin = await requireAdmin(request);
  // Admin-only logic
}
```

### Using AI Features
```typescript
// Text processing
const response = await fetch('/api/ai/text', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: 'Process this text' })
});

// Image analysis
const response = await fetch('/api/ai/image', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ fileId: uploadedFile.id })
});
```

## Advanced Patterns & Learnings

### Performance-Critical useEffect Patterns

When working with complex state dependencies, especially in annotation systems or real-time features:

```typescript
// ❌ AVOID: Function dependencies that cause infinite loops
useEffect(() => {
  const data = getNote(noteId);
  // Process data
}, [noteId, getNote]); // getNote changes every render

// ✅ PREFER: Stable dependencies only, use refs for function access
useEffect(() => {
  if (!noteId) return;
  const data = getNote(noteId);
  // Process data
}, [noteId]); // Only stable primitive values

// For cleanup effects, use refs to avoid stale closures
const stateRef = useRef();
useEffect(() => {
  stateRef.current = currentState;
}, [currentState]);

useEffect(() => {
  return () => {
    // Use ref value in cleanup to avoid dependency issues
    cleanup(stateRef.current);
  };
}, [noteId]); // Only essential dependencies
```

### Context-Aware Navigation Patterns

Implement smart navigation that adapts based on user context:

```typescript
// Detect context using URL parameters
const searchParams = useSearchParams();
const contextId = searchParams.get('contextId');
const isContextAware = !!contextId;

// Context-aware component behavior
useEffect(() => {
  if (isContextAware && contextId) {
    // Auto-populate from context
    setSelectedData(getDataFromContext(contextId));
  }
}, [isContextAware, contextId]);

// Smart back navigation
const handleBack = () => {
  if (isContextAware && contextId) {
    router.push(`/original-context/${contextId}`);
  } else {
    router.push('/global-hub');
  }
};
```

### DOM Manipulation Performance in React

When building annotation tools or complex DOM interactions:

```typescript
// ❌ AVOID: Immediate state updates during DOM manipulation
const handleDOMChange = () => {
  // DOM manipulation
  element.innerHTML = newContent;
  
  // Immediate state update can cause conflicts
  setState(newState);
};

// ✅ PREFER: Defer state updates until after DOM changes
const handleDOMChange = () => {
  // DOM manipulation first
  element.innerHTML = newContent;
  
  // Defer state updates to next tick
  setTimeout(() => {
    setState(newState);
    saveChanges(newState);
  }, 0);
};
```

### Next.js 15 Suspense Requirements

For pages using `useSearchParams()` or other dynamic hooks:

```typescript
// ❌ Will cause build errors in Next.js 15
export default function Page() {
  const searchParams = useSearchParams();
  // Component logic
}

// ✅ Wrap in Suspense for static generation compatibility
function PageContent() {
  const searchParams = useSearchParams();
  // Component logic
}

export default function Page() {
  return (
    <Suspense fallback={
      <div className="loading-state">
        <div className="spinner" />
        <p>Loading...</p>
      </div>
    }>
      <PageContent />
    </Suspense>
  );
}
```

### Progressive Form Patterns

For complex multi-step forms with conditional sections:

```typescript
// Progressive disclosure based on selections
const [selectedCategory, setSelectedCategory] = useState('');
const [showAdvanced, setShowAdvanced] = useState(false);

return (
  <form>
    {/* Always show primary selection */}
    <CategorySelector 
      value={selectedCategory}
      onChange={setSelectedCategory}
    />
    
    {/* Show dependent fields only when category selected */}
    {selectedCategory && (
      <DependentFields 
        category={selectedCategory}
        onAdvancedToggle={setShowAdvanced}
      />
    )}
    
    {/* Show advanced options only when explicitly requested */}
    {showAdvanced && (
      <AdvancedOptions />
    )}
    
    {/* Show submit only when form is valid */}
    {isFormValid && (
      <SubmitButton />
    )}
  </form>
);
```

### AI Integration Patterns
When integrating AI-powered features, follow these established patterns:

```typescript
// AI Text Extraction Pattern
const processImageFile = async (file: File) => {
  setIsProcessing(true);
  try {
    // 1. Upload file first
    const formData = new FormData();
    formData.append('file', file);
    const uploadResponse = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });
    
    // 2. Extract text using AI
    const aiResponse = await fetch('/api/ai/image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileId: uploadData.fileId }),
    });
    
    // 3. Update UI with results
    const aiData = await aiResponse.json();
    setExtractedText(aiData.processedText);
  } catch (error) {
    setErrorMessage('Failed to process image');
  } finally {
    setIsProcessing(false);
  }
};
```

### Next.js 15 Compatibility
Dynamic route parameters are now promises and require proper handling:

```typescript
// Next.js 15 Pattern
interface PageProps {
  params: Promise<{ id: string }>;
}

export default function Page({ params }: PageProps) {
  const [resolvedId, setResolvedId] = useState<string>('');
  
  useEffect(() => {
    params.then(resolvedParams => {
      setResolvedId(resolvedParams.id);
    });
  }, [params]);
  
  // Use resolvedId instead of params.id
  const data = getData(resolvedId);
}
```

### Error Handling Best Practices
Comprehensive error handling with detailed logging:

```typescript
// API Error Handling Pattern
export async function POST(request: NextRequest) {
  try {
    // Main logic here
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Response) {
      return error; // Re-throw auth errors
    }
    console.error('API Error:', error);
    return NextResponse.json(
      { 
        error: 'Operation failed', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}
```

### Loading States and User Feedback
Consistent loading patterns across the application:

```typescript
// Loading State Pattern
const [isProcessing, setIsProcessing] = useState(false);
const [processingStep, setProcessingStep] = useState<string>('');

// Usage in components
{isProcessing && (
  <div className="flex items-center space-x-2 text-blue-600">
    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
    <span className="text-sm">{processingStep}</span>
  </div>
)}
```

### DOM Manipulation in React
When building annotation tools, we learned important patterns for safe DOM manipulation:

```typescript
// Safe element targeting with closest()
const highlightSpan = target.closest('[data-highlight-id]') as HTMLElement;

// Store original state for undo functionality
const originalHTML = parentElement.outerHTML;

// Separate event handling for different interaction patterns
onMouseUp={handleTextSelection}  // For highlighting
onClick={handleClick}           // For erasing
```

### Tool State Management
Managing multiple annotation tools requires careful state coordination:

```typescript
// Tool mutual exclusivity
const toggleHighlighter = () => {
  setIsHighlighterActive(!isHighlighterActive);
  if (isEraserActive) {
    setIsEraserActive(false); // Auto-deactivate other tools
  }
};

// Conditional user interactions
style={{
  userSelect: isHighlighterActive ? 'text' : 'none',
  cursor: isHighlighterActive ? 'text' : isEraserActive ? 'pointer' : 'default'
}}
```

### Action History for Undo Systems
Implementing comprehensive undo requires storing complete state snapshots:

```typescript
interface ActionHistory {
  type: 'highlight' | 'erase';
  element: HTMLElement;
  originalHTML: string;  // Complete HTML state for perfect restoration
  timestamp: number;
}

// Restore exact previous state
const handleUndo = () => {
  const lastAction = actionHistory[actionHistory.length - 1];
  lastAction.element.outerHTML = lastAction.originalHTML;
};
```

### Navigation State Calculations
Complex navigation requires efficient lookup algorithms:

```typescript
const getNavigationInfo = () => {
  // Cross-chapter note lookup
  for (const notebook of notebooks) {
    for (const chapter of notebook.chapters) {
      const noteIndex = chapter.notes.findIndex(n => n.id === noteId);
      if (noteIndex !== -1) {
        return {
          previousNote: noteIndex > 0 ? chapter.notes[noteIndex - 1] : null,
          nextNote: noteIndex < chapter.notes.length - 1 ? chapter.notes[noteIndex + 1] : null,
          isFirst: noteIndex === 0,
          isLast: noteIndex === chapter.notes.length - 1
        };
      }
    }
  }
};
```

### Content Generation Patterns
Smart content generation based on context provides realistic user experiences:

```typescript
const generateSampleContent = (noteTitle: string) => {
  const title = noteTitle.toLowerCase();
  
  if (title.includes('cell') || title.includes('membrane')) {
    return { title: noteTitle, content: `Cell Structure and Function...` };
  } else if (title.includes('velocity') || title.includes('motion')) {
    return { title: noteTitle, content: `Velocity and Motion Analysis...` };
  }
  // Default fallback content
};
```

### Quiz System Implementation Patterns

Key learnings from building the complete quiz system:

```typescript
// Mock Data Strategy for Demo Features
const mockQuizData = {
  quizResults: {
    totalQuestions: 12,
    correctAnswers: 7,
    score: 58,
    notebookTitle: 'Biology Fundamentals',
    topicsStudied: ['Cell Structure', 'Genetics', 'Evolution']
  },
  questions: [
    {
      id: 'q1',
      question: 'What is the primary function of mitochondria?',
      userAnswer: 'Energy production',
      correctAnswer: 'Energy production',
      isCorrect: true,
      explanation: 'Mitochondria are the powerhouse of the cell...',
      keyTakeaways: ['Key point 1', 'Key point 2']
    }
  ]
};

// URL Parameter Passing for Stateful Navigation
const handleRetryQuiz = () => {
  const params = new URLSearchParams();
  if (notebookId) params.set('notebook', notebookId);
  if (topicIds) params.set('topics', topicIds);
  router.push(`/ai/quiz/setup?${params.toString()}`);
};

// AI Question Generation with Fallback
const generateQuizQuestions = async () => {
  try {
    const response = await fetch('/api/ai/quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        notebookId,
        chapterIds: topicIds,
        questionCount,
        questionType,
        difficulty: 'medium'
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to generate quiz questions');
    }
    
    const data = await response.json();
    setQuestions(data.questions);
  } catch (error) {
    setErrorMessage('Failed to generate quiz questions');
    // Fallback to demo mode or retry logic
  }
};
```

### Quiz UX Patterns
- **Immediate Visual Feedback**: Color-coded results (green=correct, red=incorrect)
- **Progress Tracking**: Visual progress bars and question navigation dots
- **Performance Feedback**: Encouraging messages based on score thresholds
- **Detailed Review**: Question-by-question analysis with explanations
- **Multiple Navigation Options**: Retry, return to notebook, review answers

## UI Patterns

- **Current Design**: Clean black/white/gray theme (students can change this!)
- **Layout**: Consistent navigation + content structure
- **Styling**: Tailwind CSS for easy customization
- **Components**: Place new components in `/src/components`, organize by feature
- **State**: Use React hooks and context when needed
- **Responsive**: Mobile-first approach recommended

## Deployment Considerations

1. **Database**: Ensure Supabase project is set up with proper pooling
2. **Environment**: All environment variables must be set
3. **Seeds**: Run `npm run setup` on first deployment
4. **Storage**: Configure Supabase storage bucket policies
5. **Email**: Verify SendGrid sender domain