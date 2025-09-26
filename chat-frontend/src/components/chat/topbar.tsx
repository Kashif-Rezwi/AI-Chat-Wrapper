'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  MessageSquare,
  Menu,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Plus,
  Sun,
  Moon,
} from 'lucide-react';

interface TopbarProps {
  title?: string;
  onMenuClick?: () => void;
}

export function Topbar({ title = 'New Chat', onMenuClick }: TopbarProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  // Truncate email for display if needed
  const displayEmail = user?.email
    ? user.email.length > 20 
      ? `${user.email.substring(0, 20)}...` 
      : user.email
    : '';
  
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      router.push('/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleNewChat = () => {
    // You can implement new chat creation functionality here
    router.push('/chat');
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">
      {/* Left side - Mobile menu button and brand */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={onMenuClick}
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>
        
        <div className="hidden items-center gap-2 md:flex">
          <MessageSquare className="h-6 w-6 text-primary" />
          <span className="font-semibold">ChatGPT Clone</span>
        </div>
      </div>
      
      {/* Center - Chat title */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <h1 className="text-lg font-medium text-center max-w-[200px] truncate">
          {title}
        </h1>
      </div>
      
      {/* Right side - Actions */}
      <div className="flex items-center gap-2">
        <Button 
          variant="ghost" 
          size="sm" 
          className="hidden md:flex items-center gap-2"
          onClick={handleNewChat}
        >
          <Plus className="h-4 w-4" />
          New Chat
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={handleNewChat}
        >
          <Plus className="h-5 w-5" />
          <span className="sr-only">New Chat</span>
        </Button>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="ml-2 gap-1">
              <User className="h-4 w-4" />
              <span className="hidden md:inline">{displayEmail}</span>
              <ChevronDown className="h-4 w-4 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            {user && (
              <div className="px-2 py-1.5 text-sm text-muted-foreground">
                {user.email}
              </div>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/settings')}>
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Sun className="mr-2 h-4 w-4" />
              <span>Light mode</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Moon className="mr-2 h-4 w-4" />
              <span>Dark mode</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={handleLogout} 
              disabled={isLoggingOut}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
