import { useState } from 'react';
import DesignerProfileCard from '@/components/Cards/DesignerProfileCard';
import KnowledgeBaseCard from '@/components/Cards/KnowledgeBaseCard';
import OpportunityMiningCard from '@/components/Cards/OpportunityMiningCard';

// Interface for card collapse state
interface CardState {
  expanded: boolean;
  height: number;
}

const MainContent = () => {
  // State for managing card collapse/expand states
  const [cardStates, setCardStates] = useState<{
    profile: CardState;
    knowledge: CardState;
    opportunity: CardState;
  }>({
    profile: { expanded: true, height: 400 },
    knowledge: { expanded: true, height: 500 },
    opportunity: { expanded: true, height: 600 },
  });
  
  // Toggle card expansion
  const toggleCard = (card: 'profile' | 'knowledge' | 'opportunity') => {
    setCardStates(prev => ({
      ...prev,
      [card]: {
        ...prev[card],
        expanded: !prev[card].expanded
      }
    }));
  };
  
  return (
    <main className="flex-1 overflow-y-auto p-6 glass hide-scrollbar">
        <div className="max-w-4xl grid grid-cols-1 gap-6">
        {/* Designer Profile Card */}
        <DesignerProfileCard 
          expanded={cardStates.profile.expanded}
          onToggle={() => toggleCard('profile')}
        />
        
        {/* Knowledge Base Card */}
        <KnowledgeBaseCard 
          expanded={cardStates.knowledge.expanded}
          onToggle={() => toggleCard('knowledge')}
        />
        
        {/* Opportunity Mining Card */}
        <OpportunityMiningCard 
          expanded={cardStates.opportunity.expanded}
          onToggle={() => toggleCard('opportunity')}
        />
      </div>
    </main>
  );
};

export default MainContent;