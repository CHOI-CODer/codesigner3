import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

// Mock data for the bubble chart
const bubbleData = [
  { name: '性能', value: 65, sentiment: 0.2, size: 30 },
  { name: '界面', value: 82, sentiment: 0.6, size: 45 },
  { name: '功能', value: 78, sentiment: 0.4, size: 40 },
  { name: '价格', value: 45, sentiment: -0.3, size: 25 },
  { name: '稳定性', value: 52, sentiment: -0.1, size: 28 },
  { name: '易用性', value: 70, sentiment: 0.5, size: 38 },
  { name: '兼容性', value: 40, sentiment: -0.2, size: 22 },
  { name: '更新', value: 58, sentiment: 0.1, size: 32 },
  { name: '支持', value: 62, sentiment: -0.4, size: 34 },
  { name: '设计', value: 88, sentiment: 0.7, size: 50 },
];

// Mock data for the data sources
const dataSources = [
  { name: '用户评论', progress: 85, status: 'completed' },
  { name: '竞品分析', progress: 65, status: 'in-progress' },
  { name: '市场报告', progress: 40, status: 'in-progress' },
];

interface KnowledgeBaseCardProps {
  expanded: boolean;
  onToggle: () => void;
}

// Helper function to get status color
const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'bg-[#10B981]';
    case 'in-progress':
      return 'bg-[#3B82F6]';
    case 'pending':
      return 'bg-[#F59E0B]';
    default:
      return 'bg-gray-300';
  }
};

