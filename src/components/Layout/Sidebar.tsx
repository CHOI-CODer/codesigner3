import { cn } from '@/lib/utils';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const Sidebar = ({ collapsed, onToggleCollapse }: SidebarProps) => {
  return (
  <aside className={`${collapsed ? 'w-16' : 'w-56'} glass border-r border-white/20 flex flex-col shadow-lg transition-all duration-300 rounded-r-2xl`}>
    {/* Content removed as requested */}
    </aside>
  );
};
export default Sidebar;