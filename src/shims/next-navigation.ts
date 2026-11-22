import { useState, useEffect, useMemo } from 'react';

const getBase = () => {
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? base.slice(0, -1) : base;
};

const resolveHref = (href: string) => {
  const base = getBase();
  if (base && href.startsWith('/') && !href.startsWith(base + '/') && href !== base) {
    return `${base}${href}`;
  }
  return href;
};

const stripBase = (pathname: string) => {
  const base = getBase();
  if (base && pathname.startsWith(base)) {
    const stripped = pathname.slice(base.length);
    return stripped.startsWith('/') ? stripped : `/${stripped}`;
  }
  return pathname;
};

// Auto-notify popstate on programmatic navigation to keep hooks synchronized
if (typeof window !== 'undefined' && !(window as any).__history_popstate_patched__) {
  (window as any).__history_popstate_patched__ = true;
  const originalPush = window.history.pushState;
  window.history.pushState = function (...args) {
    const result = originalPush.apply(this, args);
    window.dispatchEvent(new PopStateEvent('popstate'));
    return result;
  };
  const originalReplace = window.history.replaceState;
  window.history.replaceState = function (...args) {
    const result = originalReplace.apply(this, args);
    window.dispatchEvent(new PopStateEvent('popstate'));
    return result;
  };
}

// Singleton referentially stable router object across all renders
const STABLE_ROUTER = {
  push: (href: string) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', resolveHref(href));
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  },
  replace: (href: string) => {
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, '', resolveHref(href));
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  },
  back: () => {
    if (typeof window !== 'undefined') window.history.back();
  },
  forward: () => {
    if (typeof window !== 'undefined') window.history.forward();
  },
  refresh: () => {
    if (typeof window !== 'undefined') window.location.reload();
  },
  prefetch: () => {},
};

export function useRouter() {
  return STABLE_ROUTER;
}

export function usePathname() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? stripBase(window.location.pathname) : '/'
  );

  useEffect(() => {
    const handleLocationChange = () => {
      const next = stripBase(window.location.pathname);
      setPathname((prev) => (prev !== next ? next : prev));
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  return pathname;
}

export function useSearchParams() {
  const [searchStr, setSearchStr] = useState(() =>
    typeof window !== 'undefined' ? window.location.search : ''
  );

  useEffect(() => {
    const handleLocationChange = () => {
      const next = window.location.search;
      setSearchStr((prev) => (prev !== next ? next : prev));
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  return useMemo(() => new URLSearchParams(searchStr), [searchStr]);
}

export function useParams(): Record<string, string> {
  const [params, setParams] = useState<Record<string, string>>({});

  useEffect(() => {
    const parseParams = () => {
      if (typeof window === 'undefined') return;
      const pathname = stripBase(window.location.pathname);
      const doctorMatch = pathname.match(/^\/doctors\/([^/]+)/);
      const articleMatch = pathname.match(/^\/articles\/([^/]+)/);
      let nextId = '';
      if (doctorMatch) {
        nextId = doctorMatch[1];
      } else if (articleMatch) {
        nextId = articleMatch[1];
      } else {
        const generalMatch = pathname.match(/^\/[^/]+\/([^/]+)/);
        if (generalMatch) {
          nextId = generalMatch[1];
        }
      }
      setParams((prev) => {
        if (prev.id === nextId) return prev;
        return nextId ? { id: nextId } : {};
      });
    };
    parseParams();
    window.addEventListener('popstate', parseParams);
    return () => window.removeEventListener('popstate', parseParams);
  }, []);

  return params;
}

