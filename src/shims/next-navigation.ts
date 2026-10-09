import { useState, useEffect } from 'react';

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

export function useRouter() {
  return {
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
}

export function usePathname() {
  const [pathname, setPathname] = useState(
    typeof window !== 'undefined' ? stripBase(window.location.pathname) : '/'
  );

  useEffect(() => {
    const handleLocationChange = () => {
      setPathname(stripBase(window.location.pathname));
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  return pathname;
}

export function useSearchParams() {
  const [searchParams, setSearchParams] = useState(
    new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '')
  );

  useEffect(() => {
    const handleLocationChange = () => {
      setSearchParams(new URLSearchParams(window.location.search));
    };
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  return searchParams;
}

export function useParams(): Record<string, string> {
  const [params, setParams] = useState<Record<string, string>>({});

  useEffect(() => {
    const parseParams = () => {
      if (typeof window === 'undefined') return;
      const pathname = stripBase(window.location.pathname);
      const doctorMatch = pathname.match(/^\/doctors\/([^/]+)/);
      const articleMatch = pathname.match(/^\/articles\/([^/]+)/);
      if (doctorMatch) {
        setParams({ id: doctorMatch[1] });
      } else if (articleMatch) {
        setParams({ id: articleMatch[1] });
      } else {
        const generalMatch = pathname.match(/^\/[^/]+\/([^/]+)/);
        if (generalMatch) {
          setParams({ id: generalMatch[1] });
        } else {
          setParams({});
        }
      }
    };
    parseParams();
    window.addEventListener('popstate', parseParams);
    return () => window.removeEventListener('popstate', parseParams);
  }, []);

  return params;
}

