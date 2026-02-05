# URL Summarization Workspace

A modern web application that allows users to generate AI-powered summaries of webpages using LLM technology.

## Features

- **Create Summaries**: Enter any URL to generate an AI-powered summary
- **Session Management**: View, copy, download, and delete summary sessions
- **Persistent Storage**: All sessions are saved locally
- **Modern UI**: Clean, responsive design with smooth animations
- **Real LLM Integration**: Uses OpenAI GPT-4 to generate summaries

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **LLM Provider**: OpenAI (GPT-4o-mini)

## Prerequisites

- Node.js 18+ and npm/yarn
- OpenAI API key

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd profound
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory with **one** of the following options:

   **Option 1: Groq (FREE - Recommended)**
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   ```
   Get your free API key from [Groq Console](https://console.groq.com/keys) - No credit card required!

   **Option 2: OpenAI (Paid)**
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ```
   Get your API key from [OpenAI](https://platform.openai.com/api-keys).

   **Note**: The application will automatically use Groq if `GROQ_API_KEY` is set, otherwise it will use OpenAI. Groq provides a generous free tier with no credit card required.

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
profound/
├── app/
│   ├── api/
│   │   └── sessions/          # API routes for session management
│   ├── globals.css            # Global styles
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Main page component
├── components/
│   ├── CreateSessionForm.tsx  # Form for creating new summaries
│   ├── SessionList.tsx        # Sidebar list of sessions
│   └── SessionView.tsx        # View for displaying a session
├── lib/
│   ├── db.ts                  # Database operations (file-based)
│   ├── llm.ts                 # LLM integration and web scraping
│   └── utils.ts               # Utility functions
├── types/
│   └── session.ts             # TypeScript type definitions
└── data/
    └── sessions.json          # Persistent storage (auto-created)
```

## API Endpoints

### `GET /api/sessions`
Returns all summary sessions.

**Response:**
```json
{
  "sessions": [
    {
      "id": "string",
      "url": "string",
      "summary": "string",
      "title": "string",
      "createdAt": "string",
      "updatedAt": "string"
    }
  ]
}
```

### `POST /api/sessions`
Creates a new summary session.

**Request:**
```json
{
  "url": "https://example.com"
}
```

**Response:**
```json
{
  "session": {
    "id": "string",
    "url": "string",
    "summary": "string",
    "title": "string",
    "createdAt": "string",
    "updatedAt": "string"
  }
}
```

### `GET /api/sessions/[id]`
Returns a specific session by ID.

**Response:**
```json
{
  "session": {
    "id": "string",
    "url": "string",
    "summary": "string",
    "title": "string",
    "createdAt": "string",
    "updatedAt": "string"
  }
}
```

### `DELETE /api/sessions/[id]`
Deletes a session by ID.

**Response:**
```json
{
  "success": true
}
```

## Design Decisions

For detailed design decisions and architecture notes, see [DESIGN_DECISIONS.md](./DESIGN_DECISIONS.md).

### Architecture
- **Next.js App Router**: Chosen for its modern API route handling and server-side capabilities
- **File-based Storage**: Using JSON files for simplicity and portability. In production, this could be replaced with a proper database
- **Component-based Structure**: Clear separation of concerns with reusable components

### State Management
- **React Hooks**: Using `useState` and `useEffect` for local state management. For a larger app, Context API or Zustand could be added
- **Server State**: Sessions are fetched from the API, keeping the frontend stateless

### LLM Integration
- **OpenAI GPT-4 Turbo**: Selected for high-quality summaries. The implementation is abstracted, making it easy to switch providers
- **Error Handling**: Comprehensive error handling for network failures, invalid URLs, and API errors
- **Content Extraction**: Simple HTML parsing for webpage content. For production, consider using a dedicated scraping service

### UI/UX
- **Responsive Design**: Works well on desktop and tablet devices
- **Animations**: Smooth transitions using Framer Motion for better user experience
- **Loading States**: Clear feedback during async operations
- **Error States**: User-friendly error messages

## Improvements for Production

With more time, I would:

1. **Database Migration**: Replace file-based storage with PostgreSQL or MongoDB
2. **Authentication**: Add user accounts and session ownership
3. **Rate Limiting**: Implement rate limiting for API endpoints
4. **Caching**: Add caching for frequently accessed sessions
5. **Web Scraping Service**: Use a dedicated service like Puppeteer or ScraperAPI for better content extraction
6. **Testing**: Add unit tests for utilities and integration tests for API routes
7. **Error Monitoring**: Integrate Sentry or similar for error tracking
8. **Performance**: Add pagination for large session lists
9. **Search**: Implement search functionality for sessions
10. **Export Options**: Add more export formats (PDF, Markdown, etc.)
11. **Retry Logic**: Add automatic retry for failed LLM calls
12. **URL Validation**: Enhanced URL validation with better error messages
13. **Dark Mode Toggle**: Add a user preference for dark/light mode
14. **Session Grouping**: Allow users to organize sessions into folders/categories

## License

This project is part of a coding challenge submission.
