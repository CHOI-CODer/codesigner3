/// <reference types="vite/client" />

// Coze Web SDK TypeScript declarations
declare interface Window {
  CozeWebSDK?: any;
}

declare namespace CozeWebSDK {
  class WebChatClient {
    constructor(config: any);
  }
}
