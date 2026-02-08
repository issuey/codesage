import { useState, useEffect } from 'react';
import { createClient } from '@metagptx/web-sdk';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useTheme } from '@/contexts/ThemeContext';
import { ArrowLeft, User, Mail, Calendar, Shield, Bell, Palette } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const client = createClient();

export default function Profile() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { theme, language, toggleTheme, t } = useTheme();
  const navigate = useNavigate();

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const response = await client.auth.me();
      setUser(response.data);
    } catch (error) {
      console.error('Failed to load user profile:', error);
      toast({ 
        title: language === 'zh' ? '加载失败' : 'Load Failed', 
        variant: 'destructive' 
      });
    } finally {
      setLoading(false);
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

  const formatDate = (dateString: string) => {
    if (!dateString) return language === 'zh' ? '未知' : 'Unknown';
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'zh' ? 'zh-CN' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-[#0F172A]' : 'bg-gray-50'}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B82F6] mx-auto mb-4"></div>
          <p className={theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}>
            {language === 'zh' ? '加载中...' : 'Loading...'}
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-[#0F172A]' : 'bg-gray-50'}`}>
        <Card className={`max-w-md w-full p-8 text-center ${theme === 'dark' ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'}`}>
          <p className={`mb-4 ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}`}>
            {language === 'zh' ? '未登录' : 'Not logged in'}
          </p>
          <Button onClick={() => navigate('/')} className="bg-[#3B82F6] hover:bg-[#2563EB]">
            {language === 'zh' ? '返回首页' : 'Back to Home'}
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-[#0F172A]' : 'bg-gray-50'}`}>
      {/* Header */}
      <header className={`border-b ${theme === 'dark' ? 'border-[#334155] bg-[#1E293B]' : 'border-gray-200 bg-white'}`}>
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/')}
              className={theme === 'dark' ? 'hover:bg-[#334155]' : 'hover:bg-gray-100'}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {language === 'zh' ? '返回' : 'Back'}
            </Button>
            <h1 className={`text-xl sm:text-2xl font-bold ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}`}>
              {language === 'zh' ? '个人资料' : 'Profile'}
            </h1>
          </div>
        </div>
      </header>

      <div className="max-w-[1200px] mx-auto p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：用户信息卡片 */}
          <div className="lg:col-span-1">
            <Card className={`p-6 ${theme === 'dark' ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'}`}>
              <div className="flex flex-col items-center text-center">
                <Avatar className="w-24 h-24 mb-4">
                  <AvatarImage src={user.avatar_url || ''} alt={user.name || user.email} />
                  <AvatarFallback className="bg-[#3B82F6] text-white text-2xl">
                    {getInitials(user.name || user.email)}
                  </AvatarFallback>
                </Avatar>
                
                <h2 className={`text-xl font-bold mb-1 ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}`}>
                  {user.name || (language === 'zh' ? '未设置用户名' : 'No Username')}
                </h2>
                
                <p className={`text-sm mb-4 ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}`}>
                  {user.email}
                </p>

                <div className={`w-full p-3 rounded-lg ${theme === 'dark' ? 'bg-[#0F172A]' : 'bg-gray-50'}`}>
                  <div className="flex items-center justify-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-[#3B82F6]" />
                    <span className={theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}>
                      {language === 'zh' ? '加入时间：' : 'Joined: '}
                      {formatDate(user.created_at)}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* 右侧：详细信息和设置 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 账号信息 */}
            <Card className={`p-6 ${theme === 'dark' ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-2 mb-4">
                <User className="w-5 h-5 text-[#3B82F6]" />
                <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}`}>
                  {language === 'zh' ? '账号信息' : 'Account Information'}
                </h3>
              </div>
              
              <div className="space-y-4">
                <div>
                  <Label className={`text-sm ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}`}>
                    {language === 'zh' ? '用户ID' : 'User ID'}
                  </Label>
                  <Input
                    value={user.id || ''}
                    readOnly
                    className={`mt-1 ${theme === 'dark' ? 'bg-[#0F172A] border-[#334155] text-[#F8FAFC]' : 'bg-gray-50 border-gray-300 text-gray-900'}`}
                  />
                </div>

                <div>
                  <Label className={`text-sm ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}`}>
                    {language === 'zh' ? '用户名' : 'Username'}
                  </Label>
                  <Input
                    value={user.name || ''}
                    readOnly
                    className={`mt-1 ${theme === 'dark' ? 'bg-[#0F172A] border-[#334155] text-[#F8FAFC]' : 'bg-gray-50 border-gray-300 text-gray-900'}`}
                  />
                </div>

                <div>
                  <Label className={`text-sm ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}`}>
                    {language === 'zh' ? '邮箱地址' : 'Email Address'}
                  </Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      value={user.email || ''}
                      readOnly
                      className={`flex-1 ${theme === 'dark' ? 'bg-[#0F172A] border-[#334155] text-[#F8FAFC]' : 'bg-gray-50 border-gray-300 text-gray-900'}`}
                    />
                    <Mail className={`w-10 h-10 p-2 rounded ${theme === 'dark' ? 'bg-[#0F172A] text-[#94A3B8]' : 'bg-gray-50 text-gray-600'}`} />
                  </div>
                </div>
              </div>
            </Card>

            {/* 偏好设置 */}
            <Card className={`p-6 ${theme === 'dark' ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-2 mb-4">
                <Palette className="w-5 h-5 text-[#3B82F6]" />
                <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}`}>
                  {language === 'zh' ? '偏好设置' : 'Preferences'}
                </h3>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`font-medium ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}`}>
                      {language === 'zh' ? '深色模式' : 'Dark Mode'}
                    </p>
                    <p className={`text-sm ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}`}>
                      {language === 'zh' ? '切换应用主题颜色' : 'Toggle app theme color'}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={toggleTheme}
                    className={theme === 'dark' ? 'border-[#334155] hover:bg-[#334155]' : 'border-gray-300 hover:bg-gray-100'}
                  >
                    {theme === 'dark' ? (language === 'zh' ? '已启用' : 'Enabled') : (language === 'zh' ? '已禁用' : 'Disabled')}
                  </Button>
                </div>

                <Separator className={theme === 'dark' ? 'bg-[#334155]' : 'bg-gray-200'} />

                <div className="flex items-center justify-between">
                  <div>
                    <p className={`font-medium ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}`}>
                      {language === 'zh' ? '语言' : 'Language'}
                    </p>
                    <p className={`text-sm ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}`}>
                      {language === 'zh' ? '当前语言：中文' : 'Current: English'}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    disabled
                    className={theme === 'dark' ? 'border-[#334155]' : 'border-gray-300'}
                  >
                    {language === 'zh' ? '中文' : 'English'}
                  </Button>
                </div>
              </div>
            </Card>

            {/* 安全设置 */}
            <Card className={`p-6 ${theme === 'dark' ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-5 h-5 text-[#3B82F6]" />
                <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}`}>
                  {language === 'zh' ? '安全设置' : 'Security Settings'}
                </h3>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`font-medium ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}`}>
                      {language === 'zh' ? '账号状态' : 'Account Status'}
                    </p>
                    <p className={`text-sm ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}`}>
                      {language === 'zh' ? '您的账号当前处于活跃状态' : 'Your account is currently active'}
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    {language === 'zh' ? '活跃' : 'Active'}
                  </span>
                </div>

                <Separator className={theme === 'dark' ? 'bg-[#334155]' : 'bg-gray-200'} />

                <div className="flex items-center justify-between">
                  <div>
                    <p className={`font-medium ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}`}>
                      {language === 'zh' ? '邮箱验证' : 'Email Verification'}
                    </p>
                    <p className={`text-sm ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}`}>
                      {user.email_verified ? 
                        (language === 'zh' ? '邮箱已验证' : 'Email verified') : 
                        (language === 'zh' ? '邮箱未验证' : 'Email not verified')}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    user.email_verified 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                  }`}>
                    {user.email_verified ? 
                      (language === 'zh' ? '已验证' : 'Verified') : 
                      (language === 'zh' ? '未验证' : 'Unverified')}
                  </span>
                </div>
              </div>
            </Card>

            {/* 通知设置 */}
            <Card className={`p-6 ${theme === 'dark' ? 'bg-[#1E293B] border-[#334155]' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-2 mb-4">
                <Bell className="w-5 h-5 text-[#3B82F6]" />
                <h3 className={`text-lg font-semibold ${theme === 'dark' ? 'text-[#F8FAFC]' : 'text-gray-900'}`}>
                  {language === 'zh' ? '通知设置' : 'Notification Settings'}
                </h3>
              </div>

              <p className={`text-sm ${theme === 'dark' ? 'text-[#94A3B8]' : 'text-gray-600'}`}>
                {language === 'zh' 
                  ? '通知功能即将推出，敬请期待。' 
                  : 'Notification features coming soon.'}
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}