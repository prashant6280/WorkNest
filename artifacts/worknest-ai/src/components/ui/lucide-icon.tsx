import * as LucideIcons from 'lucide-react';
import type { LucideProps } from 'lucide-react';

interface LucideIconProps extends LucideProps {
  name: string;
}

export function LucideIcon({ name, ...props }: LucideIconProps) {
  const Icon = (LucideIcons as unknown as Record<string, React.ComponentType<LucideProps>>)[name];
  if (!Icon) return <LucideIcons.Wrench {...props} />;
  return <Icon {...props} />;
}
