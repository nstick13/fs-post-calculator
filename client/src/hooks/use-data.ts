import { useQuery } from '@tanstack/react-query';
import Papa from 'papaparse';
import { Post, FSPay, SpendableIncome } from '@shared/schema';

// Helper to fetch and return plain text
async function fetchCSV(url: string) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}. Ensure the file exists in the public directory.`);
  }
  return await response.text();
}

export function useCompensationData() {
  return useQuery({
    queryKey: ['compensation-data'],
    queryFn: async () => {
      const [fspayText, postsText, spendableText] = await Promise.all([
        fetchCSV('/data/fspay.csv').catch(() => fetchCSV('/fspay.csv')), // Fallbacks if they placed them in root
        fetchCSV('/data/posts.csv').catch(() => fetchCSV('/posts.csv')),
        fetchCSV('/data/spendable_income.csv').catch(() => fetchCSV('/spendable_income.csv'))
      ]);

      const fspay = Papa.parse(fspayText, { 
        header: true, 
        dynamicTyping: true, 
        skipEmptyLines: true,
        transformHeader: (h) => h.trim()
      }).data.map((row: any) => ({
        grade: row['Class'],
        step: row['Step'],
        base_salary: row['Base Salary'],
        overseas_salary: row['Overseas']
      })) as FSPay[];

      const posts = Papa.parse(postsText, { 
        header: true, 
        dynamicTyping: true, 
        skipEmptyLines: true,
        transformHeader: (h) => h.trim()
      }).data.map((row: any) => ({
        key: String(row['key'] || row['Key']),
        country: String(row['Country']),
        post: String(row['Post']),
        hardship: Number(row['Hardship']) || 0,
        cola: Number(row['COLA']) || 0
      })) as Post[];

      const spendable = Papa.parse(spendableText, { 
        header: true, 
        dynamicTyping: true, 
        skipEmptyLines: true,
        transformHeader: (h) => h.trim()
      }).data.map((row: any) => ({
        salary_floor: Number(row['Salary_Floor']),
        fs1: Number(row['fs1']),
        fs2: Number(row['fs2']),
        fs3: Number(row['fs3']),
        fs4: Number(row['fs4']),
        fs5: Number(row['fs5']),
        fs6: Number(row['fs6'])
      })) as SpendableIncome[];

      return { fspay, posts, spendable };
    },
    staleTime: Infinity, // Data doesn't change during session
  });
}
