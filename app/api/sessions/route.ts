import { NextRequest, NextResponse } from 'next/server';
import { getSessions, createSession as dbCreateSession } from '@/lib/db';
import { generateSummary, fetchWebpageContent, extractPageTitle } from '@/lib/llm';
import { isValidUrl, generateId, normalizeUrl } from '@/lib/utils';
import { Session, CreateSessionRequest } from '@/types/session';

export async function GET() {
  try {
    const sessions = getSessions();
    return NextResponse.json({ sessions });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateSessionRequest = await request.json();
    const { url } = body;

    if (!url || typeof url !== 'string') {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    // Normalize URL (add protocol if missing)
    const normalizedUrl = normalizeUrl(url);
    
    if (!isValidUrl(normalizedUrl)) {
      return NextResponse.json(
        { error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    // Fetch webpage content
    const content = await fetchWebpageContent(normalizedUrl);
    
    // Extract page title
    const title = await extractPageTitle(normalizedUrl);

    // Generate summary using LLM
    const summary = await generateSummary(normalizedUrl, content);

    // Create session
    const now = new Date().toISOString();
    const session: Session = {
      id: generateId(),
      url: normalizedUrl,
      summary,
      title: title || undefined,
      createdAt: now,
      updatedAt: now,
    };

    dbCreateSession(session);

    return NextResponse.json({ session }, { status: 201 });
  } catch (error) {
    console.error('Error creating session:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to create session';
    
    // Return appropriate status codes based on error type
    let status = 500;
    if (errorMessage.includes('quota') || errorMessage.includes('billing') || errorMessage.includes('Payment required')) {
      status = 402; // Payment Required
    } else if (errorMessage.includes('Invalid') || errorMessage.includes('API key')) {
      status = 401; // Unauthorized
    } else if (errorMessage.includes('Rate limit')) {
      status = 429; // Too Many Requests
    } else if (errorMessage.includes('Invalid URL') || errorMessage.includes('URL is required')) {
      status = 400; // Bad Request
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status }
    );
  }
}
