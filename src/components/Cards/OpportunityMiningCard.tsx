import { useState } from 'react';
import { cn } from '@/lib/utils';

// Mock data for the Discover phase
const negativeKeywords = [
  { term: '启动慢', count: 128, sentiment: -0.7 },
  { term: '界面复杂', count: 95, sentiment: -0.6 },
  { term: '功能缺失', count: 82, sentiment: -0.5 },
  { term: '崩溃', count: 76, sentiment: -0.8 },
  { term: '耗电', count: 64, sentiment: -0.4 },
  { term: '卡顿', count: 58, sentiment: -0.6 },
  { term: '广告多', count: 52, sentiment: -0.7 },
  { term: '不兼容', count: 48, sentiment: -0.5 },
];

// Mock data for the Define phase (pain points)
const painPoints = [
  {
    id: 1,
    title: '应用启动速度慢',
    description: '用户反馈应用冷启动需要3-5秒，远高于行业平均水平1-2秒。',
    quote: '每次打开应用都要等很久，尤其是着急使用的时候，体验非常差。',
    isStarred: true
  },
  {
    id: 2,
    title: '界面层级复杂',
    description: '新用户需要多次点击才能找到核心功能，导航结构不直观。',
    quote: '找个功能要翻好几层菜单，太复杂了，希望能简化一下。',
    isStarred: false
  }
];

// Mock data for the Develop phase (idea matrix)
const ideaMatrix = [
  { id: 1, name: '启动优化', feasibility: 85, value: 90, quadrant: 'high-high' },
  { id: 2, name: '导航重构', feasibility: 65, value: 85, quadrant: 'high-high' },
  { id: 3, name: '功能模块化', feasibility: 70, value: 75, quadrant: 'high-high' },
  { id: 4, name: '性能监控', feasibility: 80, value: 60, quadrant: 'high-low' },
  { id: 5, name: '夜间模式', feasibility: 75, value: 55, quadrant: 'high-low' },
  { id: 6, name: '个性化推荐', feasibility: 45, value: 85, quadrant: 'low-high' },
  { id: 7, name: '社交分享', feasibility: 60, value: 50, quadrant: 'low-low' },
  { id: 8, name: '主题切换', feasibility: 55, value: 45, quadrant: 'low-low' },
  { id: 9, name: '语音控制', feasibility: 30, value: 65, quadrant: 'low-high' },
];

// Mock data for the Deliver phase (strategy)
const finalStrategy = {
  title: '应用性能与体验优化方案',
  objective: '通过优化启动速度和简化导航结构，提升应用核心体验指标',
  keyPoints: [
    '实施启动优化方案，将冷启动时间减少至2秒以内',
    '重构导航系统，采用底部标签栏+快捷入口模式',
    '建立性能监控体系，实时跟踪关键指标',
    '分阶段发布，A/B测试验证效果'
  ],
  metrics: [
    { name: '启动时间', target: '≤2秒', current: '3.8秒' },
    { name: '功能发现率', target: '≥80%', current: '45%' },
    { name: '用户留存率', target: '提升15%', current: '基准线' },
    { name: '应用商店评分', target: '≥4.5', current: '3.8' },
  ]
};

interface OpportunityMiningCardProps {
  expanded: boolean;
  onToggle: () => void;
}

