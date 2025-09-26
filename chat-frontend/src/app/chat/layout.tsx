'use client';

import { useState } from 'react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { Topbar } from '@/components/chat/topbar';
import { ChatSidebar } from '@/components/chat/chat-sidebar';
import { useChatNavigation } from '@/hooks/useChatNavigation';
import { cn } from '@/lib/utils';

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Set up keyboard navigation
  useChatNavigation({
    onToggleSidebar: toggleSidebar,
  });
  
  return (
    <AuthGuard>
      <div className="flex h-screen overflow-hidden">
        {/* Desktop Sidebar */}
        <div className={cn(
          'hidden md:flex transition-all duration-300 ease-in-out',
          sidebarOpen ? 'w-80' : 'w-12'
        )}>
          <ChatSidebar />
        </div>

        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        
        {/* Mobile Sidebar */}
        <div 
          className={cn(
            'fixed inset-y-0 left-0 z-50 w-80 transition-transform duration-300 ease-in-out md:hidden',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <ChatSidebar />
        </div>
        
        {/* Main Content Area */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Topbar */}
          <Topbar 
            title="ChatGPT Clone" 
            onMenuClick={toggleSidebar}
          />
          
          {/* Page Content */}
          <main className="flex-1 overflow-hidden">
            {children}
          </main>
        </div>
      </div>
    </AuthGuard>
  );
}