const KnowledgeBaseCard = ({ expanded, onToggle }: KnowledgeBaseCardProps) => {
  // State for bubble detail modal
  const [showBubbleDetail, setShowBubbleDetail] = useState(false);
  const [selectedKeyword, setSelectedKeyword] = useState('');
  
  // State for uploaded files
  const [uploadedFiles, setUploadedFiles] = useState([
    { name: '用户访谈_8月.csv', type: 'csv', status: 'completed' },
    { name: '产品评论.txt', type: 'txt', status: 'completed' },
    { name: '用户反馈录音.mp3', type: 'mp3', status: 'processing' }
  ]);
  
  // State for upload area
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'dragover' | 'uploading' | 'success'>('idle');
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Handle drag events for upload area
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setUploadStatus('dragover');
  };
  
  const handleDragLeave = () => {
    setUploadStatus('idle');
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setUploadStatus('idle');
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      handleFileUpload(file);
    }
  };
  
  const handleFileUpload = (file: File) => {
    setCurrentFile(file.name);
    setUploadStatus('uploading');
    setUploadProgress(0);
    
    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        const newProgress = prev + Math.random() * 20;
        if (newProgress >= 100) {
          clearInterval(interval);
          setUploadProgress(100);
          
          // Simulate processing after upload
          setTimeout(() => {
            setUploadStatus('success');
            
            // Add to uploaded files list
            setUploadedFiles(prev => [
              { 
                name: file.name, 
                type: file.name.split('.').pop() || 'file', 
                status: file.name.endsWith('.mp3') ? 'processing' : 'completed' 
              },
              ...prev.slice(0, 2) // Keep only last 3 files
            ]);
            
            // Notify assistant about new file
            if (window.parent.postMessage) {
              window.parent.postMessage({
                type: 'FILE_UPLOADED',
                fileName: file.name,
                estimatedTime: file.name.endsWith('.mp3') ? '02:15:30' : '00:02:45'
              }, '*');
            }
            
            // Reset after 2 seconds
            setTimeout(() => {
              setUploadStatus('idle');
              setCurrentFile(null);
              setUploadProgress(0);
            }, 2000);
          }, 1000);
          return 100;
        }
        return newProgress;
      });
    }, 500);
  };
  
  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Space key - play/pause crawling
      if (e.code === 'Space') {
        e.preventDefault();
        console.log('Play/pause crawling');
        // Add logic to toggle crawling status
      }
      
      // R key - refresh data
      if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        console.log('Refresh data');
        // Add logic to refresh data
      }
      
      // F key - focus search
      if (e.code === 'KeyF' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        const searchInput = document.querySelector<HTMLInputElement>('input[placeholder="搜索关键词..."]');
        searchInput?.focus();
      }
      
      // Left/Right arrows - adjust timeline
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        console.log('Adjust timeline');
        // Add logic to adjust timeline
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  // Generate trend data for bubble detail chart
  const generateTrendData = () => {
    const data = [];
    // 固定日期范围：7.15到8.15
    const startDate = new Date('2025-07-15');
    
    for (let i = 0; i < 31; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      data.push({
        date: date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' }),
        count: Math.floor(Math.random() * 51) // Random between 0 and 50
      });
    }
    
    return data;
  };
  
  // Progress Stage Component
  const ProgressStage = ({ 
    title, 
    percentage, 
    status, 
    remaining, 
    eta,
    logs
  }: { 
    title: string; 
    percentage: number; 
    status: 'completed' | 'in-progress' | 'pending'; 
    remaining: number; 
    eta: string;
    logs: Array<{time: string; message: string}>;
  }) => {
    const [showLogs, setShowLogs] = useState(false);
    const [showTooltip, setShowTooltip] = useState(false);
    
    // Determine status color
    const getStatusColor = () => {
      switch (status) {
        case 'completed':
          return 'bg-[#10B981]';
        case 'in-progress':
          return 'bg-[#3B82F6]';
        case 'pending':
          return 'bg-[#9CA3AF]';
        default:
          return 'bg-gray-300';
      }
    };
    
    // Determine status icon
    const getStatusIcon = () => {
      switch (status) {
        case 'completed':
          return 'fa-check-circle';
        case 'in-progress':
          return 'fa-spinner fa-spin';
        case 'pending':
          return 'fa-clock-o';
        default:
          return 'fa-question-circle';
      }
    };
    
    return (
      <div className="relative flex-1">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center">
            <i className={`fa ${getStatusIcon()} mr-2 text-sm ${
              status === 'completed' ? 'text-[#10B981]' : 
              status === 'in-progress' ? 'text-[#3B82F6]' : 'text-[#9CA3AF]'
            }`}></i>
            <span className="text-sm font-medium text-gray-700">{title}</span>
            <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
              {percentage}%
            </span>
          </div>
        </div>
        
        <div 
          className="w-full bg-white/50 rounded-full h-2.5 backdrop-blur-sm cursor-pointer"
          onClick={() => setShowLogs(!showLogs)}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <div 
            className={`h-2.5 rounded-full ${getStatusColor()} transition-all duration-1000 ease-out ${
              status === 'completed' ? 'animate-pulse' : ''
            }`}
            style={{ width: `${percentage}%` }}
          ></div>
          
          {/* Tooltip */}
          {showTooltip && (
            <div className="absolute -top-12 left-0 bg-[#1E293B] text-white text-xs rounded-lg p-2 shadow-lg z-10 w-48">
              <div className="flex justify-between mb-1">
                <span>剩余条数:</span>
                <span className="font-medium">{remaining}</span>
              </div>
              <div className="flex justify-between">
                <span>预计完成时间:</span>
                <span className="font-medium">{eta}</span>
              </div>
            </div>
          )}
        </div>
        
        {/* Logs Modal */}
        {showLogs && (
          <div className="absolute top-full left-0 mt-2 bg-white rounded-lg shadow-xl p-4 w-64 z-20 border border-gray-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-xs font-medium text-gray-700">{title}处理日志</h4>
              <button 
                onClick={() => setShowLogs(false)}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <i className="fa-times text-xs"></i>
              </button>
            </div>
            <div className="space-y-3 max-h-48 overflow-y-auto text-xs hide-scrollbar">
              {logs.map((log, index) => (
                <div key={index} className="flex flex-col">
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-700">{log.time}</span>
                  </div>
                  <p className="text-gray-600">{log.message}</p>
                  {index < logs.length - 1 && <div className="w-full h-px bg-gray-100 my-2"></div>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };
  
  // Filter Tag Component
  const FilterTag = ({ 
    label, 
    active, 
    color = '#1E293B' 
  }: { 
    label: string; 
    active: boolean; 
    color?: string;
  }) => {
    return (
      <button 
        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
          active 
            ? `bg-opacity-10 text-${color === '#1E293B' ? 'gray-800' : color} border border-${color} bg-${color}`
            : 'bg-white/50 text-gray-600 hover:bg-white/80 backdrop-blur-sm'
        }`}
        style={{ 
          backgroundColor: active ? `${color}1A` : undefined,
          borderColor: active ? color : undefined,
          color: active ? color : undefined
        }}
      >
        {label}
      </button>
    );
  };
  
  // Timeline Slider Component
  const TimelineSlider = ({
    min,
    max,
    defaultValue,
    onReset
  }: {
    min: number;
    max: number;
    defaultValue: number[];
    onReset: () => void;
  }) => {
    const [value, setValue] = useState(defaultValue);
    
    // Format date for display
    const formatDate = (timestamp: number) => {
      const date = new Date(timestamp);
      return date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
    };
    
    return (
      <div className="relative">
        {/* Mini Trend Chart */}
      <div className="absolute top-0 left-0 right-0 h-24 mb-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={generateTrendData().slice(-30)} margin={{ top: 2, right: 10, left: 30, bottom: 20 }}>
            {/* 显示坐标轴 */}
            <XAxis hide={false} dataKey="date" tick={{ fontSize: 10 }} axisLine={{ stroke: '#e5e7eb' }} tickLine={{ stroke: '#e5e7eb' }} />
            <YAxis hide={false} domain={[0, 50]} tick={{ fontSize: 10 }} axisLine={{ stroke: '#e5e7eb' }} tickLine={{ stroke: '#e5e7eb' }} />
            <Line 
              type="monotone" 
              dataKey="count" 
              stroke="#3B82F6" 
              strokeWidth={2}
              dot={false}
              activeDot={false}
              animationDuration={1500}
            />
          </LineChart>
        </ResponsiveContainer>
        </div>
        
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-gray-500">{formatDate(value[0])}</span>
          <button 
            onClick={() => {
              setValue([min, max]);
              onReset();
            }}
            className="text-xs text-[#3B82F6] hover:text-[#2563EB]"
          >
            重置
          </button>
          <span className="text-xs text-gray-500">{formatDate(value[1])}</span>
        </div>
      </div>
    );
  };
  
  // Upload Area Component
  const UploadArea = () => {
    // Get icon based on status
    const getIcon = () => {
      switch (uploadStatus) {
        case 'idle':
          return <i className="fa-cloud-upload text-gray-500"></i>;
        case 'dragover':
          return <i className="fa-arrow-circle-down text-[#3B82F6]"></i>;
        case 'uploading':
          return <i className="fa-spinner fa-spin text-[#3B82F6]"></i>;
        case 'success':
          return <i className="fa-check-circle text-[#10B981]"></i>;
        default:
          return <i className="fa-cloud-upload text-gray-500"></i>;
      }
    };
    
    // Get text based on status
    const getText = () => {
      switch (uploadStatus) {
        case 'idle':
          return '拖拽或点击上传';
        case 'dragover':
          return '释放文件';
        case 'uploading':
          return '上传中...';
        case 'success':
          return '已添加';
        default:
          return '拖拽或点击上传';
      }
    };
    
    return (
      <div 
        className={`w-30 h-10 flex flex-col items-center justify-center rounded-lg transition-all duration-300 ${
          uploadStatus === 'idle' ? 'border-2 border-dashed border-gray-300 bg-white/30' :
          uploadStatus === 'dragover' ? 'border-2 border-solid border-[#3B82F6] bg-[#3B82F6]/10' :
          uploadStatus === 'uploading' ? 'border-2 border-solid border-[#3B82F6] bg-[#3B82F6]/10' :
          'border-2 border-solid border-[#10B981] bg-[#10B981]/10'
        }`}
        onDragOver={(e) => handleDragOver(e)}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDrop(e)}
        onClick={() => uploadStatus === 'idle' && document.getElementById('file-upload')?.click()}
      >
        <input 
          id="file-upload" 
          type="file" 
          className="hidden" 
          multiple 
          accept=".csv,.txt,.mp3"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileUpload(e.target.files[0]);
            }
          }}
        />
        
        <div className="flex flex-col items-center justify-center">
          {getIcon()}
          <span className="text-xs mt-1">{getText()}</span>
          
          {/* Upload progress */}
          {uploadStatus === 'uploading' && currentFile && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/50">
              <div 
                className="h-full bg-[#3B82F6] transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          )}
          
          {/* File name for uploading status */}
          {uploadStatus === 'uploading' && currentFile && (
            <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 bg-[#1E293B] text-white text-xs px-2 py-1 rounded whitespace-nowrap">
              {currentFile}
            </div>
          )}
        </div>
      </div>
    );
  };
  
  // File Item Component
  const FileItem = ({ 
    name, 
    type, 
    status,
    onDelete,
    onRetry
  }: { 
    name: string; 
    type: string; 
    status: 'completed' | 'processing' | 'failed';
    onDelete: () => void;
    onRetry: () => void;
  }) => {
    // Get icon based on file type
    const getFileIcon = () => {
      switch (type.toLowerCase()) {
        case 'csv':
          return 'fa-file-csv text-green-600';
        case 'txt':
          return 'fa-file-alt text-gray-600';
        case 'mp3':
          return 'fa-file-audio text-purple-600';
        default:
          return 'fa-file text-gray-500';
      }
    };
    
    // Get status text and color
    const getStatusInfo = () => {
      switch (status) {
        case 'completed':
          return { text: '处理完成', color: 'text-[#10B981]' };
        case 'processing':
          return { text: '处理中', color: 'text-[#3B82F6]' };
        case 'failed':
          return { text: '处理失败', color: 'text-[#EF4444]' };
        default:
          return { text: '未知状态', color: 'text-gray-500' };
      }
    };
    
    const statusInfo = getStatusInfo();
    
    return (
      <div className="flex items-center justify-between p-2 bg-white/50 rounded-lg border border-white/50">
        <div className="flex items-center">
          <i className={`fa ${getFileIcon()} mr-2`}></i>
          <div>
            <div className="flex items-center">
              <span className="text-xs font-medium text-gray-700 truncate max-w-[140px]">{name}</span>
              {status === 'processing' && (
                <span className="ml-2 text-xs h-1.5 w-1.5 rounded-full bg-[#3B82F6] animate-pulse"></span>
              )}
            </div>
            <span className={`text-xs ${statusInfo.color}`}>{statusInfo.text}</span>
          </div>
        </div>
        
        <div className="flex space-x-1">
          {status === 'failed' && (
            <button 
              onClick={onRetry}
              className="text-gray-400 hover:text-[#3B82F6] p-1"
              title="重新处理"
            >
              <i className="fa-redo text-xs"></i>
            </button>
          )}
          
          <button 
            onClick={onDelete}
            className="text-gray-400 hover:text-[#EF4444] p-1"
            title="删除"
          >
            <i className="fa-trash text-xs"></i>
          </button>
        </div>
      </div>
    );
  };
  const [activeTimeRange, setActiveTimeRange] = useState('week');
  
  return (
     <div id="knowledge-base-card" className="glass rounded-2xl shadow-lg border border-white/30 overflow-hidden transition-all duration-300 ease-out hover:shadow-xl hover:scale-[1.01]">
      {/* Card Header */}
      <div className="p-6 border-b border-white/20 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#1E293B]">知识库</h2>
          <p className="text-sm text-gray-500 mt-1">产品相关数据与分析</p>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Upload Button */}
          <label className="inline-flex items-center px-4 py-2 bg-[#10B981] text-white rounded-lg text-sm font-medium hover:bg-[#059669] transition-all duration-300 cursor-pointer shadow-md hover:shadow-lg">
            <i className="fa-upload mr-2"></i>
            上传数据
            <input type="file" className="hidden" multiple accept=".csv,.txt,.mp3" />
          </label>
          
          {/* Collapse Button */}
          <button 
            onClick={onToggle}
            className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-white/50 transition-all backdrop-blur-sm glass"
          >
            <i className={`fa-chevron-${expanded ? 'up' : 'down'}`}></i>
          </button>
        </div>
      </div>
      
      {/* Card Content */}
         <div 
        className={cn(
          "p-6 transition-all duration-300 ease-out overflow-hidden relative flex flex-col gap-6",
          expanded ? "max-h-[1200px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
        {/* Upload Area - Top Right */}
        <div className="absolute top-6 right-6 w-30 h-10 flex flex-col items-center">
          <UploadArea />
        </div>
        
        {/* Progress Stages */}
        <div className="mb-8 relative">
          <h3 className="text-sm font-medium text-gray-700 mb-4">数据处理进度</h3>
          <div className="flex items-center justify-between">
            <ProgressStage 
              title="实时爬取" 
              percentage={78} 
              status="in-progress" 
              remaining={245} 
              eta="00:45:22"
              logs={[
                { time: "16:32:45", message: "成功爬取知乎评论 200 条" },
                { time: "16:28:17", message: "成功爬取微博评论 350 条" },
                { time: "16:25:03", message: "成功爬取小红书评论 180 条" },
                { time: "16:20:15", message: "爬取豆瓣评论失败，重试中" },
                { time: "16:15:32", message: "开始爬取公开评论数据" }
              ]}
            />
            <span className="mx-2 text-gray-400">|</span>
            <ProgressStage 
              title="清洗" 
              percentage={40} 
              status="in-progress" 
              remaining={520} 
              eta="01:20:15"
              logs={[
                { time: "16:10:22", message: "过滤重复数据 120 条" },
                { time: "16:05:47", message: "移除无意义评论 85 条" },
                { time: "16:00:12", message: "标准化文本格式 320 条" },
                { time: "15:55:33", message: "检测并修复乱码 45 条" },
                { time: "15:50:18", message: "开始数据清洗流程" }
              ]}
            />
            <span className="mx-2 text-gray-400">|</span>
            <ProgressStage 
              title="结构化" 
              percentage={20} 
              status="pending" 
              remaining={870} 
              eta="03:15:40"
              logs={[
                { time: "15:45:02", message: "实体识别完成 150 条" },
                { time: "15:40:36", message: "情感分析完成 120 条" },
                { time: "15:35:19", message: "关键词提取完成 180 条" },
                { time: "15:30:44", message: "分类标签完成 100 条" },
                { time: "15:25:11", message: "开始数据结构化处理" }
              ]}
            />
          </div>
        </div>
        

        
        {/* Sentiment Filter */}
        <div className="mb-6 flex space-x-2">
          <FilterTag label="全部" active={true} />
          <FilterTag label="正面" active={false} color="#10B981" />
          <FilterTag label="负面" active={false} color="#EF4444" />
          <FilterTag label="中性" active={false} color="#9CA3AF" />
        </div>
        
        {/* Bubble Chart */}
        <div className="h-80 w-full bg-white/30 rounded-xl p-4 backdrop-blur-sm mb-6">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart
              data={bubbleData}
              margin={{ top: 20, right: 20, left: 0, bottom: 40 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis 
                dataKey="name" 
                name="关键词"
                tick={{ fontSize: 12 }}
                axisLine={{ stroke: '#e5e7eb' }}
                tickLine={false}
              />
              <YAxis 
                domain={[-1, 1]} 
                name="情感值"
                tick={{ fontSize: 12 }}
                axisLine={{ stroke: '#e5e7eb' }}
                tickLine={false}
                tickFormatter={(value) => {
                  if (value === -1) return '负面';
                  if (value === 0) return '中性';
                  if (value === 1) return '正面';
                  return '';
                }}
              />
              <Tooltip 
                formatter={(value, name) => {
                  if (name === 'size') return [`提及量: ${value}`, '提及量'];
                  if (name === 'sentiment') return [`情感值: ${value.toFixed(1)}`, '情感值'];
                  if (name === 'example') return [`示例: ${value}`, '示例评论'];
                  return [value, name];
                }}
                contentStyle={{ 
                  borderRadius: '12px', 
                  border: 'none', 
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
                  backgroundColor: 'rgba(255, 255, 255, 0.9)',
                  backdropFilter: 'blur(8px)'
                }}
              />
              <Scatter
                name="提及量"
                dataKey="size"
                fill={(data: any) => {
                  if (data.sentiment > 0.3) return '#10B981';
                  if (data.sentiment < -0.3) return '#EF4444';
                  return '#9CA3AF';
                }}
                stroke="#fff"
                strokeWidth={1.5}
                opacity={0.7}
                animationDuration={1500}
                cursor="pointer"
                onClick={(e: any) => {
                  // 锁定关键词，通知右侧助手
                  const keyword = e.activeLabel;
                  if (window.parent.postMessage) {
                    window.parent.postMessage({
                      type: 'KEYWORD_LOCKED',
                      keyword: keyword,
                      negativeCount: Math.floor(Math.random() * 500) + 100
                    }, '*');
                  }
                }}
                onDoubleClick={(e: any) => {
                  // 双击显示30天情感折线图
                  const keyword = e.activeLabel;
                  setShowBubbleDetail(true);
                  setSelectedKeyword(keyword);
                }}
                className="transition-transform hover:scale-105"
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
        
        {/* Timeline Slider */}
        <div className="h-40 mb-8 bg-white/30 rounded-xl p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-medium text-gray-700">时间范围</h4>
            <span className="text-xs text-gray-500">最近 30 天</span>
          </div>
          <TimelineSlider 
            min={new Date('2025-07-15').getTime()}
            max={new Date('2025-08-15').getTime()}
            defaultValue={[new Date('2025-07-15').getTime(), new Date('2025-08-15').getTime()]}
            onReset={() => console.log('重置时间范围')}
          />
        </div>
        
        {/* Uploaded Files List */}
        {uploadedFiles.length > 0 && (
          <div className="mt-6 bg-white/30 rounded-xl p-4 backdrop-blur-sm">
            <h4 className="text-xs font-medium text-gray-700 mb-3">最近上传</h4>
            <div className="space-y-2 max-h-36 overflow-y-auto hide-scrollbar">
              {uploadedFiles.map((file, index) => (
                <FileItem 
                  key={index} 
                  name={file.name} 
                  type={file.type} 
                  status={file.status}
                  onDelete={() => setUploadedFiles(prev => prev.filter((_, i) => i !== index))}
                  onRetry={() => {
                    const newFiles = [...uploadedFiles];
                    newFiles[index].status = 'processing';
                    setUploadedFiles(newFiles);
                    // 模拟重新处理
                    setTimeout(() => {
                      const updatedFiles = [...newFiles];
                      updatedFiles[index].status = 'completed';
                      setUploadedFiles(updatedFiles);
                    }, 3000);
                  }}
                />
              ))}
            </div>
          </div>
        )}
        
        {/* Empty State */}
        {bubbleData.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <img 
              src="https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=data%20empty%20state%2C%20illustration%2C%20simple%20style&sign=cc6e51c8461f516ff837c7cbe75da6b3" 
              alt="No data" 
              className="w-32 h-32 mb-4 object-contain"
            />
            <h3 className="text-sm font-medium text-gray-700 mb-2">暂无分析数据</h3>
            <p className="text-xs text-gray-500 mb-6 max-w-xs">开始爬取公开数据或上传本地文件，获取深度分析结果</p>
            <button className="px-4 py-2 bg-[#10B981] text-white text-sm font-medium rounded-lg hover:bg-[#059669] transition-colors shadow-md">
              <i className="fa-search mr-1"></i> 立即爬取数据
            </button>
          </div>
        )}
        
        {/* Bubble Detail Modal */}
        {showBubbleDetail && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[80vh] overflow-hidden animate-in fade-in zoom-in-95 duration-300">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-sm font-medium text-gray-800">{selectedKeyword} - 30天情感趋势</h3>
                <button 
                  onClick={() => setShowBubbleDetail(false)}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <i className="fa-times"></i>
                </button>
              </div>
              <div className="p-4 h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={generateTrendData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis domain={[-1, 1]} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="sentiment" 
                      stroke="#10B981" 
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KnowledgeBaseCard;