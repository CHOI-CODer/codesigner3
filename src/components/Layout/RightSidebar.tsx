import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface RightSidebarProps {
  expanded: boolean;
  onToggle: () => void;
  width: string;
}

const RightSidebar = ({ expanded, onToggle, width }: RightSidebarProps) => {
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<MutationObserver | null>(null);
  const scriptRef = useRef<HTMLScriptElement | null>(null);
  
  // Function to click the Coze SDK logo img element
  const clickSDKImage = () => {
    const imgElement = document.querySelector('img[src="https://lf-cdn.coze.cn/obj/unpkg/flow-platform/chat-app-sdk/1.2.0-beta.19/libs/cn/836ebe4738d6a87f1d14.png"]');
    if (imgElement) {
      imgElement.click();
      console.log('[Coze SDK] Successfully clicked Coze SDK logo');
      return true;
    } else {
      console.error('[Coze SDK] Coze SDK logo not found in DOM');
      return false;
    }
  };
  
  // Setup MutationObserver to detect when SDK renders elements
  const setupMutationObserver = () => {
    if (!chatContainerRef.current) {
      console.error('[Coze SDK] Chat container ref is null, cannot setup MutationObserver');
      return;
    }
    
    // Try click immediately in case element is already present
    if (clickSDKImage()) {
      return; // No need for observer if already clicked
    }
    
    // Setup MutationObserver to watch for added nodes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length > 0) {
          console.log('[Coze SDK] New nodes added to DOM, attempting to click SDK logo');
          if (clickSDKImage()) {
            // Stop observing once click is successful
            observer.disconnect();
            observerRef.current = null;
          }
        }
      });
    });
    
    // Start observing the chat container
    observer.observe(chatContainerRef.current, {
      childList: true, // Watch for added/removed nodes
      subtree: true    // Watch all descendants
    });
    
    observerRef.current = observer;
    console.log('[Coze SDK] MutationObserver setup to watch for SDK logo');
    
    // Add fallback timeout to prevent infinite observation
    setTimeout(() => {
      if (observerRef.current) {
        console.warn('[Coze SDK] Fallback timeout reached, disconnecting MutationObserver');
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    }, 10000); // 10 second timeout
  };
  
  // Initialize CozeWebSDK
  const initializeChatSDK = () => {
    if (!window.CozeWebSDK || !chatContainerRef.current) {
      console.error('[Coze SDK] Cannot initialize SDK - window.CozeWebSDK or chatContainerRef is null');
      return;
    }
    
    try {
      console.log('[Coze SDK] Initializing CozeWebSDK');
      
      // Initialize chat client
      new window.CozeWebSDK.WebChatClient({
        config: {
          bot_id: '7536623793855365155',
        },
        componentProps: {
          title: 'Coze',
        },
        auth: {
          type: 'token',
          token: 'pat_TtUncdzMYqcPbGhcxmz7iDetHZ7kj8kbwehHBoROZbCrUlBgfIGKLRN518mCjMVb',
          onRefreshToken: function () {
            console.log('[Coze SDK] Refreshing auth token');
            return 'pat_TtUncdzMYqcPbGhcxmz7iDetHZ7kj8kbwehHBoROZbCrUlBgfIGKLRN518mCjMVb'
          }
        }
      });
      
      console.log('[Coze SDK] CozeWebSDK initialized successfully');
      
      // Setup MutationObserver to detect and click the SDK logo
      setupMutationObserver();
      
    } catch (error) {
      console.error('[Coze SDK] Error initializing CozeWebSDK:', error);
    }
  };
  
  useEffect(() => {
    if (!expanded || !chatContainerRef.current) {
      console.log('[Coze SDK] Right sidebar collapsed, skipping SDK initialization');
      return;
    }
    
    console.log('[Coze SDK] Right sidebar expanded, initializing CozeWebSDK');
    
    // Check if SDK is already loaded
    if (window.CozeWebSDK) {
      console.log('[Coze SDK] CozeWebSDK already loaded, initializing directly');
      initializeChatSDK();
      return;
    }
    
    // Create and load SDK script
    const script = document.createElement('script');
    script.src = "https://lf-cdn.coze.cn/obj/unpkg/flow-platform/chat-app-sdk/1.2.0-beta.19/libs/cn/index.js";
    script.async = true; // Load asynchronously to avoid blocking main thread
    script.defer = true;  // Execute after DOM is fully loaded
    
    // Handle script load success
    script.onload = () => {
      console.log('[Coze SDK] CozeWebSDK script loaded successfully');
      initializeChatSDK();
    };
    
    // Handle script load error
    script.onerror = (error) => {
      console.error('[Coze SDK] Failed to load CozeWebSDK script:', error);
    };
    
    // Add script to document body
    document.body.appendChild(script);
    scriptRef.current = script;
    
    // Cleanup function
    return () => {
      console.log('[Coze SDK] Cleaning up CozeWebSDK resources');
      
      // Disconnect MutationObserver if it exists
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
        console.log('[Coze SDK] MutationObserver disconnected');
      }
      
      // Remove script element if it exists
      if (scriptRef.current && document.body.contains(scriptRef.current)) {
        document.body.removeChild(scriptRef.current);
        scriptRef.current = null;
        console.log('[Coze SDK] SDK script removed from DOM');
      }
    };
  }, [expanded]);
  
  return (
    <div className={cn(
      "glass border-l border-white/20 shadow-lg transition-all duration-300 ease-out rounded-l-2xl",
      expanded ? `w-[${width}]` : "w-0 md:w-0"
    )}>
      <div 
        ref={chatContainerRef}
        className={cn(
          "h-full transition-opacity duration-300",
          expanded ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      >
        {/* Chat SDK 将在这里渲染 */}
      </div>
    </div>
  );
};

export default RightSidebar;