'use client';

import Image from 'next/image';
import Link from 'next/link';

import useSvgatorAnimation from '@/app/hooks/useSvgatorAnimation';
import AnimationSvg from '@/components/AnimationSvg';

import { StoryItem } from '@/lib/stories/types';

const Story = ({ story }: { story: StoryItem }) => {
  const { id, label, src, title } = story;

  useSvgatorAnimation({
    animateOn: 'hover',
    id,
    onClick: `/story/${id}`,
  });

  return (
    <div
      data-testid={`story-${id}`}
      className="bg-white shadow-md rounded-xl flex flex-col items-center hover:shadow-lg duration-300 transition-shadow overflow-hidden"
    >
      <div className="w-full h-full aspect-4/3">
        <AnimationSvg
          id={id}
          dataTestId={`story-${id}-svg`}
          name={src}
          label={label}
          styles={{ height: '100%', width: '100%' }}
        />
      </div>
      <Link
        href={`/story/${id}`}
        className=" w-full bg-(--color-primary) relative"
      >
        <svg
          className="absolute top-0 left-0 w-full"
          id="header-wave"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1200 50"
        >
          <path
            d="M0,0h1200l.840149,25q-57.501714-20.497367-92.502757-6.746958c-35.001043,13.750409-65.001938,23.750707-112.503354,12.500372s-68.003995-24.004522-111.253317-15.000448-56.030936,21.049882-84.471261,16.540042c-44.514548-7.058762-62.738357-20.075563-114.450503-21.436409s-70.763989,17.690998-117.032751,16.330152-62.496678-16.194661-110.246074-14.072466-54.115983,13.79427-102.619494,16.426329-61.560576-23.332692-106.913264-19.752216-59.674589,20.289361-101.446802,20.289361-53.70713-13.12841-84.737917-16.708885Q31.631868,9.788399,0,30.753414L0,0Z"
            transform="translate(-1.564283 0.000009)"
            fill="#fff"
          />
        </svg>
        <div className="flex mt-1 py-3 px-5 w-full align-middle items-center gap-3">
          <h2 className="text-2xl flex-1 text-wrap w-full font-nunito font-bold">
            {title}
          </h2>
          <div className="relative flex shrink-0 w-15">
            <Image
              src="/Star.svg"
              alt="Level 1"
              width="60"
              height="50"
              loading="eager"
            />
          </div>
        </div>
      </Link>
    </div>
  );
};

export default Story;
