import { TavilyClient } from 'tavily';

// Initialize Tavily with the API key
const tavily = new TavilyClient({ apiKey: process.env.TAVILY_API_KEY! });

// Search the web
export async function searchWeb(query: string) {
  const response = await tavily.search({
    query: query,
    search_depth: 'basic',
    max_results: 3,
  });

  // Format results 
  let results = `Search Results for "${query}":\n\n`;
  
  response.results.forEach((result, index) => {
    results += `${index + 1}. ${result.title}\n`;
    results += `   ${result.content}\n`;
    results += `   Source: ${result.url}\n\n`;
  });

  return results;
}