"use client";

/**
 * Link wrapper with activeClassName support, backed by the Next.js router
 * shim (src/lib/router.tsx).
 */
import { NavLink, type NavLinkProps } from "@/lib/router";
import { cn } from "@/lib/utils";

interface NavLinkCompatProps extends NavLinkProps {
  className?: string;
  activeClassName?: string;
  pendingClassName?: string;
}

const NavLinkCompat = ({ className, activeClassName, pendingClassName, to, ...props }: NavLinkCompatProps) => {
  return (
    <NavLink
      to={to}
      className={className}
      activeClassName={activeClassName}
      pendingClassName={pendingClassName}
      {...props}
    />
  );
};

NavLinkCompat.displayName = "NavLink";

export { NavLinkCompat as NavLink };
