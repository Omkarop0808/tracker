'use client';
import { useState, useEffect, useRef } from 'react';
import { applicationSchema, ApplicationFormData } from '@/lib/validations';
import { Loader2, Sparkles, CheckCircle } from 'lucide-react';

export default function ApplicationForm({ onSuccess }: { onSuccess: () => void }) {
  const [formData, setFormData] = useState<ApplicationFormData>({
    company: '',
    role: '',
    date_applied: new Date().toISOString().split('T')[0],
    status: 'Applied',
    email: '',
    job_url: ''
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  const [showToast, setShowToast] = useState(false);
  
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const fetchSuggestions = async (term: string) => {
    if (!term) {
      setSuggestions([]);
      return;
    }
    try {
      const url = process.env.NEXT_PUBLIC_JOBSPY_URL || 'http://localhost:8000';
      const res = await fetch(`${url}/search?term=${encodeURIComponent(term)}`);
      if (res.ok) {
        const data = await res.json();
        setSuggestions(data.data || []);
      }
    } catch (e) {
      // Fail silently
    }
  };

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (formData.role && showSuggestions) {
      debounceRef.current = setTimeout(() => {
        fetchSuggestions(formData.role);
      }, 500);
    } else {
      setSuggestions([]);
    }
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [formData.role, showSuggestions]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'role') setShowSuggestions(true);
    // clear error
    if (errors[name]) {
      setErrors(prev => {
        const newErrs = { ...prev };
        delete newErrs[name];
        return newErrs;
      });
    }
  };

  const handleScrape = async () => {
    if (!formData.job_url) return;
    setIsScraping(true);
    try {
      const res = await fetch('/api/scrape-job', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: formData.job_url })
      });
      const json = await res.json();
      if (json.data) {
        setFormData(prev => ({
          ...prev,
          company: json.data.company || prev.company,
          role: json.data.role || prev.role,
          date_applied: json.data.date_posted || prev.date_applied
        }));
        setErrors(prev => {
          const newErrs = { ...prev };
          delete newErrs.job_url;
          return newErrs;
        });
      } else if (json.error) {
        setErrors(prev => ({ ...prev, job_url: json.error }));
      }
    } catch (e) {
      console.error(e);
      setErrors(prev => ({ ...prev, job_url: 'Failed to connect to scraper' }));
    } finally {
      setIsScraping(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    
    const validation = applicationSchema.safeParse(formData);
    if (!validation.success) {
      const newErrors: Record<string, string> = {};
      validation.error.issues.forEach(iss => {
        newErrors[iss.path[0]] = iss.message;
      });
      setErrors(newErrors);
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validation.data)
      });
      
      const json = await res.json();
      if (!res.ok) {
        if (json.issues) {
          const newErrors: Record<string, string> = {};
          json.issues.forEach((iss: any) => {
            newErrors[iss.field] = iss.message;
          });
          setErrors(newErrors);
        } else if (json.error) {
          setErrors({ form: json.error });
        }
      } else {
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
        setFormData({
          company: '',
          role: '',
          date_applied: new Date().toISOString().split('T')[0],
          status: 'Applied',
          email: '',
          job_url: ''
        });
        onSuccess();
      }
    } catch (e) {
      setErrors({ form: 'An unexpected error occurred' });
    } finally {
      setIsLoading(false);
    }
  };

  const selectSuggestion = (s: any) => {
    setFormData(prev => ({
      ...prev,
      role: s.title,
      company: s.company || prev.company,
      job_url: s.job_url || prev.job_url,
    }));
    setShowSuggestions(false);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm relative border-l-4 border-l-indigo-500">
      <div className="p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-6">Log Application</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="space-y-1 relative">
            <label className="text-sm font-medium text-slate-700">Job URL (optional)</label>
            <div className="flex gap-2">
              <input type="url" name="job_url" value={formData.job_url} onChange={handleChange} className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="https://..." />
              <button type="button" onClick={handleScrape} disabled={isScraping || !formData.job_url} className="px-3 py-2 bg-slate-100 text-slate-600 rounded-md hover:bg-slate-200 disabled:opacity-50 flex items-center gap-2 text-sm font-medium transition-colors">
                {isScraping ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                Auto-fill
              </button>
            </div>
            {errors.job_url && <p className="text-xs text-red-500">{errors.job_url}</p>}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Company *</label>
            <input type="text" name="company" value={formData.company} onChange={handleChange} className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.company ? 'border-red-500' : 'border-slate-300'}`} />
            {errors.company && <p className="text-xs text-red-500">{errors.company}</p>}
          </div>

          <div className="space-y-1 relative">
            <label className="text-sm font-medium text-slate-700">Role *</label>
            <input type="text" name="role" value={formData.role} onChange={handleChange} onFocus={() => setShowSuggestions(true)} onBlur={() => setTimeout(() => setShowSuggestions(false), 200)} className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.role ? 'border-red-500' : 'border-slate-300'}`} autoComplete="off" />
            {errors.role && <p className="text-xs text-red-500">{errors.role}</p>}
            
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg max-h-60 overflow-auto">
                {suggestions.map((s, i) => (
                  <div key={i} onClick={() => selectSuggestion(s)} className="px-4 py-2 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0 text-sm">
                    <div className="font-medium text-slate-800">{s.title}</div>
                    <div className="text-xs text-slate-500">{s.company} {s.location && `• ${s.location}`}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Date Applied *</label>
              <input type="date" name="date_applied" value={formData.date_applied} onChange={handleChange} className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.date_applied ? 'border-red-500' : 'border-slate-300'}`} />
              {errors.date_applied && <p className="text-xs text-red-500">{errors.date_applied}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-slate-700">Status *</label>
              <select name="status" value={formData.status} onChange={handleChange} className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.status ? 'border-red-500' : 'border-slate-300'}`}>
                <option value="Applied">Applied</option>
                <option value="Interview Scheduled">Interview Scheduled</option>
                <option value="Rejected">Rejected</option>
                <option value="Offer Received">Offer Received</option>
              </select>
              {errors.status && <p className="text-xs text-red-500">{errors.status}</p>}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700">Email Used *</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.email ? 'border-red-500' : 'border-slate-300'}`} placeholder="work@college.edu" />
            {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
          </div>

          {errors.form && <div className="p-3 bg-red-50 text-red-700 text-sm rounded-md">{errors.form}</div>}

          <button type="submit" disabled={isLoading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2">
            {isLoading && <Loader2 size={16} className="animate-spin" />}
            Save Application
          </button>
        </form>
      </div>

      {showToast && (
        <div className="absolute top-4 right-4 bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-md shadow-sm flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle size={16} className="text-green-600" />
          <span className="text-sm font-medium">Saved successfully!</span>
        </div>
      )}
    </div>
  );
}
