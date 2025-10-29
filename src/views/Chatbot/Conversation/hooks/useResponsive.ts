import { useState, useEffect } from 'react';

export const useResponsive = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileDetailView, setIsMobileDetailView] = useState(false);

  useEffect(() => {
    const checkIsMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      
      // Reset mobile detail view khi chuyển sang desktop
      if (!mobile) {
        setIsMobileDetailView(false);
      }
    };

    // Check on mount
    checkIsMobile();

    // Add event listener
    window.addEventListener('resize', checkIsMobile);

    // Cleanup
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  const handleSelectConversation = () => {
    if (isMobile) {
      setIsMobileDetailView(true);
    }
  };

  const handleBackToList = () => {
    setIsMobileDetailView(false);
  };

  return {
    isMobile,
    isMobileDetailView,
    handleSelectConversation,
    handleBackToList,
  };
};