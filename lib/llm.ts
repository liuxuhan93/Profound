import OpenAI from 'openai';

// Use Groq (free tier) - compatible with OpenAI API
// Get your free API key from https://console.groq.com/keys
function getLLMClient() {
  // Try Groq first (free tier), fallback to OpenAI if configured
  const groqApiKey = process.env.GROQ_API_KEY;
  const openaiApiKey = process.env.OPENAI_API_KEY;

  if (groqApiKey) {
    return new OpenAI({
      apiKey: groqApiKey,
      baseURL: 'https://api.groq.com/openai/v1',
    });
  }

  if (openaiApiKey) {
    return new OpenAI({
      apiKey: openaiApiKey,
    });
  }

  throw new Error(
    'No LLM API key found. Please set either GROQ_API_KEY (free) or OPENAI_API_KEY in .env.local. ' +
    'Get a free Groq API key at https://console.groq.com/keys'
  );
}

export async function fetchWebpageContent(url: string): Promise<string> {
  try {
    // Use a simple fetch to get the webpage content
    // In production, you might want to use a service like Puppeteer or a scraping API
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch webpage: ${response.statusText}`);
    }

    const html = await response.text();
    
    // Extract text content from HTML (simple approach)
    // Remove script and style tags
    const text = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // Limit content length to avoid token limits
    return text.substring(0, 10000);
  } catch (error) {
    console.error('Error fetching webpage:', error);
    throw new Error(`Failed to fetch webpage content: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function extractPageTitle(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      return null;
    }

    const html = await response.text();
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    return titleMatch ? titleMatch[1].trim() : null;
  } catch (error) {
    console.error('Error extracting title:', error);
    return null;
  }
}

export async function generateSummary(url: string, content: string): Promise<string> {
  const client = getLLMClient();
  const isGroq = !!process.env.GROQ_API_KEY;
  
  // Use free Groq model (Llama 3.1) - OpenAI models require paid credits
  // Groq: Free tier with Llama 3.1 (no credit card needed)
  // OpenAI: Requires paid credits - using gpt-4o (latest and most capable)
  // Note: GPT-5 doesn't exist yet. Available models: gpt-4o, gpt-4-turbo, gpt-4o-mini
  const model = isGroq ? 'llama-3.1-70b-versatile' : 'gpt-4o';

  try {
    const completion = await client.chat.completions.create({
      model: model,
      messages: [
        {
          role: 'system',
          content: `You are a professional content summarizer. Create well-structured, formatted summaries that include:
- A clear, descriptive title
- An engaging introduction paragraph
- Key points organized as bulleted lists
- Relevant sections with subheadings when appropriate
- Professional formatting with proper spacing

Format the output in a clean, readable structure similar to professional articles or documentation. Use markdown-style formatting for headings (## for main sections) and bullet points (- for lists).`,
        },
        {
          role: 'user',
          content: `Please create a comprehensive, well-formatted summary of the following webpage content from ${url}:\n\n${content}\n\nFormat it with a title, introduction, key points as bullets, and organized sections.`,
        },
      ],
      temperature: 0.7,
      max_tokens: 800,
    });

    const summary = completion.choices[0]?.message?.content;
    
    if (!summary) {
      throw new Error(`No summary generated from ${isGroq ? 'Groq' : 'OpenAI'}`);
    }

    return summary.trim();
  } catch (error: any) {
    console.error('Error generating summary:', error);
    
    // Handle API errors
    if (error?.status === 429) {
      if (error?.message?.includes('quota') || error?.message?.includes('billing')) {
        const provider = isGroq ? 'Groq' : 'OpenAI';
        throw new Error(
          `${provider} API quota exceeded. ` +
          (isGroq 
            ? 'Please check your usage at https://console.groq.com/usage. Groq free tier has generous limits.'
            : 'Please check your billing at https://platform.openai.com/account/billing')
        );
      }
      throw new Error('Rate limit exceeded. Please try again in a moment.');
    }
    
    if (error?.status === 401) {
      const provider = isGroq ? 'Groq' : 'OpenAI';
      throw new Error(`Invalid ${provider} API key. Please check your API key in .env.local`);
    }
    
    if (error?.status === 402) {
      throw new Error('Payment required. Please add payment method to your account or use Groq free tier.');
    }
    
    // Generic error
    const errorMessage = error?.message || 'Unknown error';
    throw new Error(`Failed to generate summary: ${errorMessage}`);
  }
}
