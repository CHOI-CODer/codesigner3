import { useState } from 'react';

const TopBar = () => {
  // Mock project name state
  const [projectName, setProjectName] = useState('Design Research 2025');
  
  return (
     <header className="glass border-b border-white/20 px-6 py-3 flex items-center justify-between shadow-md backdrop-blur-md z-20 rounded-b-2xl">
      {/* Logo and Project Name */}
      <div className="flex items-center space-x-8">
        <div className="flex items-center">
          <div className="text-[#1E293B] font-bold text-xl mr-2">Co-Designer</div>
          <span className="text-gray-400 text-sm">|</span>
        </div>
        
        <div className="relative">
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="text-sm font-medium bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[#10B981] focus:outline-none transition-colors px-2 py-1"
          />
        </div>
      </div>
      
      {/* Search, Notifications, and User Profile */}
      <div className="flex items-center space-x-6">
        {/* Search */}
        <div className="relative">
          <i className="fa-solid fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
          <input
            type="search"
            placeholder="Search..."
            className="pl-10 pr-4 py-2 rounded-full text-sm bg-white/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]/50 w-48 transition-all duration-300 focus:w-64"
          />
        </div>
        
        {/* Notifications */}
           <button className="relative p-2 rounded-full hover:bg-white/30 transition-all backdrop-blur-sm glass">
          <i className="fa-regular fa-bell text-gray-600"></i>
          <span className="absolute top-1 right-1 w-2 h-2 bg-[#10B981] rounded-full"></span>
        </button>
        
        {/* User Profile */}
        <div className="flex items-center space-x-2">
          <img 
            src="https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=user%20avatar%2C%20professional%20portrait%2C%20simple%20background&sign=81b4ee6ffe464ef5a28138b52dcd22b6" 
            alt="User avatar" 
            className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-md"
          />
          <i className="fa-solid fa-chevron-down text-xs text-gray-500"></i>
        </div>
      </div>
    </header>
  );
}
export default TopBar;