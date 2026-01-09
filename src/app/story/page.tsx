import StoryCard from './components/StoryCard';
import StoryWords from './components/StoryPage';

export default function Story() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main>
        <StoryCard>
          <StoryWords text="The cat sat on the mat." />
        </StoryCard>
      </main>
    </div>
  );
}
