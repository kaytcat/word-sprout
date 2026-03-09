import { usePageStore } from '@/app/providers/pages-store-provider';
import ControlButton from '@/components/ControlButton/ControlButton';

const EndControls = () => {
  const { restart } = usePageStore((state) => state);

  return (
    <div className="flex justify-between whitespace-nowrap gap-5 w-full z10 left-0 py-5 text-2xl">
      <ControlButton href="/stories" value="◀ Back to stories" />
      <ControlButton value="Restart ↺" onClick={restart} />
    </div>
  );
};

export default EndControls;
