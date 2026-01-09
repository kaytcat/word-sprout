import React from 'react';

type SectionProps = {
  content: React.ReactNode;
  className?: string;
};

export default function Section({ content, className }: SectionProps) {
  return <div className={className}>{content}</div>;
}
