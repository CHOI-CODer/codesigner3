import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Mock data for the tag cloud
const tagData = [
  { id: 1, name: '用户体验', value: 85, color: 'rgba(30, 41, 59, 0.8)' },
  { id: 2, name: '交互设计', value: 78, color: 'rgba(30, 41, 59, 0.7)' },
  { id: 3, name: '视觉设计', value: 65, color: 'rgba(30, 41, 59, 0.6)' },
  { id: 4, name: '用户研究', value: 70, color: 'rgba(30, 41, 59, 0.65)' },
  { id: 5, name: '原型设计', value: 60, color: 'rgba(30, 41, 59, 0.55)' },
  { id: 6, name: '信息架构', value: 55, color: 'rgba(30, 41, 59, 0.5)' },
  { id: 7, name: '可用性测试', value: 50, color: 'rgba(30, 41, 59, 0.45)' },
  { id: 8, name: '设计系统', value: 68, color: 'rgba(30, 41, 59, 0.62)' },
  { id: 9, name: '移动端设计', value: 62, color: 'rgba(30, 41, 59, 0.58)' },
  { id: 10, name: '数据可视化', value: 45, color: 'rgba(30, 41, 59, 0.4)' },
];

interface DesignerProfileCardProps {
  expanded: boolean;
  onToggle: () => void;
}

