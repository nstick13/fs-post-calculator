import React, { useState, useRef, useEffect } from 'react';
import { usePostSearch } from '@/hooks/usePostSearch';
import { Post } from '@shared/schema';
import { X, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface PostSearchInputProps {
  selectedPosts: Post[];
  onSelectPost: (post: Post) => void;
  onDeselectPost: (key: string) => void;
  maxSelected?: number;
}

export function PostSearchInput({
  selectedPosts,
  onSelectPost,
  onDeselectPost,
  maxSelected = 8,
}: PostSearchInputProps) {
  const { searchQuery, results, isLoading, handleSearch } = usePostSearch();
  const [showResults, setShowResults] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isMaxedOut = selectedPosts.length >= maxSelected;

  // Close results when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    handleSearch(value);
    setShowResults(value.length > 0);
  };

  const handleSelectPost = (post: Post) => {
    if (!isMaxedOut) {
      onSelectPost(post);
      setInputValue('');
      setShowResults(false);
      inputRef.current?.focus();
    }
  };

  const handleDeselectPost = (key: string) => {
    onDeselectPost(key);
  };

  return (
    <div className="w-full">
      {/* Selected posts */}
      {selectedPosts.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {selectedPosts.map(post => (
            <Badge
              key={post.key}
              variant="secondary"
              className="bg-slate-100 text-slate-800 hover:bg-slate-200 px-2 py-1 flex items-center font-medium"
            >
              <span className="text-sm">{post.post}</span>
              <button
                onClick={() => handleDeselectPost(post.key)}
                className="ml-1.5 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 hover:bg-slate-300 p-0.5 transition-colors"
                aria-label={`Remove ${post.post}`}
              >
                <X className="h-3 w-3 text-slate-500 hover:text-slate-700" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Search input container */}
      <div className="relative" ref={containerRef}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          <Input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            onFocus={() => inputValue.length > 0 && setShowResults(true)}
            placeholder="Search posts by name or country..."
            className="pl-10 pr-4 bg-white rounded-xl shadow-sm h-11 border-slate-200"
            disabled={isMaxedOut && selectedPosts.length > 0}
            aria-label="Search posts"
          />
        </div>

        {/* Results dropdown */}
        {showResults && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg z-50 max-h-64 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center text-sm text-slate-500">
                Loading posts...
              </div>
            ) : results.length === 0 ? (
              <div className="p-4 text-center text-sm text-slate-500">
                {inputValue.length === 0 ? 'Start typing to search...' : 'No posts found'}
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {results.map(post => {
                  const isSelected = selectedPosts.some(p => p.key === post.key);
                  return (
                    <li key={post.key}>
                      <button
                        onClick={() => handleSelectPost(post)}
                        disabled={isMaxedOut && !isSelected}
                        className={cn(
                          'w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors flex justify-between items-start',
                          isMaxedOut && !isSelected && 'opacity-50 cursor-not-allowed hover:bg-white',
                          isSelected && 'bg-slate-50'
                        )}
                      >
                        <div className="flex-1">
                          <div className="font-medium text-slate-900">{post.post}</div>
                          <div className="text-xs text-slate-500">{post.country}</div>
                        </div>
                        {isSelected && (
                          <div className="ml-2 text-slate-400">✓</div>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Counter */}
      <div className="mt-2 text-xs text-slate-400 font-medium">
        {selectedPosts.length}/{maxSelected} posts selected
      </div>
    </div>
  );
}
