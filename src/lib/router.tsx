"use client";

/**
 * react-router → Next.js compatibility layer.
 *
 * The SPA was written against react-router-dom. Under Next.js the file
 * system router owns the URL, so this module re-exposes the handful of
 * react-router primitives the app actually uses (useNavigate, useLocation,
 * useParams, useSearchParams, Link, NavLink) on top of next/navigation.
 *
 * Every page keeps its original code — only the import line changed:
 *
 *   - import { useNavigate } from "@/lib/router";
 *   + import { useNavigate } from "@/lib/router";
 *
 * Not covered (not used anywhere in the app): route matching (<Routes>),
 * nested layouts (<Outlet> — converted to layout children), location.state
 * (no router state is passed in the SPA) and deferred data APIs.
 */
import { useCallback, useMemo } from "react";
import NextLink from "next/link";
import {
  usePathname,
  useRouter as useNextRouter,
  useParams as useNextParams,
  useSearchParams as useNextSearchParams,
} from "next/navigation";
import type { ComponentProps, MouseEvent, ReactNode } from "react";

/* ------------------------------- primitives ------------------------------- */

export interface Location {
  pathname: string;
  search: string;
  hash: string;
  state: unknown;
  key: string;
}

export interface NavigateOptions {
  replace?: boolean;
  /** Accepted for signature compatibility; not transported by Next.js. */
  state?: unknown;
  preventScrollReset?: boolean;
}

export type To = string | { pathname?: string; search?: string; hash?: string };

function hrefFrom(to: To): string {
  if (typeof to === "string") return to;
  return `${to.pathname ?? ""}${to.search ?? ""}${to.hash ?? ""}`;
}

export function useLocation(): Location {
  const pathname = usePathname() ?? "/";
  const searchParams = useNextSearchParams();
  return useMemo(() => {
    const search = searchParams?.toString() ?? "";
    return { pathname, search: search ? `?${search}` : "", hash: "", state: null, key: "next" };
  }, [pathname, searchParams]);
}

export function useParams<T = Record<string, string>>(): T {
  return useNextParams() as unknown as T;
}

export function useNavigate() {
  const router = useNextRouter();
  return useCallback(
    (to: To | number, opts: NavigateOptions = {}) => {
      if (typeof to === "number") {
        if (to === -1) router.back();
        else if (to === 1) router.forward();
        else router.refresh();
        return;
      }
      const href = hrefFrom(to);
      if (opts.replace) router.replace(href);
      else router.push(href);
    },
    [router],
  );
}

type ParamInit =
  | Record<string, string | string[]>
  | URLSearchParams
  | ((prev: URLSearchParams) => URLSearchParams);

export function useSearchParams(): [
  URLSearchParams,
  (init: ParamInit, opts?: NavigateOptions) => void,
] {
  const router = useNextRouter();
  const pathname = usePathname() ?? "/";
  const nextParams = useNextSearchParams();
  const params = useMemo(
    () => new URLSearchParams(nextParams?.toString() ?? ""),
    [nextParams],
  );
  const setter = useCallback(
    (init: ParamInit, _opts?: NavigateOptions) => {
      const next =
        typeof init === "function"
          ? init(new URLSearchParams(params.toString()))
          : init instanceof URLSearchParams
            ? init
            : new URLSearchParams();
      if (!(init instanceof URLSearchParams) && typeof init !== "function") {
        for (const [key, value] of Object.entries(init)) {
          if (Array.isArray(value)) value.forEach((v) => next.append(key, v));
          else if (value !== undefined && value !== null) next.set(key, value);
        }
      }
      const qs = next.toString();
      // Client-side update of the query string without a scroll jump —
      // the react-router setSearchParams UX.
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, router, pathname],
  );
  return [params, setter];
}

/* --------------------------------- links ---------------------------------- */

interface AnchorRestProps
  extends Omit<ComponentProps<typeof NextLink>, "href" | "className" | "children"> {
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export interface LinkProps extends AnchorRestProps {
  to: To;
  children?: ReactNode;
  className?: string;
  /** Accepted for signature compatibility; Next.js decides scroll behaviour. */
  replace?: boolean;
  /** Accepted for signature compatibility; not transported by Next.js. */
  state?: unknown;
}

export function Link({ to, children, ...rest }: LinkProps) {
  return (
    <NextLink href={hrefFrom(to)} {...rest}>
      {children}
    </NextLink>
  );
}

export interface NavLinkProps extends AnchorRestProps {
  to: To;
  children?:
    | ReactNode
    | ((ctx: { isActive: boolean; isPending: boolean }) => ReactNode);
  className?: string | ((ctx: { isActive: boolean; isPending: boolean }) => string | undefined);
  activeClassName?: string;
  pendingClassName?: string;
  /** Exact-match mode (react-router's `end`). */
  end?: boolean;
}

export function NavLink({ to, className, activeClassName, end, children, ...rest }: NavLinkProps) {
  const pathname = usePathname() ?? "/";
  const href = hrefFrom(to);
  const isActive = end
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
  const resolvedClassName =
    typeof className === "function"
      ? className({ isActive, isPending: false })
      : [className, isActive ? activeClassName : undefined].filter(Boolean).join(" ") || undefined;
  return (
    <NextLink href={href} className={resolvedClassName} {...rest}>
      {typeof children === "function" ? children({ isActive, isPending: false }) : children}
    </NextLink>
  );
}

export type NavLinkRenderProps = { isActive: boolean; isPending: boolean };
