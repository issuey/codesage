import { useState, useEffect } from 'react';
import { createClient } from '@metagptx/web-sdk';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Copy, Trash2, History, LogOut, Sparkles, Sun, Moon, Languages, User } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-javascript';

const client = createClient();

interface CodeGeneration {
  id: number;
  description: string;
  model: string;
  generated_code: string;
  language: string;
  created_at: string;
}

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [description, setDescription] = useState('');
  const [selectedModel, setSelectedModel] = useState('claude-4-5-sonnet');
  const [generatedCode, setGeneratedCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingProgress, setGeneratingProgress] = useState('');
  const [history, setHistory] = useState<CodeGeneration[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);
  const { toast } = useToast();
  const { theme, language, toggleTheme, toggleLanguage, t } = useTheme();
  const navigate = useNavigate();

  const AI_MODELS = [
    { value: 'claude-4-5-sonnet', label: `Claude 4.5 Sonnet (${t('recommended')})` },
    { value: 'gpt-5-chat', label: 'GPT-5 Chat' },
    { value: 'deepseek-v3.2', label: 'DeepSeek V3.2' },
    { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
  ];

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (generatedCode) {
      Prism.highlightAll();
    }
  }, [generatedCode]);

  const checkAuth = async () => {
    try {
      const response = await client.auth.me();
      setUser(response.data);
      loadHistory();
    } catch (error) {
      console.error('Not authenticated');
    }
  };

  const handleLogin = () => {
    client.auth.toLogin();
  };

  const handleLogout = async () => {
    await client.auth.logout();
    setUser(null);
    setHistory([]);
  };

  const loadHistory = async () => {
    try {
      const response = await client.entities.code_generations.query({
        sort: '-created_at',
        limit: 20,
      });
      setHistory(response.data.items || []);
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  };

  const cleanCode = (code: string): string => {
    let cleaned = code.replace(/^```[\w]*\n?/gm, '');
    cleaned = cleaned.replace(/\n?```$/gm, '');
    return cleaned.trim();
  };

  const generateCode = async () => {
    if (!description.trim()) {
      toast({ title: t('enterDescription'), variant: 'destructive' });
      return;
    }

    setIsGenerating(true);
    setGeneratedCode('');
    setGeneratingProgress(t('initializing'));

    try {
      const systemPrompt = `You are a professional frontend developer. Users will describe the app they want, and you need to generate complete HTML code, including CSS and JavaScript.
Requirements:
1. Generate a complete HTML document with <!DOCTYPE html>, <html>, <head>, and <body> tags
2. Write CSS styles in <style> tags
3. Write JavaScript code in <script> tags
4. Code should be concise, modern, and beautiful
5. Ensure the code can run directly in the browser
6. Only return code, no explanatory text, do not use markdown code block markers (like \`\`\`html)`;

      let fullCode = '';
      let chunkCount = 0;
      
      setGeneratingProgress(t('analyzing'));
      
      await client.ai.gentxt({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: description }
        ],
        model: selectedModel,
        stream: true,
        onChunk: (chunk) => {
          chunkCount++;
          fullCode += chunk.content;
          
          if (chunkCount < 10) {
            setGeneratingProgress(t('buildingHTML'));
          } else if (chunkCount < 30) {
            setGeneratingProgress(t('writingCSS'));
          } else if (chunkCount < 50) {
            setGeneratingProgress(t('addingJS'));
          } else {
            setGeneratingProgress(t('refining'));
          }
          
          const cleanedCode = cleanCode(fullCode);
          setGeneratedCode(cleanedCode);
        },
        onComplete: async (result) => {
          fullCode = result.content;
          const cleanedCode = cleanCode(fullCode);
          setGeneratedCode(cleanedCode);
          setGeneratingProgress(t('completed'));
          
          try {
            await client.entities.code_generations.create({
              data: {
                description,
                model: selectedModel,
                generated_code: cleanedCode,
                language: 'html',
                created_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
              },
            });
            await loadHistory();
            toast({ title: t('generateSuccess') });
          } catch (error) {
            console.error('Failed to save:', error);
          }
        },
        onError: (error) => {
          const errorMsg = error?.data?.detail || error?.response?.data?.detail || error?.message || t('generateFailed');
          toast({ title: errorMsg, variant: 'destructive' });
          setGeneratingProgress('');
        },
      });
    } catch (error: any) {
      const errorMsg = error?.data?.detail || error?.response?.data?.detail || error?.message || t('generateFailed');
      toast({ title: errorMsg, variant: 'destructive' });
      setGeneratingProgress('');
    } finally {
      setIsGenerating(false);
      setTimeout(() => setGeneratingProgress(''), 2000);
    }
  };

  const copyCode = () => {
    navigator.clipboard.writeText(generatedCode);
    toast({ title: t('copied') });
  };

  const loadHistoryItem = (item: CodeGeneration) => {
    setDescription(item.description);
    setSelectedModel(item.model);
    setGeneratedCode(item.generated_code);
    setShowHistory(false);
  };

  const handleDeleteClick = (id: number) => {
    setItemToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (itemToDelete === null) return;
    
    try {
      await client.entities.code_generations.delete({ id: itemToDelete.toString() });
      await loadHistory();
      toast({ title: t('deleted') });
    } catch (error) {
      toast({ title: t('deleteFailed'), variant: 'destructive' });
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const getInitials = (name: string) => {
    if (!name) return '?';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  if (!user) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${theme === 'dark' ? 'bg-[#0F172A]' : 'bg-gray-50'}`}>
        <Card className={`max-w-md w-full p-8 ${theme === 'dark' ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'}`}>
          <div className="text-center">
            <img 
              src="/logo.svg" 
              alt="CodeSage Logo" 
              className="w-24 h-24 mx-auto mb-6"
            />
            <h1 className={`text-3xl font-bold mb-2 ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}`}>{t('appName')}</h1>
            <p className={`mb-8 ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}`}>{t('appDescription')}</p>
            <Button onClick={handleLogin} className="w-full bg-[#3B82F6] hover:bg-[#2563EB]">
              {t('login')}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-[#0F172A] text-[#F8FAFC]' : 'bg-gray-50 text-gray-900'}`}>
      {/* Header */}
      <header className={`border-b ${theme === 'dark' ? 'border-[#334155] bg-[#1E293B]' : 'border-gray-200 bg-white'}`}>
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <img 
              src="/logo.svg" 
              alt="CodeSage Logo" 
              className="w-8 h-8 sm:w-10 sm:h-10"
            />
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold">{t('appName')}</h1>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              className={`h-8 w-8 p-0 sm:h-9 sm:w-9 ${theme === 'dark' ? 'border-[#334155] hover:bg-[#334155]' : 'border-gray-300 hover:bg-gray-100'}`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleLanguage}
              className={`h-8 px-2 sm:h-9 sm:px-3 ${theme === 'dark' ? 'border-[#334155] hover:bg-[#334155]' : 'border-gray-300 hover:bg-gray-100'}`}
            >
              <Languages className="w-4 h-4 sm:mr-1" />
              <span className="hidden sm:inline">{language === 'zh' ? 'EN' : '中文'}</span>
            </Button>
            
            {/* 历史记录抽屉 */}
            <Sheet open={showHistory} onOpenChange={setShowHistory}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={`h-8 px-2 sm:h-9 sm:px-3 ${theme === 'dark' ? 'border-[#334155] hover:bg-[#334155]' : 'border-gray-300 hover:bg-gray-100'}`}
                >
                  <History className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">{t('history')}</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className={`w-[400px] sm:w-[540px] ${theme === 'dark' ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'}`}>
                <SheetHeader>
                  <SheetTitle className={theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}>{t('history')}</SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-2 max-h-[calc(100vh-120px)] overflow-y-auto">
                  {history.length === 0 ? (
                    <p className={`text-sm ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}`}>{t('noHistory')}</p>
                  ) : (
                    history.map((item) => (
                      <div
                        key={item.id}
                        className={`p-4 rounded-lg border cursor-pointer transition-colors ${theme === 'dark' ? 'bg-[#0F172A] border-[#334155] hover:border-[#3B82F6]' : 'bg-gray-50 border-gray-200 hover:border-[#3B82F6]'}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1" onClick={() => loadHistoryItem(item)}>
                            <p className="text-sm font-medium line-clamp-2 mb-2">
                              {item.description}
                            </p>
                            <p className={`text-xs ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-500'}`}>
                              {item.model} · {new Date(item.created_at).toLocaleString(language === 'zh' ? 'zh-CN' : 'en-US')}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteClick(item.id);
                            }}
                            className="text-red-400 hover:text-red-300 hover:bg-red-950"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </SheetContent>
            </Sheet>

            {/* 用户菜单 */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`h-8 w-8 p-0 sm:h-9 sm:w-9 rounded-full ${theme === 'dark' ? 'hover:bg-[#334155]' : 'hover:bg-gray-100'}`}
                >
                  <Avatar className="h-8 w-8 sm:h-9 sm:w-9">
                    <AvatarImage src={user.avatar_url || ''} alt={user.name || user.email} />
                    <AvatarFallback className="bg-[#3B82F6] text-white text-sm">
                      {getInitials(user.name || user.email)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className={`w-56 ${theme === 'dark' ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'}`}>
                <DropdownMenuLabel className={theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}>
                  {user.name || user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator className={theme === 'dark' ? 'bg-[#334155]' : 'bg-gray-200'} />
                <DropdownMenuItem 
                  onClick={() => navigate('/profile')}
                  className={theme === 'dark' ? 'text-[#F8FAFC] hover:bg-[#334155]' : 'text-gray-900 hover:bg-gray-100'}
                >
                  <User className="w-4 h-4 mr-2" />
                  {language === 'zh' ? '个人资料' : 'Profile'}
                </DropdownMenuItem>
                <DropdownMenuSeparator className={theme === 'dark' ? 'bg-[#334155]' : 'bg-gray-200'} />
                <DropdownMenuItem 
                  onClick={handleLogout}
                  className={theme === 'dark' ? 'text-[#F8FAFC] hover:bg-[#334155]' : 'text-gray-900 hover:bg-gray-100'}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  {t('logout')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6">
          {/* 左侧输入区 */}
          <div className="lg:col-span-2 space-y-4">
            <Card className={`p-4 sm:p-6 ${theme === 'dark' ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'}`}>
              <h2 className={`flex items-center gap-2 mb-4 text-lg sm:text-xl font-semibold ${theme === 'dark' ? 'text-[#FFFFFFFF]' : 'text-gray-900'}`}>
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#3B82F6]" />
                {t('describeYourApp')}
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className={`text-sm mb-2 block ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}`}>{t('selectModel')}</label>
                  <Select value={selectedModel} onValueChange={setSelectedModel}>
                    <SelectTrigger className={theme === 'dark' ? 'bg-[#0F172A] border-[#334155] text-[#F8FAFC]' : 'bg-white border-gray-300 text-gray-900'}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {AI_MODELS.map((model) => (
                        <SelectItem key={model.value} value={model.value}>
                          {model.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className={`text-sm mb-2 block ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}`}>{t('appDescription2')}</label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t('placeholder')}
                    className={`min-h-[200px] resize-none focus-visible:ring-0 focus-visible:ring-offset-0 ${theme === 'dark' ? 'bg-[#0F172A] border-[#334155] text-[#F8FAFC] placeholder:text-[#64748B]' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-400'}`}
                  />
                </div>

                <Button
                  onClick={generateCode}
                  disabled={isGenerating}
                  className="w-full bg-[#3B82F6] hover:bg-[#2563EB]"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {t('generating')}
                    </>
                  ) : (
                    t('generateCode')
                  )}
                </Button>

                {generatingProgress && (
                  <div className={`border rounded-lg p-4 ${theme === 'dark' ? 'bg-[#0F172A] border-[#334155]' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex items-center gap-3">
                      <Loader2 className="w-5 h-5 text-[#3B82F6] animate-spin" />
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}`}>{generatingProgress}</p>
                        <div className={`mt-2 w-full rounded-full h-2 overflow-hidden ${theme === 'dark' ? 'bg-[#1E293B]' : 'bg-gray-200'}`}>
                          <div className="h-full bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] animate-pulse"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* 右侧预览区 */}
          <div className="lg:col-span-3">
            <Card className={`p-4 sm:p-6 h-full ${theme === 'dark' ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'}`}>
              {generatedCode ? (
                <Tabs defaultValue="preview" className="h-full flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <TabsList className={theme === 'dark' ? 'bg-[#0F172A]' : 'bg-gray-100'}>
                      <TabsTrigger value="preview">{t('preview')}</TabsTrigger>
                      <TabsTrigger value="code">{t('code')}</TabsTrigger>
                    </TabsList>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyCode}
                      className={theme === 'dark' ? 'border-[#334155] hover:bg-[#334155]' : 'border-gray-300 hover:bg-gray-100'}
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      {t('copyCode')}
                    </Button>
                  </div>

                  <TabsContent value="preview" className="flex-1 mt-0">
                    <div className={`h-[calc(100vh-250px)] bg-white rounded-lg overflow-hidden border ${theme === 'dark' ? 'border-[#334155]' : 'border-gray-200'}`}>
                      <iframe
                        srcDoc={generatedCode}
                        className="w-full h-full"
                        title="Preview"
                        sandbox="allow-scripts allow-forms allow-modals allow-popups allow-same-origin"
                        style={{ border: 'none' }}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="code" className="flex-1 mt-0">
                    <div className={`h-[calc(100vh-250px)] rounded-lg overflow-auto border p-4 ${theme === 'dark' ? 'bg-[#1E1E1E] border-[#334155]' : 'bg-gray-50 border-gray-200'}`}>
                      <pre className="text-sm">
                        <code className="language-markup">{generatedCode}</code>
                      </pre>
                    </div>
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <img 
                    src="/logo.svg" 
                    alt="CodeSage Logo" 
                    className="w-32 h-32 mb-6 opacity-50"
                  />
                  <h3 className={`text-xl font-semibold mb-2 ${theme === 'dark' ? 'text-[#FFFFFFFF]' : 'text-gray-900'}`}>{t('startCreating')}</h3>
                  <p className={theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}>{t('inputDescription')}</p>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {/* 删除确认对话框 */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className={theme === 'dark' ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'}>
          <AlertDialogHeader>
            <AlertDialogTitle className={theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}>
              {language === 'zh' ? '确认删除' : 'Confirm Delete'}
            </AlertDialogTitle>
            <AlertDialogDescription className={theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}>
              {language === 'zh' 
                ? '确定要删除这条历史记录吗?此操作无法撤销。' 
                : 'Are you sure you want to delete this history record? This action cannot be undone.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className={theme === 'dark' ? 'border-[#334155] hover:bg-[#334155]' : 'border-gray-300 hover:bg-gray-100'}>
              {language === 'zh' ? '取消' : 'Cancel'}
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              {language === 'zh' ? '删除' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}