import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'light' | 'dark';
type Language = 'zh' | 'en';

interface ThemeContextType {
  theme: Theme;
  language: Language;
  toggleTheme: () => void;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const translations = {
  zh: {
    appName: 'CodeSage',
    appDescription: '智能代码生成助手',
    login: '登录开始使用',
    logout: '登出',
    history: '历史记录',
    describeYourApp: '描述你的应用',
    selectModel: '选择AI模型',
    appDescription2: '应用描述',
    placeholder: '例如：创建一个待办事项应用，支持添加、删除和标记完成任务...',
    generateCode: '生成代码',
    generating: '生成中...',
    preview: '预览',
    code: '代码',
    copyCode: '复制代码',
    startCreating: '开始创建你的应用',
    inputDescription: '请输入应用描述，AI将为你生成完整的代码',
    noHistory: '暂无历史记录',
    deleted: '已删除',
    deleteFailed: '删除失败',
    copied: '代码已复制到剪贴板',
    enterDescription: '请输入应用描述',
    generateSuccess: '代码生成成功！',
    generateFailed: '生成失败',
    // Progress messages
    initializing: '正在初始化AI模型...',
    analyzing: '正在分析需求...',
    buildingHTML: '正在构建HTML结构...',
    writingCSS: '正在编写CSS样式...',
    addingJS: '正在添加JavaScript交互...',
    refining: '正在完善细节...',
    completed: '代码生成完成！',
    recommended: '推荐',
    register: '注册账号',
    or: '或',
    profile: '个人资料',
    backToHome: '返回首页',
    accountInfo: '账号信息',
    userId: '用户ID',
    username: '用户名',
    email: '邮箱',
    createdAt: '创建时间',
    preferences: '偏好设置',
    darkMode: '深色模式',
    enabled: '已启用',
    disabled: '已禁用',
    languageSetting: '语言设置',
    chinese: '中文',
    english: 'English',
    security: '安全设置',
    accountStatus: '账号状态',
    active: '活跃',
    emailVerified: '邮箱验证',
    verified: '已验证',
    notVerified: '未验证',
    notifications: '通知设置',
    comingSoon: '即将推出',
    deleteConfirmTitle: '确认删除',
    deleteConfirmDescription: '确定要删除这条历史记录吗？此操作无法撤销。',
    cancel: '取消',
    delete: '删除',
  },
  en: {
    appName: 'CodeSage',
    appDescription: 'Intelligent Code Generation Assistant',
    login: 'Login to Start',
    logout: 'Logout',
    history: 'History',
    describeYourApp: 'Describe Your App',
    selectModel: 'Select AI Model',
    appDescription2: 'App Description',
    placeholder: 'e.g., Create a todo app with add, delete, and mark complete features...',
    generateCode: 'Generate Code',
    generating: 'Generating...',
    preview: 'Preview',
    code: 'Code',
    copyCode: 'Copy Code',
    startCreating: 'Start Creating Your App',
    inputDescription: 'Enter app description, AI will generate complete code for you',
    noHistory: 'No history yet',
    deleted: 'Deleted',
    deleteFailed: 'Delete failed',
    copied: 'Code copied to clipboard',
    enterDescription: 'Please enter app description',
    generateSuccess: 'Code generated successfully!',
    generateFailed: 'Generation failed',
    // Progress messages
    initializing: 'Initializing AI model...',
    analyzing: 'Analyzing requirements...',
    buildingHTML: 'Building HTML structure...',
    writingCSS: 'Writing CSS styles...',
    addingJS: 'Adding JavaScript interactions...',
    refining: 'Refining details...',
    completed: 'Code generation completed!',
    recommended: 'Recommended',
    register: 'Register',
    or: 'or',
    profile: 'Profile',
    backToHome: 'Back to Home',
    accountInfo: 'Account Information',
    userId: 'User ID',
    username: 'Username',
    email: 'Email',
    createdAt: 'Created At',
    preferences: 'Preferences',
    darkMode: 'Dark Mode',
    enabled: 'Enabled',
    disabled: 'Disabled',
    languageSetting: 'Language',
    chinese: '中文',
    english: 'English',
    security: 'Security',
    accountStatus: 'Account Status',
    active: 'Active',
    emailVerified: 'Email Verified',
    verified: 'Verified',
    notVerified: 'Not Verified',
    notifications: 'Notifications',
    comingSoon: 'Coming Soon',
    deleteConfirmTitle: 'Confirm Delete',
    deleteConfirmDescription: 'Are you sure you want to delete this history record? This action cannot be undone.',
    cancel: 'Cancel',
    delete: 'Delete',
  },
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as Theme) || 'dark';
  });

  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved as Language) || 'zh';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'zh' ? 'en' : 'zh');
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations.zh] || key;
  };

  return (
    <ThemeContext.Provider value={{ theme, language, toggleTheme, toggleLanguage, t }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};