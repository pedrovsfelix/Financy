import * as React from "react";
import { Link as RouterLink, type LinkProps as RouterLinkProps } from "react-router-dom";
import { cn } from "@/lib/utils";

const baseLinkClasses =
  "inline-flex items-center gap-1 border-b border-transparent text-sm font-medium leading-5 text-brand-base transition-colors hover:border-brand-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-base/30";

export type AppLinkProps =
  | (RouterLinkProps & { external?: false })
  | (React.AnchorHTMLAttributes<HTMLAnchorElement> & { external: true; to?: never });

export function AppLink(props: AppLinkProps) {
  if (props.external) {
    const { external: _external, className, children, ...anchorProps } = props;
    return (
      <a className={cn(baseLinkClasses, className)} {...anchorProps}>
        {children}
      </a>
    );
  }

  const { external: _external, className, children, ...routerProps } = props;
  return (
    <RouterLink className={cn(baseLinkClasses, className)} {...routerProps}>
      {children}
    </RouterLink>
  );
}
