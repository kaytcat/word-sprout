import StoryCard from './components/StoryCard';
import StoryWords from './components/StoryPage';

export default function Story() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-color-cream font-sans dark:bg-black">
      <main>
        <StoryCard>
          <StoryWords text="I see a cat." />
        </StoryCard>
      </main>
    </div>
  );
}
