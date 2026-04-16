import * as React from 'react';
import { cn } from '@/lib/utils'; // Asumsikan Anda memiliki fungsi utilitas cn untuk class names

interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

export function PageHeader({ className, children, ...props }: PageHeaderProps) {
  return (
    <div className={cn("space-y-2", className)} {...props}>
      {children}
    </div>
  );
}

interface PageHeaderTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

export function PageHeaderTitle({ className, children, ...props }: PageHeaderTitleProps) {
  return (
    <h1 className={cn("text-2xl font-bold tracking-tight text-primary", className)} {...props}>
      {children}
    </h1>
  );
}

interface PageHeaderDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export function PageHeaderDescription({ className, children, ...props }: PageHeaderDescriptionProps) {
  return (
    <p className={cn("text-sm text-muted-foreground", className)} {...props}>
      {children}
    </p>
  );
}
