import { useEffect, useRef } from 'react';
import TopBar from '@/components/Layout/TopBar';
import MainContent from '@/components/Layout/MainContent';

export default function Home() {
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
    if (!chatContainerRef.current) {
      console.error('[Coze SDK] Chat container ref is null, cannot initialize SDK');
      return;
    }
    
    console.log('[Coze SDK] Initializing CozeWebSDK on page load');
    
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
  }, []);
  
    return (
       <div className="flex flex-col h-screen text-gray-900 overflow-hidden relative bg-cover bg-center" style={{backgroundImage: "url('https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_16_9&prompt=blue%20gradient%20background%2C%20soft%20blur%2C%20abstract%20waves%2C%20pastel%20colors&sign=b588c0e2724513479add37c1dbc994a0')"}}>
        {/* Background with subtle gradient */}
        <div className="absolute inset-0 liquid-gradient z-0"></div>
        
        {/* Top Navigation Bar */}
        <TopBar />
        
        {/* Main Content Area */}
        <div className="flex flex-1 overflow-hidden relative z-10">
          {/* Main Workspace */}
            <div className="flex flex-1 overflow-hidden">
              {/* Middle Content Area - Now takes full width */}
               <div 
                  className="overflow-y-auto transition-all duration-200 ease-out hide-scrollbar flex-1"
               >
                <MainContent />
              </div>
            </div>
        </div>
        
        {/* Coze Web SDK Container */}
        <div 
          ref={chatContainerRef}
          className="fixed bottom-4 right-4 w-80 h-96 z-50"
        >
          {/* Coze Web SDK will render here */}
        </div>
      </div>
    );
}