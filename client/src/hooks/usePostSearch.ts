import { useState, useEffect, useRef, useCallback } from 'react';
import { Post } from '@shared/schema';

interface PostSearchState {
  posts: Post[];
  searchQuery: string;
  results: Post[];
  isLoading: boolean;
}

export function usePostSearch() {
  const [state, setState] = useState<PostSearchState>({
    posts: [],
    searchQuery: '',
    results: [],
    isLoading: true,
  });

  const timerRef = useRef<NodeJS.Timeout>();

  // Load posts once on mount
  useEffect(() => {
    async function loadPosts() {
      try {
        const response = await fetch('/data/posts.csv').catch(() => fetch('/posts.csv'));
        if (!response.ok) throw new Error('Failed to fetch posts');
        
        const text = await response.text();
        const lines = text.trim().split('\n');
        const header = lines[0];
        
        const posts: Post[] = lines.slice(1).map(line => {
          // Handle quoted fields that may contain commas
          let fields: string[] = [];
          let current = '';
          let inQuotes = false;
          
          for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
              inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
              fields.push(current.replace(/^"|"$/g, ''));
              current = '';
            } else {
              current += char;
            }
          }
          fields.push(current.replace(/^"|"$/g, ''));

          return {
            key: fields[0],
            country: fields[1],
            post: fields[2],
            hardship: parseFloat(fields[3]) || 0,
            cola: parseFloat(fields[4]) || 0,
          };
        });

        setState(prev => ({ ...prev, posts, isLoading: false }));
      } catch (error) {
        console.error('Failed to load posts:', error);
        setState(prev => ({ ...prev, isLoading: false }));
      }
    }

    loadPosts();
  }, []);

  // Search function - filter in-memory array
  const searchPosts = useCallback((query: string): Post[] => {
    if (!query.trim()) return [];
    
    const lowerQuery = query.toLowerCase();
    return state.posts
      .filter(p => 
        p.post.toLowerCase().includes(lowerQuery) ||
        p.country.toLowerCase().includes(lowerQuery)
      )
      .slice(0, 15); // Return only first 15 results
  }, [state.posts]);

  // Debounced search handler
  const handleSearch = useCallback((query: string) => {
    setState(prev => ({ ...prev, searchQuery: query }));

    // Clear existing timer
    if (timerRef.current) clearTimeout(timerRef.current);

    // Set new timer for debounced search (250ms)
    timerRef.current = setTimeout(() => {
      const results = searchPosts(query);
      setState(prev => ({ ...prev, results }));
    }, 250);
  }, [searchPosts]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return {
    searchQuery: state.searchQuery,
    results: state.results,
    isLoading: state.isLoading,
    handleSearch,
  };
}