const DesignerProfileCard = ({ expanded, onToggle }: DesignerProfileCardProps) => {
  const [hoveredTag, setHoveredTag] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [designerName, setDesignerName] = useState('李明设计师');
  const [designerTitle, setDesignerTitle] = useState('高级UI/UX设计师 · 5年经验');
  // 用于防抖处理的超时ID
  const [updateDescriptionTimeout, setUpdateDescriptionTimeout] = useState<number | null>(null);

  
  // 标签分类数据
  const tagCategories = [
    {
      id: 'style',
      name: '风格',
      tags: ['极简主义', '趣味性', '科技感', '复古风', '扁平化', '拟物化', '手绘风', '未来主义']
    },
    {
      id: 'methodology',
      name: '方法论',
      tags: ['数据驱动', '用户中心', '设计思维', '敏捷开发', '精益设计', '服务设计', '系统设计', '原型驱动']
    },
    {
      id: 'tools',
      name: '工具',
      tags: ['Figma', 'Sketch', 'Adobe XD', 'Photoshop', 'Illustrator', 'Principle', 'ProtoPie', 'Webflow']
    },
    {
      id: 'industry',
      name: '行业',
      tags: ['SaaS', '电商', '金融', '医疗', '教育', '社交', '内容', '游戏']
    },
    {
      id: 'values',
      name: '价值观',
      tags: ['可用性', '美观性', '创新性', '商业价值', '社会责任', '包容性', '可持续性', '技术可行性']
    },
    {
      id: 'other',
      name: '其他',
      tags: ['团队协作', '沟通能力', '项目管理', '演讲能力', '教学能力', '研究能力', '创业精神']
    }
  ];
  
  // 当前选中的标签
  const [selectedTags, setSelectedTags] = useState<Array<{
    id: string;
    name: string;
    category: string;
    weight: number;
  }>>([
    { id: 't1', name: '极简主义', category: 'style', weight: 10 },
    { id: 't2', name: '数据驱动', category: 'methodology', weight: 9 },
    { id: 't3', name: 'Figma', category: 'tools', weight: 8 },
    { id: 't4', name: 'SaaS', category: 'industry', weight: 7 },
    { id: 't5', name: '可用性', category: 'values', weight: 6 },
  ]);
  
  // 滑杆值
  const [sliders, setSliders] = useState({
    rationality: 70,
    simplicity: 80,
    adventurousness: 50
  });
  
  // 生成的描述
  const [profileDescription, setProfileDescription] = useState('');
  
  // 添加标签到画布
  const addTag = (categoryId: string, tagName: string) => {
    const existingTagIndex = selectedTags.findIndex(
      tag => tag.name === tagName && tag.category === categoryId
    );
    
    if (existingTagIndex >= 0) {
      // 如果标签已存在，增加权重
      const updatedTags = [...selectedTags];
      updatedTags[existingTagIndex].weight = Math.min(10, updatedTags[existingTagIndex].weight + 1);
      setSelectedTags(updatedTags);
    } else {
      // 添加新标签
      setSelectedTags([
        ...selectedTags,
        {
          id: `t${Date.now()}`,
          name: tagName,
          category: categoryId,
          weight: 5
        }
      ]);
    }
    
    updateDescription();
  };
  
  // 从画布移除标签
  const removeTag = (tagId: string) => {
    setSelectedTags(selectedTags.filter(tag => tag.id !== tagId));
    updateDescription();
  };
  
  // 更新标签名称
  const updateTagName = (tagId: string, newName: string) => {
    setSelectedTags(selectedTags.map(tag => 
      tag.id === tagId ? { ...tag, name: newName } : tag
    ));
    updateDescription();
  };
  
  // 调整滑杆值
  const updateSlider = (sliderName: 'rationality' | 'simplicity' | 'adventurousness', value: number) => {
    setSliders({
      ...sliders,
      [sliderName]: value
    });
    updateDescription();
  };
  
  // 获取分类对应的颜色
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      style: 'bg-[#3B82F6]',
      methodology: 'bg-[#10B981]',
      tools: 'bg-[#F59E0B]',
      industry: 'bg-[#8B5CF6]',
      values: 'bg-[#EC4899]',
      other: 'bg-[#6B7280]'
    };
    
    return colors[category] || 'bg-[#6B7280]';
  };
  
  // 更新描述文本
  const updateDescription = () => {
    // 按权重排序标签
    const sortedTags = [...selectedTags].sort((a, b) => b.weight - a.weight);
    const top3Tags = sortedTags.slice(0, 3).map(tag => `#${tag.name}`).join(' ');
    
    // 获取风格形容词
    const styleTags = selectedTags.filter(tag => tag.category === 'style');
    let styleAdjective = '注重细节';
    if (styleTags.length > 0) {
      const styleMap: Record<string, string> = {
        '极简主义': '极简而克制',
        '趣味性': '充满趣味',
        '科技感': '富有科技感',
        '复古风': '复古怀旧',
        '扁平化': '简洁扁平',
        '拟物化': '精致拟物',
        '手绘风': '手绘风格',
        '未来主义': '未来主义'
      };
      
      const primaryStyle = styleTags.sort((a, b) => b.weight - a.weight)[0];
      styleAdjective = styleMap[primaryStyle.name] || styleAdjective;
    }
    
    // 获取各类别关键词
    const methodologyTags = selectedTags.filter(tag => tag.category === 'methodology')
      .map(tag => tag.name).join('、');
    const toolTags = selectedTags.filter(tag => tag.category === 'tools')
      .map(tag => tag.name).join('、');
    const industryTags = selectedTags.filter(tag => tag.category === 'industry')
      .map(tag => tag.name).join('、');
    const valueTags = selectedTags.filter(tag => tag.category === 'values')
      .map(tag => tag.name).join('、');
    
    // 根据滑杆调整形容词
    const rationalityAdj = sliders.rationality > 70 ? '理性分析' : sliders.rationality < 30 ? '感性直觉' : '平衡思考';
    const simplicityAdj = sliders.simplicity > 70 ? '极简' : sliders.simplicity < 30 ? '丰富多元' : '适度简洁';
    const adventurousAdj = sliders.adventurousness > 70 ? '勇于创新' : sliders.adventurousness < 30 ? '稳健保守' : '审慎探索';
    
    // 随机选择句式模板
    const templates = [
      `我是一个${styleAdjective}的产品设计师，${methodologyTags}的方法论深度影响我的决策。在工具选择上，我偏爱${toolTags}；而在行业视角里，${industryTags}让我保持敏锐。我最看重的设计价值是${valueTags}。总体而言，我的设计倾向可以用三个关键词概括：${top3Tags}。我的设计风格${rationalityAdj}，追求${simplicityAdj}，同时${adventurousAdj}。`,
      
      `作为一名${styleAdjective}的设计师，我深受${methodologyTags}方法论的影响。我熟练运用${toolTags}等工具，专注于${industryTags}领域的设计挑战。对我而言，${valueTags}是设计中不可或缺的价值追求。用三个词形容我的设计理念：${top3Tags}。我的设计思维兼具${rationalityAdj}与创造力，偏好${simplicityAdj}的表达方式，并在${adventurousAdj}中寻求突破。`,
      
      `${styleAdjective}是我的设计标签，${methodologyTags}是我的思考框架。在${industryTags}领域，我运用${toolTags}打造卓越体验，始终将${valueTags}作为设计的核心准则。我的设计DNA可以概括为：${top3Tags}。我在设计中${rationalityAdj}，崇尚${simplicityAdj}，并以${adventurousAdj}的态度面对挑战。`
    ];
    
    const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
    setProfileDescription(randomTemplate);
  };
  
  // 保存画像
  const saveProfile = () => {
    // 这里可以添加保存逻辑，如API调用等
    setIsEditing(false);
    // 显示保存成功的提示
    alert('画像已保存成功！');
  };
  
  // 重置画像
  const resetProfile = () => {
    // 这里可以添加重置逻辑，恢复到上一次保存的状态
    alert('已重置到上一次保存的状态');
  };

  // 复制画像信息到剪贴板
  const copyProfileInfo = () => {
    // 格式化标签信息
    const tagsText = selectedTags
      .sort((a, b) => b.weight - a.weight)
      .map(tag => `${tag.name} (权重: ${tag.weight})`)
      .join('\n- ');
      
    // 格式化滑杆信息
    const slidersText = `理性: ${sliders.rationality}%\n极简: ${sliders.simplicity}%\n冒险: ${sliders.adventurousness}%`;
    
    // 组合所有信息
    const profileInfo = `设计师画像信息:\n\n姓名: ${designerName}\n头衔: ${designerTitle}\n\n专业技能标签:\n- ${tagsText}\n\n风格倾向:\n${slidersText}\n\n个人简介:\n${profileDescription}`;
    
    // 复制到剪贴板
    navigator.clipboard.writeText(profileInfo).then(() => {
      // 显示成功提示
      alert('画像信息已复制到剪贴板!');
    }).catch(err => {
      console.error('复制失败:', err);
      alert('复制失败，请手动复制。');
    });
  };
  
  // 组件挂载时生成初始描述
  useEffect(() => {
    updateDescription();
  }, []);
  
  return (
    <div id="designer-profile-card" className="glass rounded-2xl shadow-lg border border-white/30 overflow-hidden transition-all duration-300 ease-out hover:shadow-xl hover:scale-[1.01] max-w-full p-0 sm:p-2">
      {/* Card Header */}
       <div className={`p-6 border-b ${isEditing ? 'border-[#10B981] bg-[#10B981]/5' : 'border-white/20'} flex items-center justify-between`}>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <img 
              src="https://space.coze.cn/api/coze_space/gen_image?image_size=square&prompt=designer%20avatar%2C%20professional%20portrait%2C%20simple%20background&sign=518212e3735b3ece4d88f384d6f6642c" 
              alt="Designer avatar" 
              className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
            />
            <span className="absolute bottom-0 right-0 w-4 h-4 bg-[#10B981] rounded-full border-2 border-white ring-2 ring-white/20"></span>
          </div>
          
          <div>
             {isEditing ? (
               <input
                 type="text"
                 value={designerName}
                 onChange={(e) => setDesignerName(e.target.value)}
                 className="text-xl font-semibold text-[#1E293B] bg-transparent border-b border-gray-300 focus:border-[#10B981] focus:outline-none"
               />
             ) : (
                <h2 className="text-base sm:text-xl font-semibold text-[#1E293B]">{designerName}</h2>
             )}
             {isEditing ? (
               <input
                 type="text"
                 value={designerTitle}
                 onChange={(e) => setDesignerTitle(e.target.value)}
                 className="text-sm text-gray-500 bg-transparent border-b border-gray-300 focus:border-[#10B981] focus:outline-none"
               />
             ) : (
                <p className="text-xs sm:text-sm text-gray-500">{designerTitle}</p>
             )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => setIsEditing(true)}
            className="text-gray-500 hover:text-[#1E293B] p-2 rounded-full hover:bg-white/50 transition-all backdrop-blur-sm"
          >
            <i className="fa-pencil"></i>
            <span className="ml-1 text-sm font-medium">编辑画像</span>
          </button>
          
          <button 
            onClick={onToggle}
            className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-white/50 transition-all backdrop-blur-sm"
          >
            <i className={`fa-chevron-${expanded ? 'up' : 'down'}`}></i>
          </button>
        </div>
      </div>
      
      {/* Card Content */}
      {/* 编辑模式界面 */}
      {isEditing ? (
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-[#1E293B]">编辑设计师画像</h3>
            <button 
              onClick={() => setIsEditing(false)}
              className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-white/50 transition-all backdrop-blur-sm"
            >
              <i className="fa-times"></i>
            </button>
          </div>
          
           <div className="flex flex-col sm:flex-row gap-6 h-[calc(100vh-300px)]">
            {/* 左侧标签池 */}
             <div className="w-full sm:w-1/4 border border-white/20 rounded-xl overflow-hidden flex flex-col backdrop-blur-sm mb-4 sm:mb-0">
              <div className="p-4 border-b border-white/20 bg-white/30">
                <div className="relative">
                  <i className="fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                  <input 
                    type="text" 
                    placeholder="搜索标签..." 
                    className="w-full pl-10 pr-4 py-2 bg-white/50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]/50"
                  />
                </div>
              </div>
              
              <div className="overflow-y-auto flex-1 p-4 hide-scrollbar">
                <div className="space-y-6">
                  {tagCategories.map(category => (
                    <div key={category.id}>
                     <h4 className="text-[10px] sm:text-xs font-medium text-gray-500 uppercase mb-3">{category.name}</h4>
                      <div className="space-y-2">
                        {category.tags.map(tag => (
                          <div key={tag} className="flex items-center justify-between">
                            <span className="text-sm text-gray-700">{tag}</span>
                            <button 
                              onClick={() => addTag(category.id, tag)}
                              className="text-xs px-2 py-1 rounded-full border border-gray-300 hover:border-[#10B981] hover:text-[#10B981] transition-colors"
                            >
                              + 添加
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  
                  {/* 自定义标签 */}
                  <div>
                    <h4 className="text-xs font-medium text-gray-500 uppercase mb-3">自定义标签</h4>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="输入自定义标签..." 
                        className="flex-1 px-3 py-2 bg-white/50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]/50"
                      />
                      <select className="px-3 py-2 bg-white/50 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]/50">
                        {tagCategories.map(category => (
                          <option key={category.id} value={category.id}>{category.name}</option>
                        ))}
                      </select>
                      <button className="px-3 py-2 bg-[#10B981] text-white rounded-lg text-sm hover:bg-[#059669] transition-colors">
                        添加
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* 中间画布区 */}
            <div className="flex-1 border border-white/20 rounded-xl overflow-hidden flex flex-col backdrop-blur-sm">
              <div className="p-4 border-b border-white/20 bg-white/30">
                <h4 className="text-sm font-medium text-gray-700">画布区</h4>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 hide-scrollbar">
                <div className="mb-8 min-h-[200px] flex items-center justify-center">
                  {selectedTags.length > 0 ? (
                    <div className="flex flex-wrap justify-center gap-4 p-8 border-2 border-dashed border-white/30 rounded-xl w-full">
                       {selectedTags
                        .sort((a, b) => b.weight - a.weight)
                        .map(tag => (
                           <div 
                            key={tag.id}
                            className={`${getCategoryColor(tag.category)} text-white px-4 py-2 rounded-full cursor-move transition-all hover:scale-105 relative`}
                             style={{ fontSize: `${8 + tag.weight * 0.8}px` }}
                          >
                            <span 
                              onDoubleClick={() => {
                                const newName = prompt('编辑标签名称:', tag.name);
                                if (newName && newName.trim()) {
                                  updateTagName(tag.id, newName.trim());
                                }
                              }}
                            >
                              {tag.name}
                            </span>
                            <button 
                              onClick={() => removeTag(tag.id)}
                              className="absolute top-1 right-1 text-white/80 hover:text-white p-0.5"
                              style={{ fontSize: '0.7em' }}
                            >
                                <i className="fa-solid fa-times-circle" style={{ fontSize: '8pt' }}></i>
                            </button>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <div className="text-center text-gray-400">
                      <i className="fa-tags text-4xl mb-3"></i>
                      <p className="text-sm">从左侧标签池中添加标签到画布</p>
                    </div>
                  )}
                </div>
                
                <div className="bg-white/30 p-6 rounded-xl border border-white/20">
                  <h4 className="text-sm font-medium text-gray-700 mb-4">画像描述预览</h4>
                  <p className="text-sm text-gray-600 leading-relaxed min-h-[80px]">
                    {profileDescription || "开始添加标签和调整滑杆来生成您的设计师画像描述..."}
                  </p>
                </div>
              </div>
            </div>
            
            {/* 右侧操作区 */}
            <div className="w-1/4 border border-white/20 rounded-xl overflow-hidden flex flex-col backdrop-blur-sm">
              <div className="p-4 border-b border-white/20 bg-white/30">
                <h4 className="text-sm font-medium text-gray-700">调整与设置</h4>
              </div>
              
              <div className="overflow-y-auto flex-1 p-4 hide-scrollbar">
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-medium text-gray-500 uppercase mb-4">整体风格偏向</h4>
                    
                    <div className="space-y-6">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-600">理性</span>
                          <span className="text-gray-600">感性</span>
                        </div>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={sliders.rationality}
                          onChange={(e) => updateSlider('rationality', parseInt(e.target.value))}
                          className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer accent-[#10B981]"
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-600">极简</span>
                          <span className="text-gray-600">丰富</span>
                        </div>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={sliders.simplicity}
                          onChange={(e) => updateSlider('simplicity', parseInt(e.target.value))}
                          className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer accent-[#10B981]"
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-gray-600">保守</span>
                          <span className="text-gray-600">冒险</span>
                        </div>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={sliders.adventurousness}
                          onChange={(e) => updateSlider('adventurousness', parseInt(e.target.value))}
                          className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer accent-[#10B981]"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-6 border-t border-white/20">
                    <h4 className="text-xs font-medium text-gray-500 uppercase mb-4">标签权重</h4>
                    
                    {selectedTags.length > 0 ? (
                      <div className="space-y-3">
                        {selectedTags
                          .sort((a, b) => b.weight - a.weight)
                          .map(tag => (
                            <div key={tag.id}>
                              <div className="flex justify-between text-sm mb-1">
                                <span className="text-gray-600">{tag.name}</span>
                                <span className="text-gray-500 text-xs">{tag.weight}</span>
                              </div>
                               <input 
                                 type="range" 
                                 min="1" 
                                 max="10" 
                                 value={tag.weight}
                                 onChange={(e) => {
                                   const newValue = parseInt(e.target.value);
                                   // 使用函数式更新确保获取最新状态
                                   setSelectedTags(prevTags => 
                                     prevTags.map(t => 
                                       t.id === tag.id ? { ...t, weight: newValue } : t
                                     )
                                   );
                                   // 防抖处理描述更新
                                    if (updateDescriptionTimeout) clearTimeout(updateDescriptionTimeout);
                                    setUpdateDescriptionTimeout(setTimeout(() => {
                                     updateDescription();
                                   }, 100));
                                 }}
                                 className="w-full h-2 bg-white/50 rounded-lg appearance-none cursor-pointer accent-[#10B981] transition-all"
                               />
                            </div>
                          ))}
                      </div>
                    ) : (
                      <div className="text-center text-gray-400 py-6">
                        <p className="text-sm">画布中暂无标签</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="p-4 border-t border-white/20 bg-white/30 flex flex-col gap-3">
                <button 
                  onClick={resetProfile}
                  className="w-full py-3 border border-white/30 rounded-lg text-sm text-gray-700 hover:bg-white/50 transition-all backdrop-blur-sm"
                >
                  <i className="fa-refresh mr-2"></i>重置
                </button>
                
                <button 
                  onClick={saveProfile}
                  className="w-full py-3 bg-[#10B981] text-white rounded-lg text-sm font-medium hover:bg-[#059669] transition-colors shadow-md"
                >
                  <i className="fa-save mr-2"></i>保存画像
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* 查看模式界面 */
        <div 
          className={cn(
            "p-6 transition-all duration-300 ease-out overflow-hidden",
            expanded ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
          )}
        >
          {/* Tag Cloud */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-4">专业技能标签</h3>
            <div className="flex flex-wrap gap-3">
              {selectedTags
                .sort((a, b) => b.weight - a.weight)
                .map(tag => (
                  <div 
                    key={tag.id}
                    className="relative group"
                    onMouseEnter={() => setHoveredTag(tag.id)}
                    onMouseLeave={() => setHoveredTag(null)}
                  >
                    <span 
                      className={`inline-block px-3 py-1 rounded-full text-sm cursor-pointer transition-all hover:scale-105 hover:shadow-md ${getCategoryColor(tag.category)}`}
                      style={{ 
                        color: 'white',
                        fontSize: `${12 + tag.weight * 0.4}px`
                      }}
                    >
                      {tag.name}
                    </span>
                    
                    {hoveredTag === tag.id && (
                      <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-[#1E293B] text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10 shadow-lg">
                        权重: {tag.weight}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
          
          {/* Designer Description */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-2">设计师简介</h3>
           <p className="text-xs sm:text-sm text-gray-600 leading-relaxed tracking-wide">
              {profileDescription || "点击上方的'编辑画像'按钮开始创建您的设计师画像"}
            </p>
          </div>
          
          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-4 border-t border-white/10">
             <button className="text-sm text-[#10B981] font-medium hover:bg-white/10 hover:text-[#059669] transition-all duration-300 flex items-center glass px-3 py-1.5 rounded-lg border border-white/20 shadow-md">
              <span>继续对话</span>
              <i className="fa-arrow-right ml-1"></i>
            </button>
            
            <div className="flex space-x-2">
              <button className="px-3 py-1.5 bg-white/60 text-gray-700 text-sm rounded-lg hover:bg-white/80 transition-all backdrop-blur-sm">
                <i className="fa-share-alt mr-1"></i> 分享
              </button>
               <button 
                 className="px-3 py-1.5 bg-[#10B981] text-white text-sm rounded-lg hover:bg-opacity-90 transition-colors shadow-md"
                 onClick={copyProfileInfo}
               >
                 <i className="fa-copy mr-1"></i> 复制
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DesignerProfileCard;