const OpportunityMiningCard = ({ expanded, onToggle }: OpportunityMiningCardProps) => {
  const [activePhase, setActivePhase] = useState<'Discover' | 'Define' | 'Develop' | 'Deliver'>('Discover');
  const [selectedKeyword, setSelectedKeyword] = useState<number | null>(null);
  const [expandedLanes, setExpandedLanes] = useState({ define: false });
  
  // 复制阶段信息到剪贴板
  const copyPhaseInfo = (phase: string) => {
    let phaseInfo = '';
    
    switch(phase) {
      case 'Discover':
        phaseInfo = "发现阶段信息:\n\n负面高频关键词:\n" + 
                    negativeKeywords.map(k => `- ${k.term}: ${k.count}次提及 (情感值: ${k.sentiment})`).join('\n') +
                    "\n\n探索性问题:\n- 为什么用户对启动速度有如此强烈的负面反馈？\n- 界面复杂度具体体现在哪些方面？\n- 哪些功能被用户认为是'缺失'的？";
        break;
      case 'Define':
        phaseInfo = "定义阶段信息:\n\n核心痛点:\n" +
                    painPoints.map(p => `- ${p.title}:\n  ${p.description}\n  用户反馈: "${p.quote}"\n  ${p.isStarred ? '★ 核心痛点' : ''}`).join('\n\n') +
                    `\n\n已定义 ${painPoints.length} 个痛点，其中 ${painPoints.filter(p => p.isStarred).length} 个核心痛点`;
        break;
      case 'Develop':
        phaseInfo = "开发阶段信息:\n\n创意解决方案矩阵:\n" +
                    ideaMatrix.map(i => `- ${i.name}: 技术可行性 ${i.feasibility}%, 用户价值 ${i.value}%`).join('\n') +
                    "\n\n推荐优先方案: 应用启动速度优化和导航结构简化";
        break;
      case 'Deliver':
        phaseInfo = `交付阶段信息:\n\n策略方案: ${finalStrategy.title}\n目标: ${finalStrategy.objective}\n\n关键举措:\n` +
                    finalStrategy.keyPoints.map((p, i) => `${i+1}. ${p}`).join('\n') +
                    "\n\n成功指标:\n" +
                    finalStrategy.metrics.map(m => `- ${m.name}: 当前${m.current}, 目标${m.target}`).join('\n');
        break;
    }
    
    navigator.clipboard.writeText(phaseInfo).then(() => {
      alert(`${phase}阶段信息已复制到剪贴板!`);
    }).catch(err => {
      console.error('复制失败:', err);
      alert('复制失败，请手动复制。');
    });
  };
  
  const toggleLane = (lane: string) => {
    setExpandedLanes(prev => ({ ...prev, [lane]: !prev[lane] }));
  };
  
  return (
     <div id="opportunity-mining-card" className="glass rounded-2xl shadow-lg border border-white/30 overflow-hidden transition-all duration-300 ease-out hover:shadow-xl hover:scale-[1.01]">
      {/* Card Header */}
      <div className="p-6 border-b border-white/20 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#1E293B]">机会挖掘</h2>
          <p className="text-sm text-gray-500 mt-1">双钻流程分析与解决方案</p>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Workflow Dropdown */}
          <div className="relative">
            <button className="flex items-center px-3 py-2 text-sm border border-white/30 rounded-lg text-gray-700 hover:bg-white/30 transition-all backdrop-blur-sm">
              <i className="fa-sitemap mr-2"></i>
              工作流
              <i className="fa-chevron-down ml-2 text-xs"></i>
            </button>
          </div>
          
          {/* Collapse Button */}
          <button 
            onClick={onToggle}
            className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-white/30 transition-all backdrop-blur-sm"
          >
            <i className={`fa-chevron-${expanded ? 'up' : 'down'}`}></i>
          </button>
        </div>
      </div>
      
      {/* Phase Navigation */}
      <div className="bg-white/30 border-b border-white/20 backdrop-blur-sm">
        <div className="flex">
          {['Discover', 'Define', 'Develop', 'Deliver'].map((phase) => (
            <button
              key={phase}
              onClick={() => setActivePhase(phase as 'Discover' | 'Define' | 'Develop' | 'Deliver')}
              className={cn(
                "flex-1 py-3 px-4 text-sm font-medium transition-colors relative glass",
                activePhase === phase 
                  ? "text-[#1E293B] border-b-2 border-[#10B981]" 
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              {phase}
            </button>
          ))}
        </div>
      </div>
      
      {/* Card Content */}
      <div 
        className={cn(
          "p-6 transition-all duration-300 ease-out overflow-hidden",
          expanded ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
        )}
      >
         {/* Discover Phase */}
        {activePhase === 'Discover' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-4">负面高频关键词</h3>
               <div className="space-y-2 max-h-80 overflow-y-auto pr-2 hide-scrollbar">
                {negativeKeywords.map((keyword, index) => (
                  <div 
                    key={index}
                    onClick={() => setSelectedKeyword(index)}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all",
                      selectedKeyword === index ? "bg-[#1E293B]/10 border border-[#1E293B]/20" : "hover:bg-white/50 backdrop-blur-sm"
                    )}
                  >
                    <div className="flex items-center">
                      <span className="text-sm font-medium text-gray-800">{keyword.term}</span>
                      <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                        {keyword.sentiment.toFixed(1)}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">{keyword.count} 次提及</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-4">探索性问题</h3>
              <div className="space-y-4">
                <div className="p-4 bg-white/50 rounded-xl border border-white/30 backdrop-blur-sm">
                  <p className="text-sm text-gray-700 italic mb-2">
                    "为什么用户对启动速度有如此强烈的负面反馈？"
                  </p>
                  <div className="flex justify-end">
                    <button className="text-xs text-[#10B981] font-medium">生成分析</button>
                  </div>
                </div>
                
                <div className="p-4 bg-white/50 rounded-xl border border-white/30 backdrop-blur-sm">
                  <p className="text-sm text-gray-700 italic mb-2">
                    "界面复杂度具体体现在哪些方面？主要用户群体是否有差异？"
                  </p>
                  <div className="flex justify-end">
                    <button className="text-xs text-[#10B981] font-medium">生成分析</button>
                  </div>
                </div>
                
                <div className="p-4 bg-white/50 rounded-xl border border-white/30 backdrop-blur-sm">
                  <p className="text-sm text-gray-700 italic mb-2">
                    "哪些功能被用户认为是'缺失'的？这些功能对核心体验有多重要？"
                  </p>
                  <div className="flex justify-end">
                    <button className="text-xs text-[#10B981] font-medium">生成分析</button>
                  </div>
                </div>
                
                <button className="w-full py-2 border border-dashed border-white/30 rounded-xl text-sm text-gray-500 hover:text-[#1E293B] hover:border-[#1E293B]/30 transition-colors">
                  <i className="fa-plus mr-1"></i> 生成更多问题
                </button>
              </div>
             </div>
            
            {/* Copy Button */}
            <button 
              onClick={() => copyPhaseInfo('Discover')}
              className="absolute bottom-4 right-4 px-3 py-1.5 bg-[#1E293B] text-white text-sm rounded-lg hover:bg-opacity-90 transition-colors shadow-md"
            >
              <i className="fa-copy mr-1"></i> 复制信息
            </button>
          </div>
        )}
        
         {/* Define Phase */}
        {activePhase === 'Define' && (
          <div className="relative">
            {/* Define Swimlane - Collapsed by Default */}
            <div className="border border-white/20 rounded-xl overflow-hidden shadow-md transition-all duration-300 ease-out">
              <div className="p-4 bg-white/30 border-b border-white/20 flex items-center justify-between cursor-pointer" onClick={() => toggleLane('define')}>
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 mr-3">
                    <i className="fa-list-alt"></i>
                  </div>
                  <h4 className="text-sm font-medium text-gray-800">② Define</h4>
                </div>
                <div className="flex items-center">
                  <div className="text-xs text-gray-500 mr-3">已定义 5 个核心痛点 ★2</div>
                  <div className="w-5 h-5 rounded-full border border-gray-300 flex items-center justify-center mr-3">
                    <div className="w-3 h-3 rounded-full bg-purple-500" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 40%, 0 100%)' }}></div>
                  </div>
                  <i className={`fa-chevron-${expandedLanes.define ? 'down' : 'right'} text-gray-400`}></i>
                </div>
              </div>
              
              <div className={`p-4 transition-all duration-300 ease-out overflow-hidden ${expandedLanes.define ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="flex justify-between items-center mb-4">
                  <h5 className="text-sm font-medium text-gray-700">痛点卡片矩阵</h5>
                  <button className="text-xs px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg border border-purple-200 hover:bg-purple-100 transition-colors">
                    <i className="fa-object-group mr-1"></i> 合并痛点
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {/* Pain Point Card 1 - Starred */}
                  <div className="border border-purple-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all bg-white">
                    <div className="flex items-center justify-between p-3 bg-purple-50 border-b border-purple-100">
                      <h5 className="text-sm font-medium text-purple-800">应用启动速度慢</h5>
                      <button className="text-yellow-400 hover:text-yellow-500 transition-colors">
                        <i className="fa-star"></i>
                      </button>
                    </div>
                    
                    <div className="p-3">
                      <p className="text-sm text-gray-600 mb-3">
                        用户反馈应用冷启动需要3-5秒，远高于行业平均水平1-2秒，尤其在低端机型上更为严重。
                      </p>
                     
                      <div className="space-y-2 mb-3">
                        <div className="text-xs text-gray-700">
                          <i className="fa-quote-left text-gray-300 mr-1"></i>
                          每次打开应用都要等很久，尤其是着急使用的时候，体验非常差。
                        </div>
                        <div className="text-xs text-gray-700">
                          <i className="fa-quote-left text-gray-300 mr-1"></i>
                          别的应用一点就开，这个要等半天，配置低的手机更明显。
                        </div>
                      </div>
                     
                      <div className="flex justify-between items-center">
                        <div className="text-xs text-gray-500">影响面: 65% 用户</div>
                        <div className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                          情感分: -0.7
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Pain Point Card 2 */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all bg-white">
                    <div className="flex items-center justify-between p-3 bg-gray-50 border-b border-gray-100">
                      <h5 className="text-sm font-medium text-gray-800">界面层级复杂</h5>
                      <button className="text-gray-300 hover:text-yellow-400 transition-colors">
                        <i className="fa-star-o"></i>
                      </button>
                    </div>
                    
                    <div className="p-3">
                      <p className="text-sm text-gray-600 mb-3">
                        新用户需要多次点击才能找到核心功能，导航结构不直观，信息架构混乱。
                      </p>
                     
                      <div className="space-y-2 mb-3">
                        <div className="text-xs text-gray-700">
                          <i className="fa-quote-left text-gray-300 mr-1"></i>
                          找个功能要翻好几层菜单，太复杂了，希望能简化一下。
                        </div>
                        <div className="text-xs text-gray-700">
                          <i className="fa-quote-left text-gray-300 mr-1"></i>
                          不知道从哪里进入设置页面，导航一点都不清晰。
                        </div>
                      </div>
                     
                      <div className="flex justify-between items-center">
                        <div className="text-xs text-gray-500">影响面: 45% 用户</div>
                        <div className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                          情感分: -0.5
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Pain Point Card 3 */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all bg-white">
                    <div className="flex items-center justify-between p-3 bg-gray-50 border-b border-gray-100">
                      <h5 className="text-sm font-medium text-gray-800">功能缺失</h5>
                      <button className="text-gray-300 hover:text-yellow-400 transition-colors">
                        <i className="fa-star-o"></i>
                      </button>
                    </div>
                    
                    <div className="p-3">
                      <p className="text-sm text-gray-600 mb-3">
                        用户反馈缺少一些竞品已有的实用功能，如夜间模式、快捷操作和自定义主题等。
                      </p>
                     
                      <div className="space-y-2 mb-3">
                        <div className="text-xs text-gray-700">
                          <i className="fa-quote-left text-gray-300 mr-1"></i>
                          为什么没有夜间模式？晚上使用太刺眼了，竞品都有这个功能。
                        </div>
                      </div>
                     
                      <div className="flex justify-between items-center">
                        <div className="text-xs text-gray-500">影响面: 35% 用户</div>
                        <div className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                          情感分: -0.3
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Pain Point Card 4 */}
                  <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all bg-white">
                    <div className="flex items-center justify-between p-3 bg-gray-50 border-b border-gray-100">
                      <h5 className="text-sm font-medium text-gray-800">应用稳定性问题</h5>
                      <button className="text-yellow-400 hover:text-yellow-500 transition-colors">
                        <i className="fa-star"></i>
                      </button>
                    </div>
                    
                    <div className="p-3">
                      <p className="text-sm text-gray-600 mb-3">
                        部分用户反馈应用在使用过程中出现崩溃、卡顿和无响应等稳定性问题。
                      </p>
                     
                      <div className="space-y-2 mb-3">
                        <div className="text-xs text-gray-700">
                          <i className="fa-quote-left text-gray-300 mr-1"></i>
                          经常闪退，尤其是在切换页面的时候，数据都没保存。
                        </div>
                      </div>
                     
                      <div className="flex justify-between items-center">
                        <div className="text-xs text-gray-500">影响面: 25% 用户</div>
                        <div className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                          情感分: -0.8
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <button className="w-full py-2 border border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:text-gray-700 hover:border-gray-400 transition-colors">
                  <i className="fa-plus mr-1"></i> 添加新痛点
                </button>
               </div>
            </div>
            
            {/* Copy Button */}
            <button 
              onClick={() => copyPhaseInfo('Define')}
              className="absolute bottom-4 right-4 px-3 py-1.5 bg-[#1E293B] text-white text-sm rounded-lg hover:bg-opacity-90 transition-colors shadow-md"
            >
              <i className="fa-copy mr-1"></i> 复制信息
            </button>
          </div>
        )}
        
         {/* Develop Phase */}
        {activePhase === 'Develop' && (
          <div className="relative">
            <h3 className="text-sm font-medium text-gray-700 mb-4">创意解决方案矩阵</h3>
            
            {/* Idea Matrix Visualization */}
            <div className="relative h-96 bg-white/30 rounded-xl border border-white/20 mb-6 overflow-hidden backdrop-blur-sm">
              {/* Matrix Axes */}
              <div className="absolute top-0 left-0 w-full h-full p-6">
                {/* X Axis - Technical Feasibility */}
                <div className="absolute bottom-0 left-0 right-0 h-6 flex items-center justify-between px-4">
                  <span className="text-xs text-gray-500">低可行性</span>
                  <span className="text-xs text-gray-500">高可行性</span>
                </div>
                
                {/* Y Axis - User Value */}
                <div className="absolute top-0 bottom-0 left-0 w-6 flex flex-col justify-between py-4">
                  <span className="text-xs text-gray-500 transform rotate-[-90deg] origin-bottom-left">高用户价值</span>
                  <span className="text-xs text-gray-500 transform rotate-[-90deg] origin-bottom-left">低用户价值</span>
                </div>
                
                {/* Quadrants */}
                <div className="absolute top-6 left-6 right-6 bottom-6 grid grid-cols-2 grid-rows-2 gap-2">
                  <div className="border border-white/30 rounded-lg p-2 bg-white/50 backdrop-blur-sm">
                    <div className="text-center text-xs font-medium text-gray-500 mb-2">高价值/高可行性</div>
                    <div className="space-y-2">
                      {ideaMatrix.filter(item => item.quadrant === 'high-high').map(item => (
                        <div key={item.id} className="text-xs bg-white/80 p-2 rounded border border-white/50 shadow-sm backdrop-blur-sm">
                          {item.name}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="border border-white/30 rounded-lg p-2 bg-white/50 backdrop-blur-sm">
                    <div className="text-center text-xs font-medium text-gray-500 mb-2">低价值/高可行性</div>
                    <div className="space-y-2">
                      {ideaMatrix.filter(item => item.quadrant === 'high-low').map(item => (
                        <div key={item.id} className="text-xs bg-white/80 p-2 rounded border border-white/50 shadow-sm backdrop-blur-sm">
                          {item.name}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="border border-white/30 rounded-lg p-2 bg-white/50 backdrop-blur-sm">
                    <div className="text-center text-xs font-medium text-gray-500 mb-2">高价值/低可行性</div>
                    <div className="space-y-2">
                      {ideaMatrix.filter(item => item.quadrant === 'low-high').map(item => (
                        <div key={item.id} className="text-xs bg-white/80 p-2 rounded border border-white/50 shadow-sm backdrop-blur-sm">
                          {item.name}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="border border-white/30 rounded-lg p-2 bg-white/50 backdrop-blur-sm">
                    <div className="text-center text-xs font-medium text-gray-500 mb-2">低价值/低可行性</div>
                    <div className="space-y-2">
                      {ideaMatrix.filter(item => item.quadrant === 'low-low').map(item => (
                        <div key={item.id} className="text-xs bg-white/80 p-2 rounded border border-white/50 shadow-sm backdrop-blur-sm">
                          {item.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-[#1E293B]/10 border border-[#1E293B]/20 rounded-xl p-4 backdrop-blur-sm">
              <h4 className="text-sm font-medium text-[#1E293B] mb-2">推荐优先方案</h4>
              <p className="text-sm text-gray-700 mb-3">
                基于分析，建议优先解决"应用启动速度慢"和"导航结构复杂"问题，这两个痛点对用户体验影响最大且技术可行性较高。
              </p>
              <div className="flex justify-end">
                <button className="px-4 py-2 bg-[#10B981] text-white text-sm font-medium rounded-lg hover:bg-[#059669] transition-colors shadow-md">
                  生成详细方案
                </button>
               </div>
            </div>
            
            {/* Copy Button */}
            <button 
              onClick={() => copyPhaseInfo('Develop')}
              className="absolute bottom-4 right-4 px-3 py-1.5 bg-[#1E293B] text-white text-sm rounded-lg hover:bg-opacity-90 transition-colors shadow-md"
            >
              <i className="fa-copy mr-1"></i> 复制信息
            </button>
          </div>
        )}
        
         {/* Deliver Phase */}
        {activePhase === 'Deliver' && (
          <div className="relative">
            <h3 className="text-sm font-medium text-gray-700 mb-4">最终策略方案</h3>
            
            <div className="border border-white/30 rounded-xl overflow-hidden mb-6 backdrop-blur-sm">
              <div className="p-4 bg-[#1E293B] text-white">
                <h4 className="text-base font-semibold">{finalStrategy.title}</h4>
                <p className="text-sm text-gray-300 mt-1">{finalStrategy.objective}</p>
              </div>
              
              <div className="p-5">
                <div className="mb-6">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">关键举措</h5>
                  <ul className="space-y-2">
                    {finalStrategy.keyPoints.map((point, index) => (
                      <li key={index} className="flex items-start">
                        <i className="fa-check-circle text-[#10B981] mt-1 mr-2"></i>
                        <span className="text-sm text-gray-600">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-3">成功指标</h5>
                  <div className="grid grid-cols-2 gap-4">
                    {finalStrategy.metrics.map((metric, index) => (
                      <div key={index} className="p-3 bg-white/30 rounded-lg border border-white/20 backdrop-blur-sm">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-medium text-gray-700">{metric.name}</span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                            {metric.target}
                          </span>
                        </div>
                        <div className="w-full bg-white/50 rounded-full h-1.5 backdrop-blur-sm">
                          <div 
                            className="h-1.5 rounded-full bg-[#10B981] transition-all duration-1000 ease-out"
                            style={{ 
                              width: `${Math.min(100, parseInt(metric.current) / parseInt(metric.target) * 100)}%` 
                            }}
                          ></div>
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-xs text-gray-500">当前: {metric.current}</span>
                          <span className="text-xs text-gray-500">目标: {metric.target}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="p-4 bg-white/30 border-t border-white/20 flex justify-end space-x-3 backdrop-blur-sm">
                <button className="px-4 py-2 border border-white/30 text-gray-700 text-sm font-medium rounded-lg hover:bg-white/50 transition-all backdrop-blur-sm">
                  <i className="fa-file-pdf-o mr-1"></i> 导出 PDF
                </button>
                <button className="px-4 py-2 bg-[#1E293B] text-white text-sm font-medium rounded-lg hover:bg-opacity-90 transition-colors shadow-md">
                  <i className="fa-figma mr-1"></i> 导出 Figma
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 border border-white/30 rounded-xl backdrop-blur-sm">
                <h4 className="text-sm font-medium text-gray-700 mb-3">实施路线图</h4>
                <div className="space-y-3">
                  <div className="flex">
                    <div className="mr-3 flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-[#10B981]"></div>
                      <div className="w-0.5 h-full bg-white/30 mt-1"></div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">阶段一: 性能优化</p>
                      <p className="text-xs text-gray-500">预计完成: 2周</p>
                    </div>
                  </div>
                  <div className="flex">
                    <div className="mr-3 flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                      <div className="w-0.5 h-full bg-white/30 mt-1"></div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">阶段二: 导航重构</p>
                      <p className="text-xs text-gray-500">预计完成: 3周</p>
                    </div>
                  </div>
                  <div className="flex">
                    <div className="mr-3 flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">阶段三: 功能迭代</p>
                      <p className="text-xs text-gray-500">预计完成: 4周</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="p-4 border border-white/30 rounded-xl backdrop-blur-sm">
                <h4 className="text-sm font-medium text-gray-700 mb-3">资源需求</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">前端开发</span>
                    <span className="text-sm font-medium text-gray-800">2人</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">UI/UX设计</span>
                    <span className="text-sm font-medium text-gray-800">1人</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">产品经理</span>
                    <span className="text-sm font-medium text-gray-800">1人</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">测试工程师</span>
                    <span className="text-sm font-medium text-gray-800">1人</span>
                  </div>
                  <div className="pt-3 mt-3 border-t border-white/20">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">总计</span>
                      <span className="text-sm font-semibold text-[#1E293B]">5人</span>
                    </div>
                  </div>
                </div>
               </div>
            </div>
            
            {/* Copy Button */}
            <button 
              onClick={() => copyPhaseInfo('Deliver')}
              className="absolute bottom-4 right-4 px-3 py-1.5 bg-[#1E293B] text-white text-sm rounded-lg hover:bg-opacity-90 transition-colors shadow-md"
            >
              <i className="fa-copy mr-1"></i> 复制信息
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OpportunityMiningCard;