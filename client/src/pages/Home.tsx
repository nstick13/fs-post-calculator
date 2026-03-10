import { useState, useMemo } from "react";
import { useCompensationData } from "@/hooks/use-data";
import { PostSearchInput } from "@/components/PostSearchInput";
import { Post } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calculator, TrendingUp, AlertCircle, Loader2, Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// Formatting helpers
const formatUSD = (val: number) => 
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);

const formatPercent = (val: number) => 
  `${(val * 100).toFixed(0)}%`;

export default function Home() {
  const { data, isLoading, error } = useCompensationData();
  
  const [grade, setGrade] = useState<number>(1);
  const [step, setStep] = useState<number>(1);
  const [familySize, setFamilySize] = useState<number>(1);
  const [selectedPosts, setSelectedPosts] = useState<Post[]>([]);
  const [sortBy, setSortBy] = useState<'asc' | 'desc'>('desc');

  // Compute calculated values
  const results = useMemo(() => {
    if (!data) return [];
    
    // 1. Base Salary & Overseas lookup
    const salaryRow = data.fspay.find(r => r.grade === grade && r.step === step);
    if (!salaryRow) return [];
    const { base_salary, overseas_salary } = salaryRow;

    // 2. Spendable Income lookup
    const sortedSpendable = [...data.spendable].sort((a, b) => b.salary_floor - a.salary_floor);
    // Find the largest floor that is <= base_salary
    const spendableRow = sortedSpendable.find(r => r.salary_floor <= base_salary) || sortedSpendable[sortedSpendable.length - 1];
    
    // Family size caps at 6 conceptually for spendable calculation
    const effectiveFamilySize = Math.min(Math.max(familySize, 1), 6);
    const spendableKey = `fs${effectiveFamilySize}` as keyof typeof spendableRow;
    const spendable_income = Number(spendableRow[spendableKey]) || 0;

    // 3. Calculate for each selected post
    const postResults = selectedPosts.map(post => {
      const hardship_dollar = base_salary * post.hardship;
      const cola_dollar = spendable_income * post.cola;
      const allowance_total = hardship_dollar + cola_dollar;
      const estimated_total = overseas_salary + allowance_total;

      return {
        post,
        hardship_dollar,
        cola_dollar,
        allowance_total,
        estimated_total
      };
    }).filter(Boolean);

    // 4. Apply sort
    postResults.sort((a, b) => {
      if (sortBy === 'asc') return a!.estimated_total - b!.estimated_total;
      return b!.estimated_total - a!.estimated_total;
    });

    return postResults;
  }, [data, grade, step, familySize, selectedPosts, sortBy]);

  const activeSalary = useMemo(() => {
    if (!data) return null;
    return data.fspay.find(r => r.grade === grade && r.step === step);
  }, [data, grade, step]);

  const handleSelectPost = (post: Post) => {
    setSelectedPosts(prev => [...prev, post]);
  };

  const handleDeselectPost = (key: string) => {
    setSelectedPosts(prev => prev.filter(p => p.key !== key));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50/50">
        <Loader2 className="w-12 h-12 text-slate-300 animate-spin mb-4" />
        <h2 className="text-xl font-medium text-slate-600 tracking-tight">Loading compensation data...</h2>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen p-8 bg-slate-50 flex items-center justify-center">
        <Alert variant="destructive" className="max-w-2xl bg-white shadow-xl rounded-xl border-red-100">
          <AlertCircle className="h-5 w-5" />
          <AlertTitle className="font-semibold text-lg">Error loading data</AlertTitle>
          <AlertDescription className="mt-2 text-slate-600">
            Could not fetch the necessary CSV files. Please ensure <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">fspay.csv</code>, <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">posts.csv</code>, and <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">spendable_income.csv</code> are located in the public directory.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/80 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 text-white p-2.5 rounded-xl shadow-md">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900" style={{ fontFamily: 'var(--font-display)' }}>
                Foreign Service Pay
              </h1>
              <p className="text-sm font-medium text-slate-500">Post Compensation Calculator</p>
              <p className="text-xs text-slate-400 mt-0.5">Allowances updated: March 2026</p>
            </div>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 space-y-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Controls Section */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="shadow-lg shadow-slate-200/50 border-slate-200/60 rounded-2xl overflow-visible">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-5">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="w-5 h-5 text-slate-400" />
                  Your Profile
                </CardTitle>
                <CardDescription>Enter your grade, step, and family size, including yourself</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Grade (Class)</label>
                  <Select value={grade.toString()} onValueChange={(val) => setGrade(Number(val))}>
                    <SelectTrigger className="bg-white rounded-xl shadow-sm h-11 border-slate-200">
                      <SelectValue placeholder="Select grade" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 9 }, (_, i) => i + 1).map(g => (
                        <SelectItem key={g} value={g.toString()}>Grade {g}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Step</label>
                  <Select value={step.toString()} onValueChange={(val) => setStep(Number(val))}>
                    <SelectTrigger className="bg-white rounded-xl shadow-sm h-11 border-slate-200">
                      <SelectValue placeholder="Select step" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 14 }, (_, i) => i + 1).map(s => (
                        <SelectItem key={s} value={s.toString()}>Step {s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Family Size</label>
                  <Select value={familySize.toString()} onValueChange={(val) => setFamilySize(Number(val))}>
                    <SelectTrigger className="bg-white rounded-xl shadow-sm h-11 border-slate-200">
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 6 }, (_, i) => i + 1).map(s => (
                        <SelectItem key={s} value={s.toString()}>{s} {s === 6 ? 'or more' : ''}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {activeSalary && (
                  <div className="mt-6 pt-5 border-t border-slate-100">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium text-slate-500">Base Salary</span>
                        <details className="relative inline-flex items-center">
                          <summary className="list-none cursor-pointer text-slate-400 hover:text-slate-600 marker:hidden">
                            <Info className="w-3.5 h-3.5" />
                          </summary>
                          <div className="absolute bottom-full left-1/2 z-20 mb-2 w-64 -translate-x-1/2 rounded-lg bg-slate-100 border border-slate-200 px-3 py-2 text-xs font-normal leading-relaxed text-slate-800 shadow-md">
                            Base Salary, not Overseas Comparability Pay, is used to calculate COLA.
                          </div>
                        </details>
                      </div>
                      <span className="text-lg font-bold text-slate-800">{formatUSD(activeSalary.base_salary)}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Table Section */}
          <div className="lg:col-span-8 space-y-6">
            <Card className="shadow-lg shadow-slate-200/50 border-slate-200/60 rounded-2xl overflow-hidden flex-1">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-5">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MapPin className="w-5 h-5 text-slate-400" />
                  Compare Posts
                </CardTitle>
                <CardDescription>Select up to 8 posts to compare total compensation</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                
                <div className="mb-6">
                  <PostSearchInput
                    selectedPosts={selectedPosts}
                    onSelectPost={handleSelectPost}
                    onDeselectPost={handleDeselectPost}
                    maxSelected={8}
                  />
                </div>

                <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm bg-white">
                  <Table>
                    <TableHeader className="bg-slate-50">
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="w-12 text-center font-semibold text-slate-700">#</TableHead>
                        <TableHead className="font-semibold text-slate-700 h-12">Location</TableHead>
                        <TableHead className="text-right font-semibold text-slate-700">Hardship</TableHead>
                        <TableHead className="text-right font-semibold text-slate-700">COLA</TableHead>
                        <TableHead className="text-right font-semibold text-slate-700">Total Allowance</TableHead>
                        <TableHead 
                          className="text-right font-semibold text-slate-900 cursor-pointer hover:bg-slate-100 transition-colors group"
                          onClick={() => setSortBy(s => s === 'asc' ? 'desc' : 'asc')}
                        >
                          <div className="flex items-center justify-end gap-1">
                            Estimated Total
                            <span className="text-slate-400 group-hover:text-slate-700 transition-colors">
                              {sortBy === 'desc' ? '↓' : '↑'}
                            </span>
                          </div>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {results.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="h-48 text-center text-slate-500">
                            <div className="flex flex-col items-center justify-center gap-2">
                              <MapPin className="h-8 w-8 text-slate-200" />
                              <p>Select posts above to see comparison</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        results.map((row, i) => (
                          <TableRow key={row!.post.key} className="hover:bg-slate-50/80 transition-colors">
                            <TableCell className="text-center font-semibold text-slate-500">{i + 1}</TableCell>
                            <TableCell className="font-medium text-slate-900">
                              <div className="flex flex-col">
                                <span>{row!.post.post}</span>
                                <span className="text-xs text-slate-500 font-normal">{row!.post.country}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex flex-col">
                                <span className="font-medium">{formatUSD(row!.hardship_dollar)}</span>
                                <span className="text-xs text-slate-400">{formatPercent(row!.post.hardship)}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex flex-col">
                                <span className="font-medium">{formatUSD(row!.cola_dollar)}</span>
                                <span className="text-xs text-slate-400">{formatPercent(row!.post.cola)}</span>
                              </div>
                            </TableCell>
                            <TableCell className="text-right font-medium text-slate-600">
                              {formatUSD(row!.allowance_total)}
                            </TableCell>
                            <TableCell className="text-right font-bold text-slate-900">
                              <Badge variant="outline" className="bg-slate-50 border-slate-200 text-sm py-1 px-3">
                                {formatUSD(row!.estimated_total)}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
                <p className="mt-4 text-xs text-slate-400 leading-relaxed">
                  Your Estimated Total is based on the Hardship, COLA and the Overseas Comparability Pay.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <footer className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pb-10">
        <div className="text-center text-xs text-slate-400 space-y-3">
          <div className="flex justify-center">
            <a
              href="https://buymeacoffee.com/workingmannate"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-yellow-300 px-4 py-2 text-sm font-semibold text-black shadow-sm hover:bg-yellow-400 transition-colors"
            >
              ☕ Buy me a coffee
            </a>
          </div>
          <p>© Nate T Great {new Date().getFullYear()}. All rights reserved.</p>
          <p>
            This calculator provides estimates only and is not an official U.S. Government compensation tool.
          </p>
        </div>
      </footer>
    </div>
  );
}
