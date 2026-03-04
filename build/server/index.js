var __defProp = Object.defineProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
import { jsx, Fragment, jsxs } from "react/jsx-runtime";
import { PassThrough } from "node:stream";
import { createReadableStreamFromReadable } from "@react-router/node";
import { ServerRouter, useMatches, useActionData, useLoaderData, useParams, useNavigate, useLocation, Meta, Links, ScrollRestoration, Scripts, Outlet, useRouteError, useAsyncError } from "react-router";
import { isbot } from "isbot";
import { renderToPipeableStream } from "react-dom/server";
import * as React from "react";
import { createElement, useEffect, useState, Component, useRef, useCallback } from "react";
import { useButton } from "@react-aria/button";
import { SessionProvider, useSession, signIn, signOut } from "@hono/auth-js/react";
import { toPng } from "html-to-image";
import { serializeError } from "serialize-error";
import { Toaster, toast } from "sonner";
import { QueryClient, QueryClientProvider, useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useNavigate as useNavigate$1 } from "react-router-dom";
import { X, Menu, LayoutDashboard, BookOpen, CheckSquare, BarChart3, MessageSquare, Timer, Settings, LogOut, Clock, Target, Flame, Award, PieChart as PieChart$1, Calendar, TrendingUp, Bot, Trash2, Loader2, User, Send, Plus, Check, ChevronLeft, ChevronRight, Coffee, Brain, Play, Pause, RotateCcw, CheckCircle, Save, Bell, Palette, Sun, Moon, Monitor, Shield, AlertTriangle, Book, Edit, ChevronUp, ChevronDown, CheckCircle2, Flag } from "lucide-react";
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar, PieChart, Pie, Cell, Legend } from "recharts";
import ReactMarkdown from "react-markdown";
import _JSXStyle from "styled-jsx/style.js";
import fg from "fast-glob";
const streamTimeout = 5e3;
function handleRequest(request, responseStatusCode, responseHeaders, routerContext, loadContext) {
  return new Promise((resolve, reject) => {
    let shellRendered = false;
    let userAgent = request.headers.get("user-agent");
    let readyOption = userAgent && isbot(userAgent) || routerContext.isSpaMode ? "onAllReady" : "onShellReady";
    const { pipe, abort } = renderToPipeableStream(
      /* @__PURE__ */ jsx(ServerRouter, { context: routerContext, url: request.url }),
      {
        [readyOption]() {
          shellRendered = true;
          const body = new PassThrough();
          const stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html");
          resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode
            })
          );
          pipe(body);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500;
          if (shellRendered) {
            console.error(error);
          }
        }
      }
    );
    setTimeout(abort, streamTimeout + 1e3);
  });
}
const entryServer = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: handleRequest,
  streamTimeout
}, Symbol.toStringTag, { value: "Module" }));
function withComponentProps(Component2) {
  return function Wrapped() {
    const props = {
      params: useParams(),
      loaderData: useLoaderData(),
      actionData: useActionData(),
      matches: useMatches()
    };
    return createElement(Component2, props);
  };
}
function LoadFonts() {
  return /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx("link", { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=block" }) });
}
const originalFetch = fetch;
const isBackend = () => typeof window === "undefined";
const safeStringify = (value) => JSON.stringify(value, (_k, v) => {
  if (v instanceof Date) return { __t: "Date", v: v.toISOString() };
  if (v instanceof Error)
    return { __t: "Error", v: { name: v.name, message: v.message, stack: v.stack } };
  return v;
});
const postToParent = (level, text, extra) => {
  try {
    if (isBackend() || !window.parent || window.parent === window) {
      ("level" in console ? console[level] : console.log)(text, extra);
      return;
    }
    window.parent.postMessage(
      {
        type: "sandbox:web:console-write",
        __viteConsole: true,
        level,
        text,
        args: [safeStringify(extra)]
      },
      "*"
    );
  } catch {
  }
};
const getUrlFromArgs = (...args) => {
  const [input] = args;
  if (typeof input === "string") return input;
  if (input instanceof Request) return input.url;
  return `${input.protocol}//${input.host}${input.pathname}`;
};
const isFirstPartyURL = (url) => {
  return url.startsWith("/integrations") || url.startsWith("/_create");
};
const isSecondPartyUrl = (url) => {
  return process.env.NEXT_PUBLIC_CREATE_API_BASE_URL && url.startsWith(process.env.NEXT_PUBLIC_CREATE_API_BASE_URL) || process.env.NEXT_PUBLIC_CREATE_BASE_URL && url.startsWith(process.env.NEXT_PUBLIC_CREATE_BASE_URL) || url.startsWith("https://www.create.xyz") || url.startsWith("https://api.create.xyz/") || url.startsWith("https://www.createanything.com") || url.startsWith("https://api.createanything.com");
};
const fetchWithHeaders = async (input, init) => {
  const url = getUrlFromArgs(input, init);
  const additionalHeaders = {
    "x-createxyz-project-group-id": process.env.NEXT_PUBLIC_PROJECT_GROUP_ID
  };
  const isExternalFetch = !isFirstPartyURL(url) && !isSecondPartyUrl(url);
  if (isExternalFetch || url.startsWith("/api")) {
    return originalFetch(input, init);
  }
  let finalInit;
  if (input instanceof Request) {
    const hasBody = !!input.body;
    finalInit = {
      method: input.method,
      headers: new Headers(input.headers),
      body: input.body,
      mode: input.mode,
      credentials: input.credentials,
      cache: input.cache,
      redirect: input.redirect,
      referrer: input.referrer,
      referrerPolicy: input.referrerPolicy,
      integrity: input.integrity,
      keepalive: input.keepalive,
      signal: input.signal,
      ...hasBody ? { duplex: "half" } : {},
      ...init
    };
  } else {
    finalInit = { ...init, headers: new Headers((init == null ? void 0 : init.headers) ?? {}) };
  }
  const finalHeaders = new Headers(finalInit.headers);
  for (const [key, value] of Object.entries(additionalHeaders)) {
    if (value) finalHeaders.set(key, value);
  }
  finalInit.headers = finalHeaders;
  const prefix = !isSecondPartyUrl(url) ? isBackend() ? process.env.NEXT_PUBLIC_CREATE_BASE_URL ?? "https://www.create.xyz" : "" : "";
  try {
    const result = await originalFetch(`${prefix}${url}`, finalInit);
    if (!result.ok) {
      postToParent(
        "error",
        `Failed to load resource: the server responded with a status of ${result.status} (${result.statusText ?? ""})`,
        {
          url,
          status: result.status,
          statusText: result.statusText
        }
      );
    }
    return result;
  } catch (error) {
    postToParent("error", "Fetch error", {
      url,
      error: error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : error
    });
    throw error;
  }
};
function useDevServerHeartbeat() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    let cleanup = () => {
    };
    import("react-idle-timer").then(({ useIdleTimer }) => {
      const interval = setInterval(() => {
        fetch("/", { method: "GET" }).catch(() => {
        });
      }, 6e4);
      cleanup = () => clearInterval(interval);
    });
    return () => cleanup();
  }, []);
}
const links = () => [];
if (globalThis.window && globalThis.window !== void 0) {
  globalThis.window.fetch = fetchWithHeaders;
}
const LoadFontsSSR = LoadFonts;
function InternalErrorBoundary({
  error: errorArg
}) {
  const routeError = useRouteError();
  const asyncError = useAsyncError();
  const error = errorArg ?? asyncError ?? routeError;
  const [isOpen, setIsOpen] = useState(false);
  const shouldScale = typeof window !== "undefined" ? window.innerWidth < 768 : false;
  const scaleFactor = shouldScale ? 1.02 : 1;
  const copyButtonTextClass = shouldScale ? "text-sm" : "text-xs";
  const copyButtonPaddingClass = shouldScale ? "px-[10px] py-[5px]" : "px-[6px] py-[3px]";
  const postCountRef = useRef(0);
  const lastPostTimeRef = useRef(0);
  const lastErrorKeyRef = useRef(null);
  const MAX_ERROR_POSTS_PER_ERROR = 5;
  const THROTTLE_MS = 1e3;
  useEffect(() => {
    const serialized = serializeError(error);
    const errorKey = JSON.stringify(serialized);
    if (errorKey !== lastErrorKeyRef.current) {
      lastErrorKeyRef.current = errorKey;
      postCountRef.current = 0;
    }
    if (postCountRef.current >= MAX_ERROR_POSTS_PER_ERROR) {
      return;
    }
    const now = Date.now();
    const timeSinceLastPost = now - lastPostTimeRef.current;
    const post = () => {
      if (postCountRef.current >= MAX_ERROR_POSTS_PER_ERROR) {
        return;
      }
      postCountRef.current += 1;
      lastPostTimeRef.current = Date.now();
      window.parent.postMessage({
        type: "sandbox:error:detected",
        error: serialized
      }, "*");
    };
    if (timeSinceLastPost < THROTTLE_MS) {
      const timer = setTimeout(post, THROTTLE_MS - timeSinceLastPost);
      return () => clearTimeout(timer);
    }
    post();
  }, [error]);
  useEffect(() => {
    const animateTimer = setTimeout(() => setIsOpen(true), 100);
    return () => clearTimeout(animateTimer);
  }, []);
  const {
    buttonProps: copyButtonProps
  } = useButton({
    onPress: useCallback(() => {
      const toastScale = shouldScale ? 1.2 : 1;
      const toastStyle = {
        padding: `${16 * toastScale}px`,
        background: "#18191B",
        border: "1px solid #2C2D2F",
        color: "white",
        borderRadius: "12px",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
        width: `${280 * toastScale}px`,
        fontSize: `${13 * toastScale}px`,
        display: "flex",
        alignItems: "center",
        gap: `${6 * toastScale}px`,
        justifyContent: "flex-start",
        margin: "0 auto"
      };
      navigator.clipboard.writeText(JSON.stringify(serializeError(error)));
      toast.custom(() => /* @__PURE__ */ jsxs("div", {
        style: toastStyle,
        children: [/* @__PURE__ */ jsxs("svg", {
          xmlns: "http://www.w3.org/2000/svg",
          viewBox: "0 0 20 20",
          fill: "currentColor",
          height: "20",
          width: "20",
          children: [/* @__PURE__ */ jsx("title", {
            children: "Success"
          }), /* @__PURE__ */ jsx("path", {
            fillRule: "evenodd",
            d: "M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z",
            clipRule: "evenodd"
          })]
        }), /* @__PURE__ */ jsx("span", {
          children: "Copied successfully!"
        })]
      }), {
        id: "copy-error-success",
        duration: 3e3
      });
    }, [error, shouldScale])
  }, useRef(null));
  function isInIframe() {
    try {
      return window.parent !== window;
    } catch {
      return true;
    }
  }
  return /* @__PURE__ */ jsx(Fragment, {
    children: !isInIframe() && /* @__PURE__ */ jsx("div", {
      className: `fixed bottom-4 left-1/2 transform -translate-x-1/2 max-w-md z-50 transition-all duration-500 ease-out ${isOpen ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"}`,
      style: {
        width: "75vw"
      },
      children: /* @__PURE__ */ jsx("div", {
        className: "bg-[#18191B] text-[#F2F2F2] rounded-lg p-4 shadow-lg w-full",
        style: scaleFactor !== 1 ? {
          transform: `scale(${scaleFactor})`,
          transformOrigin: "bottom center"
        } : void 0,
        children: /* @__PURE__ */ jsxs("div", {
          className: "flex items-start gap-3",
          children: [/* @__PURE__ */ jsx("div", {
            className: "flex-shrink-0",
            children: /* @__PURE__ */ jsx("div", {
              className: "w-8 h-8 bg-[#F2F2F2] rounded-full flex items-center justify-center",
              children: /* @__PURE__ */ jsx("span", {
                className: "text-black text-[1.125rem] leading-none",
                children: "!"
              })
            })
          }), /* @__PURE__ */ jsxs("div", {
            className: "flex flex-col gap-2 flex-1",
            children: [/* @__PURE__ */ jsxs("div", {
              className: "flex flex-col gap-1",
              children: [/* @__PURE__ */ jsx("p", {
                className: "font-light text-[#F2F2F2] text-sm",
                children: "App Error Detected"
              }), /* @__PURE__ */ jsx("p", {
                className: "text-[#959697] text-sm font-light",
                children: "It looks like an error occurred while trying to use your app."
              })]
            }), /* @__PURE__ */ jsx("button", {
              className: `flex flex-row items-center justify-center gap-[4px] outline-none transition-colors rounded-[8px] border-[1px] bg-[#2C2D2F] hover:bg-[#414243] active:bg-[#555658] border-[#414243] text-white ${copyButtonTextClass} ${copyButtonPaddingClass} w-fit`,
              type: "button",
              ...copyButtonProps,
              children: "Copy error"
            })]
          })]
        })
      })
    })
  });
}
class ErrorBoundaryWrapper extends Component {
  constructor() {
    super(...arguments);
    __publicField(this, "state", {
      hasError: false,
      error: null
    });
  }
  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error
    };
  }
  componentDidCatch(error, info) {
    console.error(error, info);
  }
  render() {
    if (this.state.hasError) {
      return /* @__PURE__ */ jsx(InternalErrorBoundary, {
        error: this.state.error,
        params: {}
      });
    }
    return this.props.children;
  }
}
function LoaderWrapper({
  loader: loader2
}) {
  return /* @__PURE__ */ jsx(Fragment, {
    children: loader2()
  });
}
const ClientOnly = ({
  loader: loader2
}) => {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);
  if (!isMounted) return null;
  return /* @__PURE__ */ jsx(ErrorBoundaryWrapper, {
    children: /* @__PURE__ */ jsx(LoaderWrapper, {
      loader: loader2
    })
  });
};
function useHmrConnection() {
  const [connected, setConnected] = useState(() => false);
  useEffect(() => {
    return;
  }, []);
  return connected;
}
const healthyResponseType = "sandbox:web:healthcheck:response";
const useHandshakeParent = () => {
  const isHmrConnected = useHmrConnection();
  useEffect(() => {
    const healthyResponse = {
      type: healthyResponseType,
      healthy: isHmrConnected,
      supportsErrorDetected: true
    };
    const handleMessage = (event) => {
      if (event.data.type === "sandbox:web:healthcheck") {
        window.parent.postMessage(healthyResponse, "*");
      }
    };
    window.addEventListener("message", handleMessage);
    window.parent.postMessage(healthyResponse, "*");
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [isHmrConnected]);
};
const waitForScreenshotReady = async () => {
  const images = Array.from(document.images);
  await Promise.all([
    // make sure custom fonts are loaded
    "fonts" in document ? document.fonts.ready : Promise.resolve(),
    ...images.map((img) => new Promise((resolve) => {
      img.crossOrigin = "anonymous";
      if (img.complete) {
        resolve(true);
        return;
      }
      img.onload = () => resolve(true);
      img.onerror = () => resolve(true);
    }))
  ]);
  await new Promise((resolve) => setTimeout(resolve, 250));
};
const useHandleScreenshotRequest = () => {
  useEffect(() => {
    const handleMessage = async (event) => {
      if (event.data.type === "sandbox:web:screenshot:request") {
        try {
          await waitForScreenshotReady();
          const width = window.innerWidth;
          const aspectRatio = 16 / 9;
          const height = Math.floor(width / aspectRatio);
          const dataUrl = await toPng(document.body, {
            cacheBust: true,
            skipFonts: false,
            width,
            height,
            style: {
              // force snapshot sizing
              width: `${width}px`,
              height: `${height}px`,
              margin: "0"
            }
          });
          window.parent.postMessage({
            type: "sandbox:web:screenshot:response",
            dataUrl
          }, "*");
        } catch (error) {
          window.parent.postMessage({
            type: "sandbox:web:screenshot:error",
            error: error instanceof Error ? error.message : String(error)
          }, "*");
        }
      }
    };
    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);
};
function Layout({
  children
}) {
  useHandshakeParent();
  useHandleScreenshotRequest();
  useDevServerHeartbeat();
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location == null ? void 0 : location.pathname;
  const isMobile = typeof window !== "undefined" ? window.innerWidth < 768 : false;
  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data.type === "sandbox:navigation") {
        navigate(event.data.pathname);
      }
    };
    window.addEventListener("message", handleMessage);
    window.parent.postMessage({
      type: "sandbox:web:ready"
    }, "*");
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [navigate]);
  useEffect(() => {
    if (pathname) {
      window.parent.postMessage({
        type: "sandbox:web:navigation",
        pathname
      }, "*");
    }
  }, [pathname]);
  useEffect(() => {
    const applyTheme = () => {
      if (typeof window === "undefined") return;
      const theme = localStorage.getItem("theme");
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (theme === "dark" || theme === "system" && prefersDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    };
    applyTheme();
    const handleStorageChange = (e) => {
      if (e.key === "theme") {
        applyTheme();
      }
    };
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("themeChange", applyTheme);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("themeChange", applyTheme);
    };
  }, [pathname]);
  return /* @__PURE__ */ jsxs("html", {
    lang: "en",
    children: [/* @__PURE__ */ jsxs("head", {
      children: [/* @__PURE__ */ jsx("meta", {
        charSet: "utf-8"
      }), /* @__PURE__ */ jsx("meta", {
        name: "viewport",
        content: "width=device-width, initial-scale=1"
      }), /* @__PURE__ */ jsx(Meta, {}), /* @__PURE__ */ jsx(Links, {}), /* @__PURE__ */ jsx("script", {
        type: "module",
        src: "/src/__create/dev-error-overlay.js"
      }), /* @__PURE__ */ jsx("link", {
        rel: "icon",
        href: "/src/__create/favicon.png"
      }), LoadFontsSSR ? /* @__PURE__ */ jsx(LoadFontsSSR, {}) : null, /* @__PURE__ */ jsx("script", {
        dangerouslySetInnerHTML: {
          __html: `
              try {
                const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
                
                const updateTheme = () => {
                  const theme = localStorage.getItem('theme');
                  if (theme === 'dark' || (theme === 'system' && mediaQuery.matches)) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                };

                updateTheme();
                mediaQuery.addEventListener('change', updateTheme);
              } catch (_) {}
            `
        }
      })]
    }), /* @__PURE__ */ jsxs("body", {
      children: [/* @__PURE__ */ jsx(ClientOnly, {
        loader: () => children
      }), /* @__PURE__ */ jsx(Toaster, {
        position: isMobile ? "top-center" : "bottom-right"
      }), /* @__PURE__ */ jsx(ScrollRestoration, {}), /* @__PURE__ */ jsx(Scripts, {}), /* @__PURE__ */ jsx("script", {
        src: "https://kit.fontawesome.com/2c15cc0cc7.js",
        crossOrigin: "anonymous",
        async: true
      })]
    })]
  });
}
const root = withComponentProps(function App() {
  return /* @__PURE__ */ jsx(SessionProvider, {
    children: /* @__PURE__ */ jsx(Outlet, {})
  });
});
const route0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  ClientOnly,
  Layout,
  default: root,
  links,
  useHandleScreenshotRequest,
  useHmrConnection
}, Symbol.toStringTag, { value: "Module" }));
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1e3 * 60 * 5,
      // 5 minutes
      cacheTime: 1e3 * 60 * 30,
      // 30 minutes
      retry: 1,
      refetchOnWindowFocus: false
    }
  }
});
function RootLayout({
  children
}) {
  return /* @__PURE__ */ jsx(QueryClientProvider, { client: queryClient, children });
}
const useUser = () => {
  var _a;
  const {
    data: session,
    status
  } = useSession();
  const id = (_a = session == null ? void 0 : session.user) == null ? void 0 : _a.id;
  const [user, setUser] = React.useState((session == null ? void 0 : session.user) ?? null);
  const fetchUser = React.useCallback(async (session2) => {
    return session2 == null ? void 0 : session2.user;
  }, []);
  const refetchUser = React.useCallback(() => {
    if (process.env.NEXT_PUBLIC_CREATE_ENV === "PRODUCTION") {
      if (id) {
        fetchUser(session).then(setUser);
      } else {
        setUser(null);
      }
    }
  }, [fetchUser, id]);
  React.useEffect(refetchUser, [refetchUser]);
  if (process.env.NEXT_PUBLIC_CREATE_ENV !== "PRODUCTION") {
    return {
      user,
      data: (session == null ? void 0 : session.user) || null,
      loading: status === "loading",
      refetch: refetchUser
    };
  }
  return {
    user,
    data: user,
    loading: status === "loading" || status === "authenticated" && !user,
    refetch: refetchUser
  };
};
function HomePage() {
  const {
    data: user,
    loading
  } = useUser();
  useEffect(() => {
    if (!loading) {
      if (typeof window !== "undefined") {
        if (user) {
          window.location.href = "/dashboard";
        } else {
          window.location.href = "/account/signin";
        }
      }
    }
  }, [user, loading]);
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F5F4F0] to-[#ECEAE7] dark:from-[#0F0F0F] dark:to-[#1A1A1A]", children: /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
    /* @__PURE__ */ jsx("div", { className: "w-16 h-16 border-4 border-[#8B70F6] border-t-transparent rounded-full animate-spin mx-auto mb-4" }),
    /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Loading..." })
  ] }) });
}
const page$b = withComponentProps(function WrappedPage(props) {
  return /* @__PURE__ */ jsx(RootLayout, {
    children: /* @__PURE__ */ jsx(HomePage, {
      ...props
    })
  });
});
const route1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: page$b
}, Symbol.toStringTag, { value: "Module" }));
function useAuth() {
  const callbackUrl = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("callbackUrl") : null;
  const signInWithCredentials = useCallback((options) => {
    return signIn("credentials-signin", {
      ...options,
      callbackUrl: callbackUrl ?? options.callbackUrl
    });
  }, [callbackUrl]);
  const signUpWithCredentials = useCallback((options) => {
    return signIn("credentials-signup", {
      ...options,
      callbackUrl: callbackUrl ?? options.callbackUrl
    });
  }, [callbackUrl]);
  const signInWithGoogle = useCallback((options) => {
    return signIn("google", {
      ...options,
      callbackUrl: callbackUrl ?? options.callbackUrl
    });
  }, [callbackUrl]);
  const signInWithFacebook = useCallback((options) => {
    return signIn("facebook", options);
  }, []);
  const signInWithTwitter = useCallback((options) => {
    return signIn("twitter", options);
  }, []);
  const signInWithApple = useCallback((options) => {
    return signIn("apple", {
      ...options,
      callbackUrl: callbackUrl ?? options.callbackUrl
    });
  }, [callbackUrl]);
  return {
    signInWithCredentials,
    signUpWithCredentials,
    signInWithGoogle,
    signInWithFacebook,
    signInWithTwitter,
    signInWithApple,
    signOut
  };
}
function LogoutPage() {
  const {
    signOut: signOut2
  } = useAuth();
  const handleSignOut = async () => {
    await signOut2({
      callbackUrl: "/",
      redirect: true
    });
  };
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#F5F4F0] to-[#ECEAE7] dark:from-[#0F0F0F] dark:to-[#1A1A1A] p-4", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-md rounded-3xl bg-white dark:bg-[#1E1E1E] p-8 md:p-10 shadow-xl text-center", children: [
    /* @__PURE__ */ jsx("h1", { className: "text-4xl font-bold text-[#0D0D0D] dark:text-white mb-4 font-instrument-serif", children: "Sign Out" }),
    /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0] mb-8", children: "Are you sure you want to sign out?" }),
    /* @__PURE__ */ jsx("button", { onClick: handleSignOut, className: "w-full rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] dark:bg-[#9D7DFF] dark:hover:bg-[#8B70F6] px-6 py-3 text-base font-semibold text-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#8B70F6] focus:ring-offset-2", children: "Sign Out" }),
    /* @__PURE__ */ jsx("a", { href: "/dashboard", className: "block mt-4 text-[#8B70F6] hover:text-[#7A5FE8] dark:text-[#9D7DFF] dark:hover:text-[#8B70F6] font-medium", children: "Cancel" })
  ] }) });
}
const page$a = withComponentProps(function WrappedPage2(props) {
  return /* @__PURE__ */ jsx(RootLayout, {
    children: /* @__PURE__ */ jsx(LogoutPage, {
      ...props
    })
  });
});
const route2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: page$a
}, Symbol.toStringTag, { value: "Module" }));
function SignInPage() {
  const navigate = useNavigate$1();
  const [step, setStep] = useState("EMAIL");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    if (!email) {
      setError("Please enter your email address");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send OTP code");
      }
      setStep("OTP");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    if (!otp || otp.length < 6) {
      setError("Please enter the 6-digit code");
      setLoading(false);
      return;
    }
    try {
      const res = await fetch("/api/auth/callback/email-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          otp
        })
      });
      if (!res.ok) {
        throw new Error("Invalid or expired code. Please try again.");
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#F5F4F0] to-[#ECEAE7] dark:from-[#0F0F0F] dark:to-[#1A1A1A] p-4", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-md rounded-3xl bg-white dark:bg-[#1E1E1E] p-8 md:p-10 shadow-xl", children: [
    /* @__PURE__ */ jsxs("div", { className: "text-center mb-8", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-instrument-serif", children: "Welcome Back" }),
      /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0]", children: step === "EMAIL" ? "Sign in to continue your study journey" : `Enter the code sent to ${email}` })
    ] }),
    step === "EMAIL" ? /* @__PURE__ */ jsxs("form", { noValidate: true, onSubmit: handleSendOtp, className: "space-y-5", children: [
      /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white", children: "Email" }),
        /* @__PURE__ */ jsx("input", { required: true, name: "email", type: "email", value: email, onChange: (e) => setEmail(e.target.value), placeholder: "Enter your email", className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] focus:border-transparent" })
      ] }),
      error && /* @__PURE__ */ jsx("div", { className: "rounded-2xl bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-600 dark:text-red-400", children: error }),
      /* @__PURE__ */ jsx("button", { type: "submit", disabled: loading, className: "w-full rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] dark:bg-[#9D7DFF] dark:hover:bg-[#8B70F6] px-6 py-3 text-base font-semibold text-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#8B70F6] focus:ring-offset-2 disabled:opacity-50", children: loading ? "Sending Code..." : "Send Verification Code" })
    ] }) : /* @__PURE__ */ jsxs("form", { noValidate: true, onSubmit: handleVerifyOtp, className: "space-y-5", children: [
      /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white", children: "6-Digit Login Code" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            required: true,
            name: "otp",
            type: "text",
            maxLength: 6,
            value: otp,
            onChange: (e) => setOtp(e.target.value.replace(/[^0-9]/g, "")),
            placeholder: "------",
            className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] focus:border-transparent text-center tracking-[1em] text-lg font-bold"
          }
        )
      ] }),
      error && /* @__PURE__ */ jsx("div", { className: "rounded-2xl bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-600 dark:text-red-400", children: error }),
      /* @__PURE__ */ jsx("button", { type: "submit", disabled: loading || otp.length !== 6, className: "w-full rounded-2xl bg-[#4ECDC4] hover:bg-[#3EBCB4] px-6 py-3 text-base font-semibold text-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#3EBCB4] focus:ring-offset-2 disabled:opacity-50", children: loading ? "Verifying..." : "Verify & Sign In" }),
      /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setStep("EMAIL"), disabled: loading, className: "w-full mt-2 text-sm text-[#8B70F6] hover:text-[#7A5FE8] dark:text-[#9D7DFF] dark:hover:text-[#8B70F6] font-medium disabled:opacity-50", children: "Back to Email" })
    ] }),
    step === "EMAIL" && /* @__PURE__ */ jsxs("p", { className: "text-center text-sm text-[#6F6E6B] dark:text-[#B0B0B0] mt-5", children: [
      "Don't have an account?",
      " ",
      /* @__PURE__ */ jsx("a", { href: "/account/signup", className: "text-[#8B70F6] hover:text-[#7A5FE8] dark:text-[#9D7DFF] dark:hover:text-[#8B70F6] font-medium", children: "Sign up" })
    ] })
  ] }) });
}
const page$9 = withComponentProps(function WrappedPage3(props) {
  return /* @__PURE__ */ jsx(RootLayout, {
    children: /* @__PURE__ */ jsx(SignInPage, {
      ...props
    })
  });
});
const route3 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: page$9
}, Symbol.toStringTag, { value: "Module" }));
function SignUpPage() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const {
    signUpWithCredentials
  } = useAuth();
  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    if (!email || !password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }
    try {
      await signUpWithCredentials({
        email,
        password,
        name,
        callbackUrl: "/onboarding",
        redirect: true
      });
    } catch (err) {
      setError("Could not create account. Email may already be in use.");
      setLoading(false);
    }
  };
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-[#F5F4F0] to-[#ECEAE7] dark:from-[#0F0F0F] dark:to-[#1A1A1A] p-4", children: /* @__PURE__ */ jsxs("form", { noValidate: true, onSubmit, className: "w-full max-w-md rounded-3xl bg-white dark:bg-[#1E1E1E] p-8 md:p-10 shadow-xl", children: [
    /* @__PURE__ */ jsxs("div", { className: "text-center mb-8", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-instrument-serif", children: "Get Started" }),
      /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Create your account to start planning" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "space-y-5", children: [
      /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white", children: "Name" }),
        /* @__PURE__ */ jsx("input", { name: "name", type: "text", value: name, onChange: (e) => setName(e.target.value), placeholder: "Enter your name", className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] focus:border-transparent" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white", children: "Email" }),
        /* @__PURE__ */ jsx("input", { required: true, name: "email", type: "email", value: email, onChange: (e) => setEmail(e.target.value), placeholder: "Enter your email", className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] focus:border-transparent" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white", children: "Password" }),
        /* @__PURE__ */ jsx("input", { required: true, name: "password", type: "password", value: password, onChange: (e) => setPassword(e.target.value), className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] focus:border-transparent", placeholder: "Create a password (min 6 characters)" })
      ] }),
      error && /* @__PURE__ */ jsx("div", { className: "rounded-2xl bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-600 dark:text-red-400", children: error }),
      /* @__PURE__ */ jsx("button", { type: "submit", disabled: loading, className: "w-full rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] dark:bg-[#9D7DFF] dark:hover:bg-[#8B70F6] px-6 py-3 text-base font-semibold text-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#8B70F6] focus:ring-offset-2 disabled:opacity-50", children: loading ? "Creating account..." : "Sign Up" }),
      /* @__PURE__ */ jsxs("p", { className: "text-center text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: [
        "Already have an account?",
        " ",
        /* @__PURE__ */ jsx("a", { href: "/account/signin", className: "text-[#8B70F6] hover:text-[#7A5FE8] dark:text-[#9D7DFF] dark:hover:text-[#8B70F6] font-medium", children: "Sign in" })
      ] })
    ] })
  ] }) });
}
const page$8 = withComponentProps(function WrappedPage4(props) {
  return /* @__PURE__ */ jsx(RootLayout, {
    children: /* @__PURE__ */ jsx(SignUpPage, {
      ...props
    })
  });
});
const route4 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: page$8
}, Symbol.toStringTag, { value: "Module" }));
function Sidebar() {
  var _a, _b, _c, _d;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const {
    data: user
  } = useUser();
  const navigation = [{
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard
  }, {
    name: "Subjects",
    href: "/subjects",
    icon: BookOpen
  }, {
    name: "Tasks",
    href: "/tasks",
    icon: CheckSquare
  }, {
    name: "Analytics",
    href: "/analytics",
    icon: BarChart3
  }, {
    name: "AI Chat",
    href: "/chat",
    icon: MessageSquare
  }, {
    name: "Pomodoro",
    href: "/pomodoro",
    icon: Timer
  }];
  const getCurrentPath = () => {
    if (typeof window !== "undefined") {
      return window.location.pathname;
    }
    return "";
  };
  const isActive = (href) => getCurrentPath() === href;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("button", { onClick: () => setIsMobileMenuOpen(!isMobileMenuOpen), className: "lg:hidden fixed top-4 left-4 z-50 p-2 rounded-2xl bg-white dark:bg-[#1E1E1E] border border-[#E0E0E0] dark:border-[#404040] shadow-lg", children: isMobileMenuOpen ? /* @__PURE__ */ jsx(X, { size: 24 }) : /* @__PURE__ */ jsx(Menu, { size: 24 }) }),
    /* @__PURE__ */ jsxs("aside", { className: `fixed lg:sticky top-0 left-0 h-screen w-64 bg-white dark:bg-[#1E1E1E] border-r border-[#E0E0E0] dark:border-[#404040] flex flex-col transition-transform duration-300 z-40 ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`, children: [
      /* @__PURE__ */ jsxs("div", { className: "p-6 border-b border-[#E0E0E0] dark:border-[#404040]", children: [
        /* @__PURE__ */ jsx("h1", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white font-instrument-serif", children: "CogniX" }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0] mt-1", children: "Think smart think big" })
      ] }),
      /* @__PURE__ */ jsx("nav", { className: "flex-1 p-4 overflow-y-auto", children: /* @__PURE__ */ jsx("div", { className: "space-y-1", children: navigation.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return /* @__PURE__ */ jsxs("a", { href: item.href, className: `flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-150 ${active ? "bg-[#8B70F6] text-white" : "text-[#6F6E6B] dark:text-[#B0B0B0] hover:bg-[#F5F4F0] dark:hover:bg-[#262626]"}`, children: [
          /* @__PURE__ */ jsx(Icon, { size: 20 }),
          /* @__PURE__ */ jsx("span", { className: "font-medium", children: item.name })
        ] }, item.name);
      }) }) }),
      /* @__PURE__ */ jsxs("div", { className: "p-4 border-t border-[#E0E0E0] dark:border-[#404040]", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-3", children: [
          /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-full bg-[#8B70F6] flex items-center justify-center text-white font-semibold", children: ((_b = (_a = user == null ? void 0 : user.name) == null ? void 0 : _a[0]) == null ? void 0 : _b.toUpperCase()) || ((_d = (_c = user == null ? void 0 : user.email) == null ? void 0 : _c[0]) == null ? void 0 : _d.toUpperCase()) || "U" }),
          /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
            /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-[#0D0D0D] dark:text-white truncate", children: (user == null ? void 0 : user.name) || "User" }),
            /* @__PURE__ */ jsx("p", { className: "text-xs text-[#6F6E6B] dark:text-[#B0B0B0] truncate", children: user == null ? void 0 : user.email })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-1", children: [
          /* @__PURE__ */ jsxs("a", { href: "/settings", className: "flex items-center gap-3 px-4 py-2 rounded-2xl text-[#6F6E6B] dark:text-[#B0B0B0] hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-all duration-150", children: [
            /* @__PURE__ */ jsx(Settings, { size: 18 }),
            /* @__PURE__ */ jsx("span", { className: "text-sm font-medium", children: "Settings" })
          ] }),
          /* @__PURE__ */ jsxs("a", { href: "/account/logout", className: "flex items-center gap-3 px-4 py-2 rounded-2xl text-[#6F6E6B] dark:text-[#B0B0B0] hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-all duration-150", children: [
            /* @__PURE__ */ jsx(LogOut, { size: 18 }),
            /* @__PURE__ */ jsx("span", { className: "text-sm font-medium", children: "Sign Out" })
          ] })
        ] })
      ] })
    ] }),
    isMobileMenuOpen && /* @__PURE__ */ jsx("div", { className: "lg:hidden fixed inset-0 bg-black/50 z-30", onClick: () => setIsMobileMenuOpen(false) })
  ] });
}
function DashboardLayout({
  children
}) {
  const {
    data: user,
    loading
  } = useUser();
  useEffect(() => {
    if (!loading && !user) {
      if (typeof window !== "undefined") {
        window.location.href = "/account/signin?callbackUrl=" + window.location.pathname;
      }
    }
  }, [user, loading]);
  if (loading) {
    return /* @__PURE__ */ jsx("div", { className: "min-h-screen flex items-center justify-center bg-[#F5F4F0] dark:bg-[#0F0F0F]", children: /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
      /* @__PURE__ */ jsx("div", { className: "w-16 h-16 border-4 border-[#8B70F6] border-t-transparent rounded-full animate-spin mx-auto mb-4" }),
      /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Loading..." })
    ] }) });
  }
  if (!user) {
    return null;
  }
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen flex bg-[#F5F4F0] dark:bg-[#0F0F0F]", children: [
    /* @__PURE__ */ jsx(Sidebar, {}),
    /* @__PURE__ */ jsx("main", { className: "flex-1 overflow-y-auto", children: /* @__PURE__ */ jsx("div", { className: "p-6 lg:p-8", children }) })
  ] });
}
function AnalyticsPage() {
  var _a;
  const {
    data: analyticsData,
    isLoading,
    error
  } = useQuery({
    queryKey: ["analytics"],
    queryFn: async () => {
      const response = await fetch("/api/analytics");
      if (!response.ok) throw new Error("Failed to fetch analytics");
      return response.json();
    }
  });
  useEffect(() => {
    if (error) {
      toast.error("Failed to load analytics data");
    }
  }, [error]);
  const taskStats = analyticsData == null ? void 0 : analyticsData.taskStats;
  const studyHoursBySubject = (analyticsData == null ? void 0 : analyticsData.studyHoursBySubject) || [];
  const weeklyActivity = (analyticsData == null ? void 0 : analyticsData.weeklyActivity) || [];
  const monthlyActivity = (analyticsData == null ? void 0 : analyticsData.monthlyActivity) || [];
  const studyStreak = (analyticsData == null ? void 0 : analyticsData.studyStreak) || {
    current: 0,
    longest: 0
  };
  const totalStudyTime = ((_a = analyticsData == null ? void 0 : analyticsData.totalStudyTime) == null ? void 0 : _a.total_minutes) || 0;
  const weeklyChartData = processWeeklyData$1(weeklyActivity);
  const completionChartData = processCompletionData(taskStats);
  const subjectChartData = processSubjectData(studyHoursBySubject);
  const heatmapData = processHeatmapData(monthlyActivity);
  const hasData = totalStudyTime > 0 || ((taskStats == null ? void 0 : taskStats.total_tasks) || 0) > 0;
  return /* @__PURE__ */ jsx(DashboardLayout, { children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto", children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-8", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-libre-caslon", children: "Analytics" }),
      /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Track your study progress and productivity insights" })
    ] }),
    isLoading ? /* @__PURE__ */ jsx(LoadingSkeleton, {}) : !hasData ? /* @__PURE__ */ jsx(EmptyState, {}) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8", children: [
        /* @__PURE__ */ jsx(StatCard, { icon: /* @__PURE__ */ jsx(Clock, { size: 24 }), label: "Total Study Time", value: formatMinutes(totalStudyTime), color: "#8B70F6" }),
        /* @__PURE__ */ jsx(StatCard, { icon: /* @__PURE__ */ jsx(Target, { size: 24 }), label: "Tasks Completed", value: `${(taskStats == null ? void 0 : taskStats.completed_tasks) || 0}/${(taskStats == null ? void 0 : taskStats.total_tasks) || 0}`, color: "#4ECDC4" }),
        /* @__PURE__ */ jsx(StatCard, { icon: /* @__PURE__ */ jsx(Flame, { size: 24 }), label: "Current Streak", value: `${studyStreak.current} days`, color: "#FF6B6B" }),
        /* @__PURE__ */ jsx(StatCard, { icon: /* @__PURE__ */ jsx(Award, { size: 24 }), label: "Longest Streak", value: `${studyStreak.longest} days`, color: "#FFA07A" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8", children: [
        /* @__PURE__ */ jsx(ChartCard, { title: "Weekly Study Hours", icon: /* @__PURE__ */ jsx(BarChart3, { size: 20 }), description: "Last 7 days of study activity", children: /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: 300, children: /* @__PURE__ */ jsxs(BarChart, { data: weeklyChartData, children: [
          /* @__PURE__ */ jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#E0E0E0" }),
          /* @__PURE__ */ jsx(XAxis, { dataKey: "day", stroke: "#6F6E6B", style: {
            fontSize: "12px"
          } }),
          /* @__PURE__ */ jsx(YAxis, { stroke: "#6F6E6B", style: {
            fontSize: "12px"
          }, label: {
            value: "Hours",
            angle: -90,
            position: "insideLeft"
          } }),
          /* @__PURE__ */ jsx(Tooltip, { contentStyle: {
            backgroundColor: "#fff",
            border: "1px solid #E0E0E0",
            borderRadius: "12px",
            fontSize: "14px"
          }, formatter: (value) => [`${value.toFixed(1)} hours`, "Study Time"] }),
          /* @__PURE__ */ jsx(Bar, { dataKey: "hours", fill: "#8B70F6", radius: [8, 8, 0, 0], animationDuration: 1e3 })
        ] }) }) }),
        /* @__PURE__ */ jsx(ChartCard, { title: "Task Completion Rate", icon: /* @__PURE__ */ jsx(PieChart$1, { size: 20 }), description: "Task status distribution", children: /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: 300, children: /* @__PURE__ */ jsxs(PieChart, { children: [
          /* @__PURE__ */ jsx(Pie, { data: completionChartData, cx: "50%", cy: "50%", labelLine: false, label: renderCustomLabel, outerRadius: 100, fill: "#8884d8", dataKey: "value", animationDuration: 1e3, children: completionChartData.map((entry2, index) => /* @__PURE__ */ jsx(Cell, { fill: entry2.color }, `cell-${index}`)) }),
          /* @__PURE__ */ jsx(Tooltip, { contentStyle: {
            backgroundColor: "#fff",
            border: "1px solid #E0E0E0",
            borderRadius: "12px",
            fontSize: "14px"
          } }),
          /* @__PURE__ */ jsx(Legend, { verticalAlign: "bottom", height: 36, formatter: (value) => /* @__PURE__ */ jsx("span", { style: {
            fontSize: "14px"
          }, children: value }) })
        ] }) }) }),
        /* @__PURE__ */ jsx(ChartCard, { title: "Study Time by Subject", icon: /* @__PURE__ */ jsx(BarChart3, { size: 20 }), description: "Hours distributed across subjects", children: /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: 300, children: /* @__PURE__ */ jsxs(BarChart, { data: subjectChartData, layout: "vertical", children: [
          /* @__PURE__ */ jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#E0E0E0" }),
          /* @__PURE__ */ jsx(XAxis, { type: "number", stroke: "#6F6E6B", style: {
            fontSize: "12px"
          } }),
          /* @__PURE__ */ jsx(YAxis, { dataKey: "name", type: "category", stroke: "#6F6E6B", style: {
            fontSize: "12px"
          }, width: 100 }),
          /* @__PURE__ */ jsx(Tooltip, { contentStyle: {
            backgroundColor: "#fff",
            border: "1px solid #E0E0E0",
            borderRadius: "12px",
            fontSize: "14px"
          }, formatter: (value) => [`${value.toFixed(1)} hours`, "Study Time"] }),
          /* @__PURE__ */ jsx(Bar, { dataKey: "hours", radius: [0, 8, 8, 0], animationDuration: 1e3, children: subjectChartData.map((entry2, index) => /* @__PURE__ */ jsx(Cell, { fill: entry2.color }, `cell-${index}`)) })
        ] }) }) }),
        /* @__PURE__ */ jsx(ChartCard, { title: "Study Streak Tracker", icon: /* @__PURE__ */ jsx(Flame, { size: 20 }), description: "Your consistency journey", children: /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center h-[300px]", children: /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-8 mb-8", children: [
            /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
              /* @__PURE__ */ jsx("div", { className: "w-32 h-32 rounded-full bg-gradient-to-br from-[#8B70F6] to-[#6B50D6] flex items-center justify-center mb-4 shadow-lg", children: /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("div", { className: "text-4xl font-bold text-white", children: studyStreak.current }),
                /* @__PURE__ */ jsx("div", { className: "text-xs text-white/80 uppercase tracking-wide", children: "days" })
              ] }) }),
              /* @__PURE__ */ jsx("div", { className: "font-medium text-[#0D0D0D] dark:text-white mb-1", children: "Current Streak" }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-1 text-[#8B70F6]", children: [
                /* @__PURE__ */ jsx(Flame, { size: 16 }),
                /* @__PURE__ */ jsx("span", { className: "text-sm", children: "Keep it going!" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
              /* @__PURE__ */ jsx("div", { className: "w-32 h-32 rounded-full bg-gradient-to-br from-[#FFA07A] to-[#FF8C5A] flex items-center justify-center mb-4 shadow-lg", children: /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("div", { className: "text-4xl font-bold text-white", children: studyStreak.longest }),
                /* @__PURE__ */ jsx("div", { className: "text-xs text-white/80 uppercase tracking-wide", children: "days" })
              ] }) }),
              /* @__PURE__ */ jsx("div", { className: "font-medium text-[#0D0D0D] dark:text-white mb-1", children: "Longest Streak" }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-1 text-[#FFA07A]", children: [
                /* @__PURE__ */ jsx(Award, { size: 16 }),
                /* @__PURE__ */ jsx("span", { className: "text-sm", children: "Personal best" })
              ] })
            ] })
          ] }),
          studyStreak.current === 0 && /* @__PURE__ */ jsx("div", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0] max-w-md mx-auto", children: "Complete a study session today to start your streak!" })
        ] }) }) })
      ] }),
      /* @__PURE__ */ jsx(ChartCard, { title: "1-Year Activity Heatmap", icon: /* @__PURE__ */ jsx(Calendar, { size: 20 }), description: "Your daily study intensity over the past year", children: /* @__PURE__ */ jsx("div", { className: "py-6", children: /* @__PURE__ */ jsx(HeatmapCalendar, { data: heatmapData }) }) })
    ] })
  ] }) });
}
function StatCard({
  icon,
  label,
  value,
  color
}) {
  return /* @__PURE__ */ jsx("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4", children: [
    /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-2xl flex items-center justify-center", style: {
      backgroundColor: `${color}15`
    }, children: /* @__PURE__ */ jsx("div", { style: {
      color
    }, children: icon }) }),
    /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("div", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white mb-1", children: value }),
      /* @__PURE__ */ jsx("div", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: label })
    ] })
  ] }) });
}
function ChartCard({
  title,
  icon,
  description,
  children
}) {
  return /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
      /* @__PURE__ */ jsx("div", { className: "text-[#8B70F6]", children: icon }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-[#0D0D0D] dark:text-white", children: title }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: description })
      ] })
    ] }),
    children
  ] });
}
function HeatmapCalendar({
  data
}) {
  const getIntensityColor = (minutes) => {
    if (minutes === 0) return "var(--heatmap-bg, #ebedf0)";
    if (minutes < 30) return "#9be9a8";
    if (minutes < 60) return "#40c463";
    if (minutes < 120) return "#30a14e";
    return "#216e39";
  };
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric"
    });
  };
  const totalActiveDays = data.filter((d) => !d.emptyPlaceholder && d.minutes > 0).length;
  let currentStreak = 0;
  let maxStreak = 0;
  data.forEach((d) => {
    if (!d.emptyPlaceholder) {
      if (d.minutes > 0) {
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }
  });
  const columns = [];
  let currentColumn = [];
  data.forEach((day, i) => {
    currentColumn.push(day);
    if (currentColumn.length === 7) {
      columns.push(currentColumn);
      currentColumn = [];
    }
  });
  if (currentColumn.length > 0) columns.push(currentColumn);
  const monthGroups = [];
  let currentMonthGroup = {
    month: "",
    columns: []
  };
  columns.forEach((col) => {
    const validDay = col.find((d) => !d.emptyPlaceholder);
    if (!validDay) {
      currentMonthGroup.columns.push(col);
      return;
    }
    const dateStr = validDay.date;
    const month = new Date(dateStr).toLocaleString("en-US", {
      month: "short"
    });
    if (currentMonthGroup.month !== month) {
      if (currentMonthGroup.columns.length > 0) {
        monthGroups.push(currentMonthGroup);
      }
      currentMonthGroup = {
        month,
        columns: [col]
      };
    } else {
      currentMonthGroup.columns.push(col);
    }
  });
  if (currentMonthGroup.columns.length > 0) monthGroups.push(currentMonthGroup);
  return /* @__PURE__ */ jsxs("div", { className: "flex flex-col pb-6 w-full", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center mb-6 px-8 text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: [
      /* @__PURE__ */ jsxs("div", { className: "text-[#0D0D0D] dark:text-white font-medium", children: [
        totalActiveDays,
        " study ",
        totalActiveDays === 1 ? "day" : "days",
        " in the past one year"
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex gap-4", children: [
        /* @__PURE__ */ jsxs("span", { children: [
          "Total active days: ",
          /* @__PURE__ */ jsx("strong", { className: "text-[#0D0D0D] dark:text-white font-semibold", children: totalActiveDays })
        ] }),
        /* @__PURE__ */ jsxs("span", { children: [
          "Max streak: ",
          /* @__PURE__ */ jsx("strong", { className: "text-[#0D0D0D] dark:text-white font-semibold", children: maxStreak })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "overflow-x-auto", children: [
      /* @__PURE__ */ jsx("div", { className: "flex gap-2 justify-center min-w-max px-8", children: /* @__PURE__ */ jsx("div", { className: "flex gap-3", children: monthGroups.map((group, groupIdx) => /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-2", children: [
        /* @__PURE__ */ jsx("div", { className: "flex gap-1", children: group.columns.map((col, colIdx) => /* @__PURE__ */ jsx("div", { className: "flex flex-col gap-1 mt-1", children: col.map((day, rowIndex) => {
          if (day.emptyPlaceholder) {
            return /* @__PURE__ */ jsx("div", { className: "w-3 h-3 rounded-[2px] bg-transparent pointer-events-none" }, `empty-${rowIndex}`);
          }
          return /* @__PURE__ */ jsxs("div", { className: "group relative", children: [
            /* @__PURE__ */ jsx("div", { className: "w-3 h-3 rounded-[2px] transition-all cursor-pointer hover:ring-1 hover:ring-black dark:hover:ring-white dark:bg-[#262626]", style: {
              backgroundColor: day.minutes > 0 ? getIntensityColor(day.minutes) : void 0
            }, children: /* @__PURE__ */ jsx("div", { className: `w-full h-full rounded-[2px] ${day.minutes === 0 ? "bg-[#ebedf0] dark:bg-[#2d333b]" : ""}` }) }),
            /* @__PURE__ */ jsxs("div", { className: "absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-2 bg-[#0D0D0D] text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20 font-medium tracking-wide shadow-xl min-w-max", children: [
              /* @__PURE__ */ jsx("div", { className: "text-white", children: day.minutes === 0 ? "No study activity" : formatMinutes(day.minutes) }),
              /* @__PURE__ */ jsx("div", { className: "text-[#B0B0B0] text-center mt-1", children: formatDate(day.date) }),
              /* @__PURE__ */ jsx("div", { className: "absolute bottom-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-[#0D0D0D]" })
            ] })
          ] }, rowIndex);
        }) }, colIdx)) }),
        group.month && /* @__PURE__ */ jsx("div", { className: "text-xs text-[#6F6E6B] dark:text-[#B0B0B0] text-center mt-1", children: group.month })
      ] }, groupIdx)) }) }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-end gap-2 mt-6 text-xs text-[#6F6E6B] dark:text-[#B0B0B0] px-8", children: [
        /* @__PURE__ */ jsx("span", { children: "Less" }),
        /* @__PURE__ */ jsxs("div", { className: "flex gap-1", children: [
          /* @__PURE__ */ jsx("div", { className: "w-3 h-3 rounded-[2px] bg-[#ebedf0] dark:bg-[#2d333b]", title: "0 minutes" }),
          [30, 60, 120, 180].map((minutes, index) => /* @__PURE__ */ jsx("div", { className: "w-3 h-3 rounded-[2px]", style: {
            backgroundColor: getIntensityColor(minutes)
          }, title: `>= ${minutes} minutes` }, index))
        ] }),
        /* @__PURE__ */ jsx("span", { children: "More" })
      ] })
    ] })
  ] });
}
function LoadingSkeleton() {
  return /* @__PURE__ */ jsxs("div", { className: "space-y-8", children: [
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6", children: [1, 2, 3, 4].map((i) => /* @__PURE__ */ jsx("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4", children: [
      /* @__PURE__ */ jsx("div", { className: "w-12 h-12 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl" }),
      /* @__PURE__ */ jsxs("div", { className: "flex-1", children: [
        /* @__PURE__ */ jsx("div", { className: "h-6 bg-[#F5F4F0] dark:bg-[#262626] rounded-xl w-20 mb-2" }),
        /* @__PURE__ */ jsx("div", { className: "h-4 bg-[#F5F4F0] dark:bg-[#262626] rounded-xl w-24" })
      ] })
    ] }) }, i)) }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6", children: [1, 2, 3, 4].map((i) => /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]", children: [
      /* @__PURE__ */ jsx("div", { className: "h-6 bg-[#F5F4F0] dark:bg-[#262626] rounded-xl w-48 mb-2" }),
      /* @__PURE__ */ jsx("div", { className: "h-4 bg-[#F5F4F0] dark:bg-[#262626] rounded-xl w-64 mb-6" }),
      /* @__PURE__ */ jsx("div", { className: "h-64 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl" })
    ] }, i)) })
  ] });
}
function EmptyState() {
  return /* @__PURE__ */ jsxs("div", { className: "text-center py-20", children: [
    /* @__PURE__ */ jsx("div", { className: "w-24 h-24 bg-[#8B70F6]/10 rounded-full flex items-center justify-center mx-auto mb-6", children: /* @__PURE__ */ jsx(TrendingUp, { size: 48, className: "text-[#8B70F6]" }) }),
    /* @__PURE__ */ jsx("h3", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white mb-2", children: "No analytics data yet" }),
    /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0] mb-8 max-w-md mx-auto", children: "Start completing study sessions and tasks to see your productivity insights and progress tracking." })
  ] });
}
function formatMinutes(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) {
    return `${mins}m`;
  } else if (mins === 0) {
    return `${hours}h`;
  } else {
    return `${hours}h ${mins}m`;
  }
}
function processWeeklyData$1(weeklyActivity) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const today = /* @__PURE__ */ new Date();
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const dateStr = date.toISOString().split("T")[0];
    const activityData = weeklyActivity.find((a) => {
      const activityDate = new Date(a.date);
      return activityDate.toISOString().split("T")[0] === dateStr;
    });
    last7Days.push({
      day: days[date.getDay()],
      date: dateStr,
      hours: activityData ? Number(activityData.total_minutes) / 60 : 0
    });
  }
  return last7Days;
}
function processCompletionData(taskStats) {
  if (!taskStats) return [];
  const completedCount = Number(taskStats.completed_tasks) || 0;
  const pendingCount = (Number(taskStats.todo_tasks) || 0) + (Number(taskStats.in_progress_tasks) || 0);
  const overdueCount = Number(taskStats.overdue_tasks) || 0;
  const data = [];
  if (completedCount > 0) {
    data.push({
      name: "Completed",
      value: completedCount,
      color: "#4ECDC4"
    });
  }
  if (pendingCount > 0) {
    data.push({
      name: "Pending",
      value: pendingCount,
      color: "#8B70F6"
    });
  }
  if (overdueCount > 0) {
    data.push({
      name: "Overdue",
      value: overdueCount,
      color: "#FF6B6B"
    });
  }
  return data.length > 0 ? data : [{
    name: "No tasks",
    value: 1,
    color: "#E0E0E0"
  }];
}
function processSubjectData(studyHoursBySubject) {
  return studyHoursBySubject.filter((subject) => Number(subject.total_minutes) > 0).slice(0, 6).map((subject) => ({
    name: subject.subject_name,
    hours: Number(subject.total_minutes) / 60,
    color: subject.subject_color || "#8B70F6"
  }));
}
function processHeatmapData(monthlyActivity) {
  const chartDays = [];
  const today = /* @__PURE__ */ new Date();
  const startDate = new Date(today);
  startDate.setFullYear(today.getFullYear() - 1);
  startDate.setHours(0, 0, 0, 0);
  const timeDiff = today.getTime() - startDate.getTime();
  const daysDiff = Math.floor(timeDiff / (1e3 * 3600 * 24));
  const startDayOfWeek = startDate.getDay();
  for (let i = 0; i < startDayOfWeek; i++) {
    chartDays.push({
      emptyPlaceholder: true
    });
  }
  for (let i = daysDiff; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const dateStr = date.toLocaleDateString("sv-SE");
    const activityData = monthlyActivity.find((a) => {
      const activityDate = new Date(a.date);
      return activityDate.toLocaleDateString("sv-SE") === dateStr;
    });
    chartDays.push({
      date: dateStr,
      minutes: activityData ? Number(activityData.total_minutes) : 0
    });
  }
  return chartDays;
}
function renderCustomLabel({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent
}) {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  if (percent < 0.05) return null;
  return /* @__PURE__ */ jsx("text", { x, y, fill: "white", textAnchor: x > cx ? "start" : "end", dominantBaseline: "central", className: "font-bold text-sm", children: `${(percent * 100).toFixed(0)}%` });
}
const page$7 = withComponentProps(function WrappedPage5(props) {
  return /* @__PURE__ */ jsx(RootLayout, {
    children: /* @__PURE__ */ jsx(AnalyticsPage, {
      ...props
    })
  });
});
const route5 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: page$7
}, Symbol.toStringTag, { value: "Module" }));
function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isFetchingHistory, setIsFetchingHistory] = useState(true);
  const messagesEndRef = useRef(null);
  const [showClearModal, setShowClearModal] = useState(false);
  const scrollToBottom = () => {
    var _a;
    (_a = messagesEndRef.current) == null ? void 0 : _a.scrollIntoView({
      behavior: "smooth"
    });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  useEffect(() => {
    async function loadHistory() {
      try {
        const res = await fetch("/api/chat");
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages || []);
        } else {
          toast.error("Failed to load chat history");
        }
      } catch (e) {
        toast.error("Network error loading history");
      } finally {
        setIsFetchingHistory(false);
      }
    }
    loadHistory();
  }, []);
  const handleClearHistory = async () => {
    setShowClearModal(false);
    setIsClearing(true);
    try {
      const res = await fetch("/api/chat/history", {
        method: "DELETE"
      });
      if (res.ok) {
        setMessages([]);
        toast.success("Chat history cleared");
      } else {
        toast.error("Failed to clear history");
      }
    } catch (e) {
      toast.error("Network error clearing history");
    } finally {
      setIsClearing(false);
    }
  };
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;
    const userMessage = input.trim();
    setInput("");
    const newMessage = {
      role: "user",
      message: userMessage,
      id: Date.now()
    };
    setMessages((prev) => [...prev, newMessage]);
    setIsLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userMessage
        })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        toast.error(errorData.error || "Failed to communicate with AI");
        setIsLoading(false);
        return;
      }
      setMessages((prev) => [...prev, {
        role: "assistant",
        message: "",
        id: "streaming"
      }]);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let streamedResponse = "";
      while (!done) {
        const {
          value,
          done: readerDone
        } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, {
            stream: true
          });
          try {
            const textMatches = Array.from(chunk.matchAll(/"text":\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g));
            if (textMatches.length > 0) {
              const extractedText = textMatches.map((m) => m[1].replace(/\\n/g, "\n").replace(/\\"/g, '"')).join("");
              streamedResponse += extractedText;
              setMessages((prev) => {
                const newMessages = [...prev];
                const targetIndex = newMessages.findIndex((m) => m.id === "streaming");
                if (targetIndex !== -1) {
                  newMessages[targetIndex] = {
                    ...newMessages[targetIndex],
                    message: streamedResponse
                  };
                }
                return newMessages;
              });
            }
          } catch (e2) {
            console.error("Stream parse error during chunk append", e2);
          }
        }
      }
      setMessages((prev) => {
        const newMessages = [...prev];
        const targetIndex = newMessages.findIndex((m) => m.id === "streaming");
        if (targetIndex !== -1) {
          newMessages[targetIndex] = {
            ...newMessages[targetIndex],
            id: Date.now()
          };
        }
        return newMessages;
      });
    } catch (error) {
      console.error("Chat error:", error);
      toast.error("Network error while communicating with AI");
      setMessages((prev) => prev.filter((m) => m.id !== "streaming"));
    } finally {
      setIsLoading(false);
    }
  };
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };
  return /* @__PURE__ */ jsx(DashboardLayout, { children: /* @__PURE__ */ jsxs("div", { className: "max-w-4xl mx-auto h-[calc(100vh-2rem)] flex flex-col bg-white dark:bg-[#1E1E1E] rounded-2xl shadow-sm border border-[#E0E0E0] dark:border-[#404040] overflow-hidden", children: [
    /* @__PURE__ */ jsxs("div", { className: "px-6 py-4 border-b border-[#E0E0E0] dark:border-[#404040] flex justify-between items-center bg-white dark:bg-[#1E1E1E] z-10", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs("h1", { className: "text-xl font-bold text-[#0D0D0D] dark:text-white flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(Bot, { className: "text-[#8B70F6]", size: 24 }),
          "AI Study Assistant"
        ] }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Ask questions or get help with your subjects" })
      ] }),
      /* @__PURE__ */ jsx("button", { onClick: () => setShowClearModal(true), disabled: messages.length === 0 || isFetchingHistory, className: "p-2 text-[#6F6E6B] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed", title: "Clear Chat History", children: /* @__PURE__ */ jsx(Trash2, { size: 20 }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 overflow-y-auto p-6 space-y-6", children: [
      isFetchingHistory ? /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center h-full text-[#6F6E6B] dark:text-[#B0B0B0]", children: [
        /* @__PURE__ */ jsx(Loader2, { className: "animate-spin mb-4", size: 32 }),
        /* @__PURE__ */ jsx("p", { children: "Loading your conversation..." })
      ] }) : messages.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto", children: [
        /* @__PURE__ */ jsx("div", { className: "w-16 h-16 bg-[#F5F4F0] dark:bg-[#262626] rounded-full flex items-center justify-center mb-4", children: /* @__PURE__ */ jsx(Bot, { size: 32, className: "text-[#8B70F6]" }) }),
        /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold text-[#0D0D0D] dark:text-white mb-2", children: "How can I help you study today?" }),
        /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0] text-sm leading-relaxed", children: "I can explain complex topics, help organize your study plan, or test your knowledge on specific subjects." })
      ] }) : messages.map((msg, idx) => /* @__PURE__ */ jsxs("div", { className: `flex gap-4 ${msg.role === "assistant" ? "justify-start" : "justify-end"}`, children: [
        msg.role === "assistant" && /* @__PURE__ */ jsx("div", { className: "w-8 h-8 rounded-full bg-[#8B70F6] flex items-center justify-center flex-shrink-0 mt-1", children: /* @__PURE__ */ jsx(Bot, { size: 18, className: "text-white" }) }),
        /* @__PURE__ */ jsx("div", { className: `max-w-[80%] rounded-2xl px-5 py-3.5 prose prose-sm dark:prose-invert ${msg.role === "assistant" ? "bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white border border-[#E0E0E0] dark:border-[#404040]" : "bg-[#8B70F6] text-white"}`, children: msg.id === "streaming" && msg.message === "" ? /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1.5 h-5", children: [
          /* @__PURE__ */ jsx("span", { className: "w-1.5 h-1.5 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" }),
          /* @__PURE__ */ jsx("span", { className: "w-1.5 h-1.5 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce", style: {
            animationDelay: "0.2s"
          } }),
          /* @__PURE__ */ jsx("span", { className: "w-1.5 h-1.5 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce", style: {
            animationDelay: "0.4s"
          } })
        ] }) : /* @__PURE__ */ jsx(ReactMarkdown, { components: {
          p: ({
            node,
            ...props
          }) => /* @__PURE__ */ jsx("p", { className: "mb-2 last:mb-0 leading-relaxed", ...props }),
          ul: ({
            node,
            ...props
          }) => /* @__PURE__ */ jsx("ul", { className: "list-disc pl-4 mb-2", ...props }),
          ol: ({
            node,
            ...props
          }) => /* @__PURE__ */ jsx("ol", { className: "list-decimal pl-4 mb-2", ...props }),
          code: ({
            node,
            inline,
            ...props
          }) => inline ? /* @__PURE__ */ jsx("code", { className: "bg-black/10 dark:bg-white/10 px-1 py-0.5 rounded text-sm font-mono", ...props }) : /* @__PURE__ */ jsx("pre", { className: "bg-[#1E1E1E] text-white p-3 rounded-xl overflow-x-auto text-sm my-2", children: /* @__PURE__ */ jsx("code", { ...props }) })
        }, children: msg.message }) }),
        msg.role === "user" && /* @__PURE__ */ jsx("div", { className: "w-8 h-8 rounded-full bg-[#E0E0E0] dark:bg-[#404040] flex items-center justify-center flex-shrink-0 mt-1", children: /* @__PURE__ */ jsx(User, { size: 18, className: "text-[#6F6E6B] dark:text-[#B0B0B0]" }) })
      ] }, msg.id || idx)),
      /* @__PURE__ */ jsx("div", { ref: messagesEndRef })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "p-4 bg-white dark:bg-[#1E1E1E] border-t border-[#E0E0E0] dark:border-[#404040]", children: [
      /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, className: "relative max-w-3xl mx-auto flex items-end gap-2", children: [
        /* @__PURE__ */ jsx("textarea", { value: input, onChange: (e) => setInput(e.target.value), onKeyDown: handleKeyDown, placeholder: "Ask me anything about your studies...", className: "flex-1 max-h-32 min-h-[56px] resize-none bg-[#F5F4F0] dark:bg-[#262626] border border-[#E0E0E0] dark:border-[#404040] rounded-2xl px-5 py-4 text-[15px] text-[#0D0D0D] dark:text-white placeholder:text-[#6F6E6B]/70 dark:placeholder:text-[#B0B0B0]/70 focus:outline-none focus:ring-2 focus:ring-[#8B70F6]/50 transition-shadow", disabled: isLoading, rows: 1 }),
        /* @__PURE__ */ jsx("button", { type: "submit", disabled: !input.trim() || isLoading, className: "h-[56px] w-[56px] flex items-center justify-center bg-[#8B70F6] hover:bg-[#7A5CE6] text-white rounded-2xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0", children: isLoading ? /* @__PURE__ */ jsx(Loader2, { size: 24, className: "animate-spin" }) : /* @__PURE__ */ jsx(Send, { size: 24, className: "ml-1" }) })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "text-center text-xs text-[#6F6E6B] dark:text-[#B0B0B0] mt-3 pb-1", children: "AI responses may occasionally be inaccurate. Shift + Enter for a new line." })
    ] }),
    showClearModal && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-2xl max-w-sm w-full p-6 shadow-xl border border-[#E0E0E0] dark:border-[#404040]", children: [
      /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold text-[#0D0D0D] dark:text-white mb-2", children: "Clear History?" }),
      /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0] text-sm mb-6", children: "Are you sure you want to delete your entire chat conversation? This action cannot be undone." }),
      /* @__PURE__ */ jsxs("div", { className: "flex gap-3 justify-end", children: [
        /* @__PURE__ */ jsx("button", { onClick: () => setShowClearModal(false), className: "px-4 py-2 rounded-xl text-sm font-medium text-[#6F6E6B] hover:bg-[#F5F4F0] dark:hover:bg-[#262626]", children: "Cancel" }),
        /* @__PURE__ */ jsx("button", { onClick: handleClearHistory, disabled: isClearing, className: "px-4 py-2 rounded-xl text-sm font-medium bg-red-500 hover:bg-red-600 text-white flex items-center gap-2", children: isClearing ? /* @__PURE__ */ jsx(Loader2, { size: 16, className: "animate-spin" }) : "Delete" })
      ] })
    ] }) })
  ] }) });
}
const page$6 = withComponentProps(function WrappedPage6(props) {
  return /* @__PURE__ */ jsx(RootLayout, {
    children: /* @__PURE__ */ jsx(ChatPage, {
      ...props
    })
  });
});
const route6 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: page$6
}, Symbol.toStringTag, { value: "Module" }));
function StatsCard({
  title,
  value,
  icon: Icon,
  color = "#8B70F6",
  trend
}) {
  return /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between mb-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex-1", children: [
        /* @__PURE__ */ jsx("p", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0] mb-1", children: title }),
        /* @__PURE__ */ jsx("p", { className: "text-3xl font-bold text-[#0D0D0D] dark:text-white", children: value })
      ] }),
      Icon && /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-2xl flex items-center justify-center", style: {
        backgroundColor: color + "20"
      }, children: /* @__PURE__ */ jsx(Icon, { size: 24, style: {
        color
      } }) })
    ] }),
    trend && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsxs("span", { className: `text-sm font-medium ${trend > 0 ? "text-green-600" : "text-red-600"}`, children: [
        trend > 0 ? "+" : "",
        trend,
        "%"
      ] }),
      /* @__PURE__ */ jsx("span", { className: "text-xs text-[#6F6E6B] dark:text-[#B0B0B0]", children: "from last week" })
    ] })
  ] });
}
function DashboardPage() {
  var _a, _b, _c, _d;
  const {
    data: user
  } = useUser();
  const [stats, setStats] = useState(null);
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetchDashboardData();
  }, []);
  const fetchDashboardData = async () => {
    try {
      const [analyticsRes, tasksRes] = await Promise.all([fetch("/api/analytics"), fetch("/api/tasks")]);
      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setStats(analyticsData);
      }
      if (tasksRes.ok) {
        const tasksData = await tasksRes.json();
        const upcoming = tasksData.tasks.filter((task) => task.status !== "completed" && task.due_date).sort((a, b) => new Date(a.due_date) - new Date(b.due_date)).slice(0, 5);
        setUpcomingTasks(upcoming);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = /* @__PURE__ */ new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric"
      });
    }
  };
  return /* @__PURE__ */ jsx(DashboardLayout, { children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto", children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-8", children: [
      /* @__PURE__ */ jsxs("h1", { className: "text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-libre-caslon", children: [
        "Welcome back, ",
        (user == null ? void 0 : user.name) || "Student",
        "!"
      ] }),
      /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Here's your study progress overview" })
    ] }),
    loading ? /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8", children: [1, 2, 3, 4].map((i) => /* @__PURE__ */ jsx("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] h-32" }, i)) }) : /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8", children: [
      /* @__PURE__ */ jsx(StatsCard, { title: "Total Tasks", value: ((_a = stats == null ? void 0 : stats.taskStats) == null ? void 0 : _a.total_tasks) || 0, icon: CheckSquare, color: "#8B70F6" }),
      /* @__PURE__ */ jsx(StatsCard, { title: "Completed", value: ((_b = stats == null ? void 0 : stats.taskStats) == null ? void 0 : _b.completed_tasks) || 0, icon: Target, color: "#4ECDC4" }),
      /* @__PURE__ */ jsx(StatsCard, { title: "Study Hours", value: Math.floor((((_c = stats == null ? void 0 : stats.totalStudyTime) == null ? void 0 : _c.total_minutes) || 0) / 60), icon: Clock, color: "#FF6B6B" }),
      /* @__PURE__ */ jsx(StatsCard, { title: "This Week", value: ((_d = stats == null ? void 0 : stats.weeklyActivity) == null ? void 0 : _d.length) || 0, icon: TrendingUp, color: "#FFA07A" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] mb-8", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-6", children: [
        /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white", children: "Upcoming Tasks" }),
        /* @__PURE__ */ jsxs("a", { href: "/tasks", className: "px-4 py-2 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium text-sm transition-colors flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(Plus, { size: 18 }),
          "Add Task"
        ] })
      ] }),
      upcomingTasks.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "text-center py-12", children: [
        /* @__PURE__ */ jsx(Calendar, { size: 48, className: "mx-auto mb-4 text-[#E0E0E0] dark:text-[#404040]" }),
        /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0]", children: "No upcoming tasks. Create one to get started!" })
      ] }) : /* @__PURE__ */ jsx("div", { className: "space-y-3", children: upcomingTasks.map((task) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 p-4 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626] hover:bg-[#ECEAE7] dark:hover:bg-[#333333] transition-colors", children: [
        /* @__PURE__ */ jsx("div", { className: "w-1 h-12 rounded-full", style: {
          backgroundColor: task.subject_color || "#8B70F6"
        } }),
        /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
          /* @__PURE__ */ jsx("h3", { className: "font-medium text-[#0D0D0D] dark:text-white truncate", children: task.title }),
          /* @__PURE__ */ jsx("p", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: task.subject_name || "No subject" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "text-right", children: [
          /* @__PURE__ */ jsx("div", { className: "text-sm font-medium text-[#8B70F6]", children: formatDate(task.due_date) }),
          /* @__PURE__ */ jsx("div", { className: "text-xs text-[#6F6E6B] dark:text-[#B0B0B0] capitalize", children: task.priority })
        ] })
      ] }, task.id)) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6", children: [
      /* @__PURE__ */ jsxs("a", { href: "/subjects", className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] hover:border-[#8B70F6] dark:hover:border-[#8B70F6] transition-colors group", children: [
        /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-2xl bg-[#8B70F6]/10 flex items-center justify-center mb-4 group-hover:bg-[#8B70F6]/20 transition-colors", children: /* @__PURE__ */ jsx(CheckSquare, { size: 24, className: "text-[#8B70F6]" }) }),
        /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold text-[#0D0D0D] dark:text-white mb-2", children: "Manage Subjects" }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Add or edit your study subjects" })
      ] }),
      /* @__PURE__ */ jsxs("a", { href: "/pomodoro", className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] hover:border-[#8B70F6] dark:hover:border-[#8B70F6] transition-colors group", children: [
        /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-2xl bg-[#FF6B6B]/10 flex items-center justify-center mb-4 group-hover:bg-[#FF6B6B]/20 transition-colors", children: /* @__PURE__ */ jsx(Clock, { size: 24, className: "text-[#FF6B6B]" }) }),
        /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold text-[#0D0D0D] dark:text-white mb-2", children: "Start Pomodoro" }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Focus with timed study sessions" })
      ] }),
      /* @__PURE__ */ jsxs("a", { href: "/chat", className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] hover:border-[#8B70F6] dark:hover:border-[#8B70F6] transition-colors group", children: [
        /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-2xl bg-[#4ECDC4]/10 flex items-center justify-center mb-4 group-hover:bg-[#4ECDC4]/20 transition-colors", children: /* @__PURE__ */ jsx(Target, { size: 24, className: "text-[#4ECDC4]" }) }),
        /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold text-[#0D0D0D] dark:text-white mb-2", children: "AI Study Assistant" }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Get help with your studies" })
      ] })
    ] })
  ] }) });
}
const page$5 = withComponentProps(function WrappedPage7(props) {
  return /* @__PURE__ */ jsx(RootLayout, {
    children: /* @__PURE__ */ jsx(DashboardPage, {
      ...props
    })
  });
});
const route7 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: page$5
}, Symbol.toStringTag, { value: "Module" }));
function OnboardingPage() {
  const {
    data: user
  } = useUser();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [dailyStudyHours, setDailyStudyHours] = useState(2);
  const [newSubject, setNewSubject] = useState({
    name: "",
    exam_date: "",
    weak_areas: ""
  });
  useEffect(() => {
    checkOnboardingStatus();
  }, []);
  const checkOnboardingStatus = async () => {
    var _a;
    try {
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        if ((_a = data.profile) == null ? void 0 : _a.onboarding_completed) {
          if (typeof window !== "undefined") {
            window.location.href = "/dashboard";
          }
        }
      }
    } catch (error) {
      console.error("Failed to check onboarding status:", error);
    }
  };
  const handleAddSubject = () => {
    if (newSubject.name) {
      setSubjects([...subjects, {
        ...newSubject,
        id: Date.now()
      }]);
      setNewSubject({
        name: "",
        exam_date: "",
        weak_areas: ""
      });
    }
  };
  const handleRemoveSubject = (id) => {
    setSubjects(subjects.filter((s) => s.id !== id));
  };
  const handleComplete = async () => {
    setLoading(true);
    try {
      await fetch("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          daily_study_hours: dailyStudyHours,
          onboarding_completed: true
        })
      });
      for (const subject of subjects) {
        await fetch("/api/subjects", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: subject.name,
            exam_date: subject.exam_date || null,
            weak_areas: subject.weak_areas || null
          })
        });
      }
      if (typeof window !== "undefined") {
        window.location.href = "/dashboard";
      }
    } catch (error) {
      console.error("Failed to complete onboarding:", error);
      setLoading(false);
    }
  };
  return /* @__PURE__ */ jsx("div", { className: "min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F5F4F0] to-[#ECEAE7] dark:from-[#0F0F0F] dark:to-[#1A1A1A] p-4", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-2xl bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 md:p-12 shadow-xl", children: [
    /* @__PURE__ */ jsxs("div", { className: "mb-8", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-2", children: [
        /* @__PURE__ */ jsxs("span", { className: "text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0]", children: [
          "Step ",
          step,
          " of 3"
        ] }),
        /* @__PURE__ */ jsxs("span", { className: "text-sm font-medium text-[#8B70F6]", children: [
          Math.round(step / 3 * 100),
          "%"
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "h-2 bg-[#E0E0E0] dark:bg-[#404040] rounded-full overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: "h-full bg-[#8B70F6] transition-all duration-300", style: {
        width: `${step / 3 * 100}%`
      } }) })
    ] }),
    step === 1 && /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("h1", { className: "text-4xl font-bold text-[#0D0D0D] dark:text-white mb-4 font-libre-caslon", children: "Welcome to CogniX Planner!" }),
      /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0] mb-6", children: "Let's personalize your study experience. We'll help you set up your subjects, plan your schedule, and track your progress with AI-powered insights." }),
      /* @__PURE__ */ jsxs("div", { className: "bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl p-6 mb-6", children: [
        /* @__PURE__ */ jsx("h3", { className: "font-semibold text-[#0D0D0D] dark:text-white mb-3", children: "What you'll get:" }),
        /* @__PURE__ */ jsxs("ul", { className: "space-y-2", children: [
          /* @__PURE__ */ jsxs("li", { className: "flex items-center gap-3 text-[#6F6E6B] dark:text-[#B0B0B0]", children: [
            /* @__PURE__ */ jsx(Check, { size: 20, className: "text-[#8B70F6]" }),
            "Smart study schedules with spaced repetition"
          ] }),
          /* @__PURE__ */ jsxs("li", { className: "flex items-center gap-3 text-[#6F6E6B] dark:text-[#B0B0B0]", children: [
            /* @__PURE__ */ jsx(Check, { size: 20, className: "text-[#8B70F6]" }),
            "AI-powered study assistant"
          ] }),
          /* @__PURE__ */ jsxs("li", { className: "flex items-center gap-3 text-[#6F6E6B] dark:text-[#B0B0B0]", children: [
            /* @__PURE__ */ jsx(Check, { size: 20, className: "text-[#8B70F6]" }),
            "Pomodoro timer for focused sessions"
          ] }),
          /* @__PURE__ */ jsxs("li", { className: "flex items-center gap-3 text-[#6F6E6B] dark:text-[#B0B0B0]", children: [
            /* @__PURE__ */ jsx(Check, { size: 20, className: "text-[#8B70F6]" }),
            "Progress tracking and analytics"
          ] })
        ] })
      ] })
    ] }),
    step === 2 && /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("h2", { className: "text-3xl font-bold text-[#0D0D0D] dark:text-white mb-4 font-libre-caslon", children: "Study Preferences" }),
      /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0] mb-6", children: "Tell us about your study habits" }),
      /* @__PURE__ */ jsx("div", { className: "space-y-6", children: /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Daily study hours" }),
        /* @__PURE__ */ jsx("input", { type: "number", min: "1", max: "12", value: dailyStudyHours, onChange: (e) => setDailyStudyHours(parseInt(e.target.value) || 2), className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]" }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0] mt-2", children: "Recommended: 2-4 hours per day for optimal learning" })
      ] }) })
    ] }),
    step === 3 && /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("h2", { className: "text-3xl font-bold text-[#0D0D0D] dark:text-white mb-4 font-libre-caslon", children: "Add Your Subjects" }),
      /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0] mb-6", children: "Add the subjects you're currently studying" }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-4 mb-6", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Subject Name" }),
          /* @__PURE__ */ jsx("input", { type: "text", value: newSubject.name, onChange: (e) => setNewSubject({
            ...newSubject,
            name: e.target.value
          }), placeholder: "e.g., Mathematics, Physics", className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]" })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Exam Date (Optional)" }),
          /* @__PURE__ */ jsx("input", { type: "date", value: newSubject.exam_date, onChange: (e) => setNewSubject({
            ...newSubject,
            exam_date: e.target.value
          }), className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]" })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Weak Areas (Optional)" }),
          /* @__PURE__ */ jsx("textarea", { value: newSubject.weak_areas, onChange: (e) => setNewSubject({
            ...newSubject,
            weak_areas: e.target.value
          }), placeholder: "e.g., Calculus, Quantum Mechanics", rows: "2", className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] resize-none" })
        ] }),
        /* @__PURE__ */ jsx("button", { onClick: handleAddSubject, disabled: !newSubject.name, className: "w-full px-6 py-3 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white font-medium hover:bg-[#ECEAE7] dark:hover:bg-[#333333] transition-colors disabled:opacity-50", children: "+ Add Subject" })
      ] }),
      subjects.length > 0 && /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
        /* @__PURE__ */ jsxs("h3", { className: "font-semibold text-[#0D0D0D] dark:text-white", children: [
          "Added Subjects (",
          subjects.length,
          ")"
        ] }),
        subjects.map((subject) => /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-4 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626]", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h4", { className: "font-medium text-[#0D0D0D] dark:text-white", children: subject.name }),
            subject.exam_date && /* @__PURE__ */ jsxs("p", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: [
              "Exam:",
              " ",
              new Date(subject.exam_date).toLocaleDateString()
            ] })
          ] }),
          /* @__PURE__ */ jsx("button", { onClick: () => handleRemoveSubject(subject.id), className: "text-red-600 hover:text-red-700 font-medium text-sm", children: "Remove" })
        ] }, subject.id))
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mt-8 pt-6 border-t border-[#E0E0E0] dark:border-[#404040]", children: [
      step > 1 ? /* @__PURE__ */ jsxs("button", { onClick: () => setStep(step - 1), className: "flex items-center gap-2 px-6 py-3 rounded-2xl text-[#6F6E6B] dark:text-[#B0B0B0] hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-colors", children: [
        /* @__PURE__ */ jsx(ChevronLeft, { size: 20 }),
        "Back"
      ] }) : /* @__PURE__ */ jsx("div", {}),
      step < 3 ? /* @__PURE__ */ jsxs("button", { onClick: () => setStep(step + 1), className: "flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors ml-auto", children: [
        "Next",
        /* @__PURE__ */ jsx(ChevronRight, { size: 20 })
      ] }) : /* @__PURE__ */ jsxs("button", { onClick: handleComplete, disabled: loading || subjects.length === 0, className: "flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors disabled:opacity-50 ml-auto", children: [
        loading ? "Setting up..." : "Complete Setup",
        /* @__PURE__ */ jsx(Check, { size: 20 })
      ] })
    ] })
  ] }) });
}
const page$4 = withComponentProps(function WrappedPage8(props) {
  return /* @__PURE__ */ jsx(RootLayout, {
    children: /* @__PURE__ */ jsx(OnboardingPage, {
      ...props
    })
  });
});
const route8 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: page$4
}, Symbol.toStringTag, { value: "Module" }));
const TIMER_MODES = {
  FOCUS: {
    name: "Focus",
    color: "#8B70F6",
    icon: Brain
  },
  SHORT_BREAK: {
    name: "Short Break",
    color: "#4ECDC4",
    icon: Coffee
  },
  LONG_BREAK: {
    name: "Long Break",
    color: "#FFA07A",
    icon: Award
  }
};
const DEFAULT_START_AUDIO = "tic-tac.mp3";
const DEFAULT_END_AUDIO = "ding dong.mp3";
function PomodoroPage() {
  var _a;
  const queryClient2 = useQueryClient();
  const [timerSettings, setTimerSettings] = useState({
    focusDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    soundTone: "default",
    customSoundData: null
  });
  const [showSettings, setShowSettings] = useState(false);
  const [tempSettings, setTempSettings] = useState(timerSettings);
  const activeDurations = {
    FOCUS: timerSettings.focusDuration * 60,
    SHORT_BREAK: timerSettings.shortBreakDuration * 60,
    LONG_BREAK: timerSettings.longBreakDuration * 60
  };
  const [mode, setMode] = useState("FOCUS");
  const [timeLeft, setTimeLeft] = useState(activeDurations.FOCUS);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [completedSessions, setCompletedSessions] = useState(0);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const intervalRef = useRef(null);
  const startAudioRef = useRef(null);
  const endAudioRef = useRef(null);
  const notificationPermission = useRef(false);
  const {
    data: dailyData
  } = useQuery({
    queryKey: ["pomodoro-daily"],
    queryFn: async () => {
      const tzOffset = (/* @__PURE__ */ new Date()).getTimezoneOffset();
      const response = await fetch(`/api/pomodoro?summary=daily&tz=${tzOffset}`);
      if (!response.ok) throw new Error("Failed to fetch daily stats");
      return response.json();
    },
    refetchInterval: 3e4
    // Refetch every 30 seconds
  });
  const {
    data: weeklyData
  } = useQuery({
    queryKey: ["pomodoro-weekly"],
    queryFn: async () => {
      const tzOffset = (/* @__PURE__ */ new Date()).getTimezoneOffset();
      const response = await fetch(`/api/pomodoro?summary=weekly&tz=${tzOffset}`);
      if (!response.ok) throw new Error("Failed to fetch weekly stats");
      return response.json();
    }
  });
  const createSession = useMutation({
    mutationFn: async (data) => {
      const response = await fetch("/api/pomodoro", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Failed to create session");
      return response.json();
    },
    onSuccess: () => {
      queryClient2.invalidateQueries(["pomodoro-daily"]);
      queryClient2.invalidateQueries(["pomodoro-weekly"]);
    }
  });
  const updateSession = useMutation({
    mutationFn: async ({
      id,
      completed
    }) => {
      const response = await fetch("/api/pomodoro", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id,
          completed
        })
      });
      if (!response.ok) throw new Error("Failed to update session");
      return response.json();
    },
    onSuccess: () => {
      queryClient2.invalidateQueries(["pomodoro-daily"]);
      queryClient2.invalidateQueries(["pomodoro-weekly"]);
    }
  });
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "granted") {
        notificationPermission.current = true;
      } else if (Notification.permission !== "denied") {
        Notification.requestPermission().then((permission) => {
          notificationPermission.current = permission === "granted";
        });
      }
    }
  }, []);
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("pomodoro-state");
      if (saved) {
        try {
          const {
            savedMode,
            savedTimeLeft,
            savedSessionId,
            savedSettings
          } = JSON.parse(saved);
          if (savedSettings) {
            setTimerSettings(savedSettings);
          }
          if (savedMode) setMode(savedMode);
          if (savedTimeLeft) setTimeLeft(savedTimeLeft);
          if (savedSessionId) setSessionId(savedSessionId);
        } catch (e) {
          console.error("Failed to load saved state:", e);
        }
      }
    }
  }, []);
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("pomodoro-state", JSON.stringify({
        savedMode: mode,
        savedTimeLeft: timeLeft,
        savedSessionId: sessionId,
        savedSettings: timerSettings
      }));
    }
  }, [mode, timeLeft, sessionId, timerSettings]);
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1e3);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);
  const handleTimerComplete = () => {
    setIsRunning(false);
    if (endAudioRef.current) {
      endAudioRef.current.currentTime = 0;
      endAudioRef.current.play().then(() => {
        setTimeout(() => {
          if (endAudioRef.current) {
            endAudioRef.current.pause();
            endAudioRef.current.currentTime = 0;
          }
        }, 2e3);
      }).catch((e) => console.error("Audio play failed:", e));
    }
    if (notificationPermission.current) {
      new Notification("Pomodoro Timer", {
        body: mode === "FOCUS" ? "🎉 Focus session completed! Time for a break." : "✅ Break completed! Ready for another focus session?",
        icon: "/icon.png"
      });
    }
    if (mode === "FOCUS") {
      if (sessionId) {
        updateSession.mutate({
          id: sessionId,
          completed: true
        });
      } else {
        createSession.mutate({
          duration_minutes: activeDurations.FOCUS / 60,
          completed: true
        });
      }
      const newCount = completedSessions + 1;
      setCompletedSessions(newCount);
      setSessionId(null);
      if (newCount % 4 === 0) {
        toast.success("🎉 4 Focus sessions completed!", {
          id: "pomodoro-toast",
          description: "Great job! Time for a deeply deserved long break."
        });
        switchMode("LONG_BREAK");
      } else {
        toast.success("🎉 Focus session completed!", {
          id: "pomodoro-toast",
          description: "Time for a short break."
        });
        switchMode("SHORT_BREAK");
      }
    } else {
      toast.success("✅ Break completed!", {
        id: "pomodoro-toast",
        description: "Ready for another focus session?"
      });
      switchMode("FOCUS");
    }
  };
  const switchMode = (newMode) => {
    setMode(newMode);
    setTimeLeft(activeDurations[newMode]);
    setIsRunning(false);
    setSessionId(null);
  };
  const handleStart = async () => {
    if (startAudioRef.current) {
      startAudioRef.current.currentTime = 0;
      startAudioRef.current.play().then(() => {
        setTimeout(() => {
          if (startAudioRef.current) {
            startAudioRef.current.pause();
            startAudioRef.current.currentTime = 0;
          }
        }, 2e3);
      }).catch((e) => console.warn("Audio play failed:", e));
    }
    if (mode === "FOCUS" && !sessionId) {
      try {
        const result = await createSession.mutateAsync({
          duration_minutes: activeDurations.FOCUS / 60,
          completed: false
        });
        setSessionId(result.session.id);
      } catch (error) {
        console.warn("Could not save session to database, running locally only", error);
      }
    }
    setIsRunning(true);
  };
  const handlePause = () => {
    setIsRunning(false);
  };
  const handleReset = () => {
    if (isRunning || timeLeft < activeDurations[mode]) {
      setShowResetConfirm(true);
    } else {
      performReset();
    }
  };
  const performReset = () => {
    setIsRunning(false);
    setTimeLeft(activeDurations[mode]);
    setSessionId(null);
    setShowResetConfirm(false);
  };
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };
  const progress = (activeDurations[mode] - timeLeft) / activeDurations[mode] * 100;
  const {
    data: profileData
  } = useQuery({
    queryKey: ["user-profile-stats-config"],
    queryFn: async () => {
      const response = await fetch("/api/profile");
      if (!response.ok) return null;
      return response.json();
    }
  });
  const targetStudyMinutes = (((_a = profileData == null ? void 0 : profileData.profile) == null ? void 0 : _a.daily_study_hours) || 4) * 60;
  const weeklyChartData = processWeeklyData((weeklyData == null ? void 0 : weeklyData.weeklyStats) || []);
  const productivityScore = calculateProductivityScore((dailyData == null ? void 0 : dailyData.sessions_completed) || 0, (dailyData == null ? void 0 : dailyData.total_focus_minutes) || 0, targetStudyMinutes);
  const currentMode = TIMER_MODES[mode];
  const ModeIcon = currentMode.icon;
  return /* @__PURE__ */ jsxs(DashboardLayout, { children: [
    /* @__PURE__ */ jsxs("div", { className: "max-w-6xl mx-auto", children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-8 flex items-center justify-between", children: [
        /* @__PURE__ */ jsx("div", { className: "w-12" }),
        " ",
        /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
          /* @__PURE__ */ jsx("h1", { className: "text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-libre-caslon", children: "Pomodoro Timer" }),
          /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Stay focused with the proven Pomodoro technique" })
        ] }),
        /* @__PURE__ */ jsx("button", { onClick: () => {
          setTempSettings(timerSettings);
          setShowSettings(true);
        }, className: "w-12 h-12 flex items-center justify-center bg-white dark:bg-[#1E1E1E] rounded-full border border-[#E0E0E0] dark:border-[#404040] hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-all", title: "Settings", children: /* @__PURE__ */ jsx(Settings, { size: 24, className: "text-[#6F6E6B] dark:text-[#B0B0B0]" }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-3 gap-8", children: [
        /* @__PURE__ */ jsx("div", { className: "lg:col-span-2", children: /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 border border-[#E0E0E0] dark:border-[#404040]", children: [
          /* @__PURE__ */ jsx("div", { className: "flex gap-3 mb-8 justify-center", children: Object.entries(TIMER_MODES).map(([key, modeData]) => {
            const Icon = modeData.icon;
            return /* @__PURE__ */ jsxs("button", { onClick: () => !isRunning && switchMode(key), disabled: isRunning, className: `flex items-center gap-2 px-6 py-3 rounded-2xl font-medium transition-all ${mode === key ? "text-white shadow-lg scale-105" : "bg-[#F5F4F0] dark:bg-[#262626] text-[#6F6E6B] dark:text-[#B0B0B0] hover:bg-[#E0E0E0] dark:hover:bg-[#404040]"} ${isRunning ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`, style: mode === key ? {
              backgroundColor: modeData.color
            } : {}, children: [
              /* @__PURE__ */ jsx(Icon, { size: 18 }),
              /* @__PURE__ */ jsx("span", { className: "text-sm", children: modeData.name })
            ] }, key);
          }) }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-col items-center justify-center mb-8", children: /* @__PURE__ */ jsxs("div", { className: "relative", children: [
            /* @__PURE__ */ jsxs("svg", { className: "w-80 h-80 transform -rotate-90", children: [
              /* @__PURE__ */ jsx("circle", { cx: "160", cy: "160", r: "140", stroke: "#F5F4F0", strokeWidth: "12", fill: "none", className: "dark:stroke-[#262626]" }),
              /* @__PURE__ */ jsx("circle", { cx: "160", cy: "160", r: "140", stroke: currentMode.color, strokeWidth: "12", fill: "none", strokeLinecap: "round", strokeDasharray: `${2 * Math.PI * 140}`, strokeDashoffset: `${2 * Math.PI * 140 * (1 - progress / 100)}`, className: "transition-all duration-1000", style: {
                filter: `drop-shadow(0 0 8px ${currentMode.color}40)`
              } })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "absolute inset-0 flex flex-col items-center justify-center", children: [
              /* @__PURE__ */ jsx(ModeIcon, { size: 48, style: {
                color: currentMode.color
              }, className: "mb-4" }),
              /* @__PURE__ */ jsx("div", { className: "text-6xl font-bold text-[#0D0D0D] dark:text-white tabular-nums", children: formatTime(timeLeft) }),
              /* @__PURE__ */ jsx("div", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0] mt-2", children: currentMode.name })
            ] })
          ] }) }),
          /* @__PURE__ */ jsxs("div", { className: "flex gap-4 justify-center", children: [
            !isRunning ? /* @__PURE__ */ jsxs("button", { onClick: handleStart, className: "flex items-center gap-3 px-8 py-4 rounded-2xl text-white font-medium shadow-lg hover:shadow-xl transition-all hover:scale-105", style: {
              backgroundColor: currentMode.color
            }, children: [
              /* @__PURE__ */ jsx(Play, { size: 20, fill: "white" }),
              /* @__PURE__ */ jsx("span", { children: "Start" })
            ] }) : /* @__PURE__ */ jsxs("button", { onClick: handlePause, className: "flex items-center gap-3 px-8 py-4 bg-[#FF6B6B] text-white rounded-2xl font-medium shadow-lg hover:shadow-xl transition-all hover:scale-105", children: [
              /* @__PURE__ */ jsx(Pause, { size: 20, fill: "white" }),
              /* @__PURE__ */ jsx("span", { children: "Pause" })
            ] }),
            /* @__PURE__ */ jsxs("button", { onClick: handleReset, className: "flex items-center gap-3 px-8 py-4 bg-[#F5F4F0] dark:bg-[#262626] text-[#6F6E6B] dark:text-[#B0B0B0] rounded-2xl font-medium hover:bg-[#E0E0E0] dark:hover:bg-[#404040] transition-all", children: [
              /* @__PURE__ */ jsx(RotateCcw, { size: 20 }),
              /* @__PURE__ */ jsx("span", { children: "Reset" })
            ] })
          ] })
        ] }) }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
          /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-4", children: [
              /* @__PURE__ */ jsx(Clock, { size: 20, className: "text-[#8B70F6]" }),
              /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-[#0D0D0D] dark:text-white", children: "Today's Summary" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-4 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
                  /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-xl bg-[#8B70F6]/10 flex items-center justify-center", children: /* @__PURE__ */ jsx(CheckCircle, { size: 20, className: "text-[#8B70F6]" }) }),
                  /* @__PURE__ */ jsx("span", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Sessions" })
                ] }),
                /* @__PURE__ */ jsx("div", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white", children: (dailyData == null ? void 0 : dailyData.sessions_completed) || 0 })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-4 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
                  /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-xl bg-[#4ECDC4]/10 flex items-center justify-center", children: /* @__PURE__ */ jsx(Brain, { size: 20, className: "text-[#4ECDC4]" }) }),
                  /* @__PURE__ */ jsx("span", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Focus Time" })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white", children: [
                  Math.floor(((dailyData == null ? void 0 : dailyData.total_focus_minutes) || 0) / 60),
                  "h",
                  " ",
                  ((dailyData == null ? void 0 : dailyData.total_focus_minutes) || 0) % 60,
                  "m"
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-4 bg-gradient-to-br from-[#8B70F6] to-[#6B50D6] rounded-2xl", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
                  /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center", children: /* @__PURE__ */ jsx(TrendingUp, { size: 20, className: "text-white" }) }),
                  /* @__PURE__ */ jsx("span", { className: "text-sm text-white/90", children: "Productivity" })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "text-2xl font-bold text-white", children: [
                  productivityScore,
                  "%"
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040]", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-4", children: [
              /* @__PURE__ */ jsx(BarChart3, { size: 20, className: "text-[#8B70F6]" }),
              /* @__PURE__ */ jsx("h3", { className: "text-lg font-bold text-[#0D0D0D] dark:text-white", children: "Weekly Focus" })
            ] }),
            /* @__PURE__ */ jsx(ResponsiveContainer, { width: "100%", height: 200, children: /* @__PURE__ */ jsxs(BarChart, { data: weeklyChartData, children: [
              /* @__PURE__ */ jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#E0E0E0", vertical: false }),
              /* @__PURE__ */ jsx(XAxis, { dataKey: "day", stroke: "#6F6E6B", style: {
                fontSize: "12px"
              }, tickLine: false }),
              /* @__PURE__ */ jsx(YAxis, { stroke: "#6F6E6B", style: {
                fontSize: "12px"
              }, tickLine: false, axisLine: false, allowDecimals: false, domain: [0, (dataMax) => Math.max(dataMax, 20)] }),
              /* @__PURE__ */ jsx(Tooltip, { contentStyle: {
                backgroundColor: "#fff",
                border: "1px solid #E0E0E0",
                borderRadius: "12px",
                fontSize: "14px"
              }, formatter: (value) => [`${value} ${value === 1 ? "session" : "sessions"}`, "Completed"] }),
              /* @__PURE__ */ jsx(Bar, { dataKey: "sessions", fill: "#8B70F6", radius: [8, 8, 0, 0], maxBarSize: 40 })
            ] }) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx("audio", { ref: startAudioRef, src: timerSettings.soundTone === "custom" && timerSettings.customStartAudioUrl ? timerSettings.customStartAudioUrl : DEFAULT_START_AUDIO }),
      /* @__PURE__ */ jsx("audio", { ref: endAudioRef, src: timerSettings.soundTone === "custom" && timerSettings.customEndAudioUrl ? timerSettings.customEndAudioUrl : DEFAULT_END_AUDIO })
    ] }),
    showSettings && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4", children: /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 max-w-md w-full border border-[#E0E0E0] dark:border-[#404040]", children: [
      /* @__PURE__ */ jsx("h3", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white mb-6", children: "Timer Settings" }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-4 mb-8", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-1", children: "Focus Duration (minutes)" }),
          /* @__PURE__ */ jsx("input", { type: "number", min: "1", max: "120", value: tempSettings.focusDuration, onChange: (e) => setTempSettings({
            ...tempSettings,
            focusDuration: Number(e.target.value) || 1
          }), className: "w-full p-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white outline-none focus:ring-2 focus:ring-[#8B70F6]/50" })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-1", children: "Short Break (minutes)" }),
          /* @__PURE__ */ jsx("input", { type: "number", min: "1", max: "60", value: tempSettings.shortBreakDuration, onChange: (e) => setTempSettings({
            ...tempSettings,
            shortBreakDuration: Number(e.target.value) || 1
          }), className: "w-full p-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white outline-none focus:ring-2 focus:ring-[#8B70F6]/50" })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-1", children: "Long Break (minutes)" }),
          /* @__PURE__ */ jsx("input", { type: "number", min: "1", max: "60", value: tempSettings.longBreakDuration, onChange: (e) => setTempSettings({
            ...tempSettings,
            longBreakDuration: Number(e.target.value) || 1
          }), className: "w-full p-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white outline-none focus:ring-2 focus:ring-[#8B70F6]/50" })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-1", children: "Notification Sound" }),
          /* @__PURE__ */ jsxs("select", { value: tempSettings.soundTone, onChange: (e) => setTempSettings({
            ...tempSettings,
            soundTone: e.target.value
          }), className: "w-full p-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white mb-2 outline-none focus:ring-2 focus:ring-[#8B70F6]/50", children: [
            /* @__PURE__ */ jsx("option", { value: "default", children: "Default" }),
            /* @__PURE__ */ jsx("option", { value: "custom", children: "Custom" })
          ] }),
          tempSettings.soundTone === "custom" && /* @__PURE__ */ jsxs("div", { className: "space-y-3 mt-3 border-t border-[#E0E0E0] dark:border-[#404040] pt-3", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("label", { className: "block text-xs font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-1", children: "Start Session Sound (MP3 URL)" }),
              /* @__PURE__ */ jsx("input", { type: "url", placeholder: "https://example.com/start-sound.mp3", value: tempSettings.customStartAudioUrl || "", onChange: (e) => setTempSettings({
                ...tempSettings,
                customStartAudioUrl: e.target.value
              }), className: "w-full p-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white outline-none focus:ring-2 focus:ring-[#8B70F6]/50 text-sm" })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("label", { className: "block text-xs font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-1", children: "End Session Sound (MP3 URL)" }),
              /* @__PURE__ */ jsx("input", { type: "url", placeholder: "https://example.com/end-sound.mp3", value: tempSettings.customEndAudioUrl || "", onChange: (e) => setTempSettings({
                ...tempSettings,
                customEndAudioUrl: e.target.value
              }), className: "w-full p-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white outline-none focus:ring-2 focus:ring-[#8B70F6]/50 text-sm" })
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex gap-4", children: [
        /* @__PURE__ */ jsx("button", { onClick: () => {
          setTimerSettings(tempSettings);
          setTimeLeft(mode === "FOCUS" ? tempSettings.focusDuration * 60 : mode === "SHORT_BREAK" ? tempSettings.shortBreakDuration * 60 : tempSettings.longBreakDuration * 60);
          setIsRunning(false);
          setShowSettings(false);
          toast.success("Settings saved successfully!");
        }, className: "flex-1 px-6 py-3 bg-[#8B70F6] hover:bg-[#7A5CE6] text-white rounded-2xl font-medium transition-all", children: "Save Changes" }),
        /* @__PURE__ */ jsx("button", { onClick: () => setShowSettings(false), className: "flex-1 px-6 py-3 bg-[#F5F4F0] dark:bg-[#262626] text-[#6F6E6B] dark:text-[#B0B0B0] rounded-2xl font-medium hover:bg-[#E0E0E0] dark:hover:bg-[#404040] transition-all", children: "Cancel" })
      ] })
    ] }) }),
    showResetConfirm && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4", children: /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 max-w-md w-full border border-[#E0E0E0] dark:border-[#404040]", children: [
      /* @__PURE__ */ jsx("h3", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white mb-4", children: "Reset Timer?" }),
      /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0] mb-6", children: "Are you sure you want to reset the timer? Your current progress will be lost." }),
      /* @__PURE__ */ jsxs("div", { className: "flex gap-4", children: [
        /* @__PURE__ */ jsx("button", { onClick: performReset, className: "flex-1 px-6 py-3 bg-[#FF6B6B] text-white rounded-2xl font-medium hover:bg-[#FF5252] transition-all", children: "Yes, Reset" }),
        /* @__PURE__ */ jsx("button", { onClick: () => setShowResetConfirm(false), className: "flex-1 px-6 py-3 bg-[#F5F4F0] dark:bg-[#262626] text-[#6F6E6B] dark:text-[#B0B0B0] rounded-2xl font-medium hover:bg-[#E0E0E0] dark:hover:bg-[#404040] transition-all", children: "Cancel" })
      ] })
    ] }) })
  ] });
}
function processWeeklyData(weeklyStats) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const today = /* @__PURE__ */ new Date();
  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const dateStr = `${year}-${month}-${day}`;
    const statsData = weeklyStats.find((s) => {
      const dbDateStr = typeof s.date === "string" ? s.date.split("T")[0] : new Date(s.date).toISOString().split("T")[0];
      return dbDateStr === dateStr;
    });
    last7Days.push({
      day: days[date.getDay()],
      date: dateStr,
      sessions: statsData ? Number(statsData.sessions) : 0
    });
  }
  return last7Days;
}
function calculateProductivityScore(sessions, minutes, targetFocusMinutes = 240) {
  const targetSessions = Math.max(1, Math.round(targetFocusMinutes / 25));
  const sessionScore = Math.min(sessions / targetSessions * 50, 50);
  const minuteScore = Math.min(minutes / targetFocusMinutes * 50, 50);
  return Math.round(sessionScore + minuteScore);
}
const page$3 = withComponentProps(function WrappedPage9(props) {
  return /* @__PURE__ */ jsx(RootLayout, {
    children: /* @__PURE__ */ jsx(PomodoroPage, {
      ...props
    })
  });
});
const route9 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: page$3
}, Symbol.toStringTag, { value: "Module" }));
const urlB64ToUint8Array = (base64String) => {
  const padding = "=".repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/\-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};
function SettingsPage() {
  var _a;
  const queryClient2 = useQueryClient();
  const {
    data,
    isLoading,
    error
  } = useQuery({
    queryKey: ["user-profile"],
    queryFn: async () => {
      const response = await fetch("/api/profile");
      if (!response.ok) {
        if (response.status === 401) {
          if (typeof window !== "undefined") {
            window.location.href = "/account/signin";
          }
          throw new Error("Unauthorized");
        }
        throw new Error("Failed to fetch profile");
      }
      return response.json();
    }
  });
  const [profileName, setProfileName] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [studyHours, setStudyHours] = useState(2);
  const [preferredTime, setPreferredTime] = useState("morning");
  const [weakSubjects, setWeakSubjects] = useState([]);
  const [enableSpacedRepetition, setEnableSpacedRepetition] = useState(true);
  const [enableAiOptimization, setEnableAiOptimization] = useState(true);
  const [preferencesSaving, setPreferencesSaving] = useState(false);
  const [emailReminders, setEmailReminders] = useState(true);
  const [dailyReminder, setDailyReminder] = useState(true);
  const [examAlerts, setExamAlerts] = useState(true);
  const [notificationsSaving, setNotificationsSaving] = useState(false);
  const [theme, setTheme] = useState("light");
  const [themeSaving, setThemeSaving] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  useEffect(() => {
    var _a2, _b, _c, _d, _e, _f, _g, _h;
    if (data) {
      setProfileName(((_a2 = data.user) == null ? void 0 : _a2.name) || "");
      setStudyHours(((_b = data.profile) == null ? void 0 : _b.daily_study_hours) || 2);
      setPreferredTime(((_c = data.profile) == null ? void 0 : _c.preferred_study_time) || "morning");
      setWeakSubjects(((_d = data.profile) == null ? void 0 : _d.weak_subjects) || []);
      setEnableSpacedRepetition(((_e = data.profile) == null ? void 0 : _e.enable_spaced_repetition) ?? true);
      setEnableAiOptimization(((_f = data.profile) == null ? void 0 : _f.enable_ai_optimization) ?? true);
      const notifPrefs = ((_g = data.profile) == null ? void 0 : _g.notification_preferences) || {};
      setEmailReminders(notifPrefs.email_reminders ?? true);
      setDailyReminder(notifPrefs.daily_study_reminder ?? true);
      setExamAlerts(notifPrefs.exam_reminder_alerts ?? true);
      const savedTheme = ((_h = data.profile) == null ? void 0 : _h.theme_preference) || "light";
      setTheme(savedTheme);
      applyTheme(savedTheme);
    }
  }, [data]);
  const applyTheme = (newTheme) => {
    if (typeof window === "undefined") return;
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else if (newTheme === "light") {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else if (newTheme === "system") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (prefersDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      localStorage.setItem("theme", "system");
    }
    window.dispatchEvent(new Event("themeChange"));
  };
  const handleSaveProfile = async () => {
    if (!profileName.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    setProfileSaving(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: profileName
        })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to update profile");
      }
      queryClient2.invalidateQueries(["user-profile"]);
      toast.success("Profile updated successfully!");
    } catch (error2) {
      console.error("Profile update error:", error2);
      toast.error(error2.message || "Failed to update profile");
    } finally {
      setProfileSaving(false);
    }
  };
  const handleSavePreferences = async () => {
    var _a2;
    if (studyHours < 1 || studyHours > 12) {
      toast.error("Daily study hours must be between 1 and 12");
      return;
    }
    setPreferencesSaving(true);
    try {
      const response = await fetch("/api/profile/preferences", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          daily_study_hours: studyHours,
          preferred_study_time: preferredTime,
          weak_subjects: weakSubjects,
          enable_spaced_repetition: enableSpacedRepetition,
          enable_ai_optimization: enableAiOptimization,
          updated_at: (_a2 = data == null ? void 0 : data.profile) == null ? void 0 : _a2.updated_at
        })
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 409) {
          toast.error("Settings were updated in another tab. Please refresh.");
          queryClient2.invalidateQueries(["user-profile"]);
          return;
        }
        throw new Error(result.error || "Failed to update preferences");
      }
      queryClient2.invalidateQueries(["user-profile"]);
      toast.success("Study preferences saved!");
    } catch (error2) {
      console.error("Preferences update error:", error2);
      toast.error(error2.message || "Failed to update preferences");
    } finally {
      setPreferencesSaving(false);
    }
  };
  const handleSaveNotifications = async () => {
    var _a2;
    setNotificationsSaving(true);
    try {
      const response = await fetch("/api/profile/preferences", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          notification_preferences: {
            email_reminders: emailReminders,
            daily_study_reminder: dailyReminder,
            exam_reminder_alerts: examAlerts
          },
          updated_at: (_a2 = data == null ? void 0 : data.profile) == null ? void 0 : _a2.updated_at
        })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to update notifications");
      }
      queryClient2.invalidateQueries(["user-profile"]);
      toast.success("Notification settings saved!");
      if ((dailyReminder || examAlerts) && "serviceWorker" in navigator && "PushManager" in window) {
        try {
          const permission = await Notification.requestPermission();
          if (permission === "granted") {
            const registration = await navigator.serviceWorker.register("/service-worker.js");
            const subscription = await registration.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlB64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY)
            });
            await fetch("/api/notifications/subscribe", {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify(subscription)
            });
            toast.success("Push notifications enabled on this device!");
          } else {
            toast.error("Browser notification permission denied.");
          }
        } catch (pushErr) {
          console.error("Service Worker/Push subscription error:", pushErr);
          toast.error("Failed to enable browser push notifications.");
        }
      }
    } catch (error2) {
      console.error("Notifications update error:", error2);
      toast.error(error2.message || "Failed to update notifications");
    } finally {
      setNotificationsSaving(false);
    }
  };
  const handleThemeChange = async (newTheme) => {
    var _a2;
    setTheme(newTheme);
    applyTheme(newTheme);
    setThemeSaving(true);
    try {
      const response = await fetch("/api/profile/preferences", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          theme_preference: newTheme,
          updated_at: (_a2 = data == null ? void 0 : data.profile) == null ? void 0 : _a2.updated_at
        })
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to update theme");
      }
      queryClient2.invalidateQueries(["user-profile"]);
      toast.success("Theme preference saved!");
    } catch (error2) {
      console.error("Theme update error:", error2);
      toast.error(error2.message || "Failed to update theme");
    } finally {
      setThemeSaving(false);
    }
  };
  const handleDeleteAccount = async () => {
    if (deleteConfirmation !== "DELETE") {
      toast.error("Please type DELETE to confirm");
      return;
    }
    setIsDeleting(true);
    try {
      const response = await fetch("/api/profile", {
        method: "DELETE"
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to delete account");
      }
      toast.success("Account deleted successfully");
      setTimeout(() => {
        window.location.href = "/account/logout";
      }, 1e3);
    } catch (error2) {
      console.error("Account deletion error:", error2);
      toast.error(error2.message || "Failed to delete account");
      setIsDeleting(false);
    }
  };
  const toggleWeakSubject = (subjectId) => {
    setWeakSubjects((prev) => prev.includes(subjectId) ? prev.filter((id) => id !== subjectId) : [...prev, subjectId]);
  };
  if (isLoading) {
    return /* @__PURE__ */ jsx(DashboardLayout, { children: /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center h-screen", children: /* @__PURE__ */ jsx(Loader2, { className: "w-8 h-8 animate-spin text-[#8B70F6]" }) }) });
  }
  if (error) {
    return /* @__PURE__ */ jsx(DashboardLayout, { children: /* @__PURE__ */ jsx("div", { className: "max-w-4xl mx-auto p-6", children: /* @__PURE__ */ jsx("div", { className: "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-6", children: /* @__PURE__ */ jsx("p", { className: "text-red-600 dark:text-red-400", children: "Failed to load settings" }) }) }) });
  }
  return /* @__PURE__ */ jsxs(DashboardLayout, { children: [
    /* @__PURE__ */ jsxs("div", { className: "max-w-4xl mx-auto", children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-8", children: [
        /* @__PURE__ */ jsx("h1", { className: "text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-libre-caslon", children: "Settings" }),
        /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Manage your account preferences and settings" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
        /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-2xl p-6 border border-[#E0E0E0] dark:border-[#404040]", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-6", children: [
            /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-xl bg-[#8B70F6]/10 flex items-center justify-center", children: /* @__PURE__ */ jsx(User, { size: 20, className: "text-[#8B70F6]" }) }),
            /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white", children: "Profile Settings" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-2", children: "Name" }),
              /* @__PURE__ */ jsx("input", { type: "text", value: profileName, onChange: (e) => setProfileName(e.target.value), className: "w-full px-4 py-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]", placeholder: "Enter your name" })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-2", children: "Email" }),
              /* @__PURE__ */ jsx("input", { type: "email", value: ((_a = data == null ? void 0 : data.user) == null ? void 0 : _a.email) || "", disabled: true, className: "w-full px-4 py-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-[#F5F4F0] dark:bg-[#1A1A1A] text-[#6F6E6B] dark:text-[#B0B0B0] cursor-not-allowed" }),
              /* @__PURE__ */ jsx("p", { className: "text-xs text-[#6F6E6B] dark:text-[#B0B0B0] mt-1", children: "Email is managed by your authentication provider" })
            ] }),
            /* @__PURE__ */ jsx("button", { onClick: handleSaveProfile, disabled: profileSaving, className: "flex items-center gap-2 px-6 py-3 bg-[#8B70F6] text-white rounded-xl font-medium hover:bg-[#7B60E6] transition-all disabled:opacity-50 disabled:cursor-not-allowed", children: profileSaving ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(Loader2, { size: 18, className: "animate-spin" }),
              /* @__PURE__ */ jsx("span", { children: "Saving..." })
            ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(Save, { size: 18 }),
              /* @__PURE__ */ jsx("span", { children: "Save Profile" })
            ] }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-2xl p-6 border border-[#E0E0E0] dark:border-[#404040]", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-6", children: [
            /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-xl bg-[#4ECDC4]/10 flex items-center justify-center", children: /* @__PURE__ */ jsx(Clock, { size: 20, className: "text-[#4ECDC4]" }) }),
            /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white", children: "Study Preferences" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-2", children: "Daily Study Hours (1-12)" }),
              /* @__PURE__ */ jsx("input", { type: "number", min: "1", max: "12", value: studyHours, onChange: (e) => setStudyHours(Number(e.target.value)), className: "w-full px-4 py-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]" })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-2", children: "Preferred Study Time" }),
              /* @__PURE__ */ jsxs("select", { value: preferredTime, onChange: (e) => setPreferredTime(e.target.value), className: "w-full px-4 py-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]", children: [
                /* @__PURE__ */ jsx("option", { value: "morning", children: "Morning" }),
                /* @__PURE__ */ jsx("option", { value: "afternoon", children: "Afternoon" }),
                /* @__PURE__ */ jsx("option", { value: "evening", children: "Evening" }),
                /* @__PURE__ */ jsx("option", { value: "night", children: "Night" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0] mb-2", children: "Weak Subjects" }),
              (data == null ? void 0 : data.subjects) && data.subjects.length > 0 ? /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-3", children: data.subjects.map((subject) => /* @__PURE__ */ jsx("button", { onClick: () => toggleWeakSubject(subject.id), className: `px-4 py-3 rounded-xl border text-left transition-all ${weakSubjects.includes(subject.id) ? "bg-[#8B70F6] border-[#8B70F6] text-white" : "bg-white dark:bg-[#262626] border-[#E0E0E0] dark:border-[#404040] text-[#0D0D0D] dark:text-white hover:border-[#8B70F6]"}`, children: subject.name }, subject.id)) }) : /* @__PURE__ */ jsx("p", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: "No subjects found. Create subjects first." })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
              /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-3 cursor-pointer", children: [
                /* @__PURE__ */ jsx("input", { type: "checkbox", checked: enableSpacedRepetition, onChange: (e) => setEnableSpacedRepetition(e.target.checked), className: "w-5 h-5 rounded border-[#E0E0E0] dark:border-[#404040] text-[#8B70F6] focus:ring-[#8B70F6]" }),
                /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-[#0D0D0D] dark:text-white", children: "Enable Spaced Repetition" })
              ] }),
              /* @__PURE__ */ jsxs("label", { className: "flex items-center gap-3 cursor-pointer", children: [
                /* @__PURE__ */ jsx("input", { type: "checkbox", checked: enableAiOptimization, onChange: (e) => setEnableAiOptimization(e.target.checked), className: "w-5 h-5 rounded border-[#E0E0E0] dark:border-[#404040] text-[#8B70F6] focus:ring-[#8B70F6]" }),
                /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-[#0D0D0D] dark:text-white", children: "Enable AI Schedule Optimization" })
              ] })
            ] }),
            /* @__PURE__ */ jsx("button", { onClick: handleSavePreferences, disabled: preferencesSaving, className: "flex items-center gap-2 px-6 py-3 bg-[#4ECDC4] text-white rounded-xl font-medium hover:bg-[#3EBCB4] transition-all disabled:opacity-50 disabled:cursor-not-allowed", children: preferencesSaving ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(Loader2, { size: 18, className: "animate-spin" }),
              /* @__PURE__ */ jsx("span", { children: "Saving..." })
            ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(Save, { size: 18 }),
              /* @__PURE__ */ jsx("span", { children: "Save Preferences" })
            ] }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-2xl p-6 border border-[#E0E0E0] dark:border-[#404040]", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-6", children: [
            /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-xl bg-[#FFA07A]/10 flex items-center justify-center", children: /* @__PURE__ */ jsx(Bell, { size: 20, className: "text-[#FFA07A]" }) }),
            /* @__PURE__ */ jsxs("div", { className: "flex-1", children: [
              /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white", children: "Notification Settings" }),
              /* @__PURE__ */ jsx("p", { className: "text-xs text-[#6F6E6B] dark:text-[#B0B0B0] mt-1", children: "We'll use your browser's push notifications to deliver alerts directly to your device." })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
            /* @__PURE__ */ jsxs("label", { className: "flex items-center justify-between cursor-pointer", children: [
              /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-[#0D0D0D] dark:text-white", children: "Email Reminders" }),
              /* @__PURE__ */ jsx("input", { type: "checkbox", checked: emailReminders, onChange: (e) => setEmailReminders(e.target.checked), className: "w-5 h-5 rounded border-[#E0E0E0] dark:border-[#404040] text-[#8B70F6] focus:ring-[#8B70F6]" })
            ] }),
            /* @__PURE__ */ jsxs("label", { className: "flex items-center justify-between cursor-pointer", children: [
              /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-[#0D0D0D] dark:text-white", children: "Daily Study Reminder" }),
              /* @__PURE__ */ jsx("input", { type: "checkbox", checked: dailyReminder, onChange: (e) => setDailyReminder(e.target.checked), className: "w-5 h-5 rounded border-[#E0E0E0] dark:border-[#404040] text-[#8B70F6] focus:ring-[#8B70F6]" })
            ] }),
            /* @__PURE__ */ jsxs("label", { className: "flex items-center justify-between cursor-pointer", children: [
              /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-[#0D0D0D] dark:text-white", children: "Exam Reminder Alerts" }),
              /* @__PURE__ */ jsx("input", { type: "checkbox", checked: examAlerts, onChange: (e) => setExamAlerts(e.target.checked), className: "w-5 h-5 rounded border-[#E0E0E0] dark:border-[#404040] text-[#8B70F6] focus:ring-[#8B70F6]" })
            ] }),
            /* @__PURE__ */ jsx("button", { onClick: handleSaveNotifications, disabled: notificationsSaving, className: "flex items-center gap-2 px-6 py-3 bg-[#FFA07A] text-white rounded-xl font-medium hover:bg-[#FF9060] transition-all disabled:opacity-50 disabled:cursor-not-allowed", children: notificationsSaving ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(Loader2, { size: 18, className: "animate-spin" }),
              /* @__PURE__ */ jsx("span", { children: "Saving..." })
            ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(Save, { size: 18 }),
              /* @__PURE__ */ jsx("span", { children: "Save Changes" })
            ] }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-2xl p-6 border border-[#E0E0E0] dark:border-[#404040]", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-6", children: [
            /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-xl bg-[#FFD93D]/10 flex items-center justify-center", children: /* @__PURE__ */ jsx(Palette, { size: 20, className: "text-[#FFD93D]" }) }),
            /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white", children: "Theme & Appearance" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-3 gap-4", children: [
            /* @__PURE__ */ jsxs("button", { onClick: () => handleThemeChange("light"), disabled: themeSaving, className: `p-6 rounded-xl border-2 transition-all ${theme === "light" ? "border-[#8B70F6] bg-[#8B70F6]/5" : "border-[#E0E0E0] dark:border-[#404040] hover:border-[#8B70F6]"}`, children: [
              /* @__PURE__ */ jsx(Sun, { size: 32, className: `mx-auto mb-2 ${theme === "light" ? "text-[#8B70F6]" : "text-[#6F6E6B] dark:text-[#B0B0B0]"}` }),
              /* @__PURE__ */ jsx("p", { className: `text-sm font-medium ${theme === "light" ? "text-[#8B70F6]" : "text-[#6F6E6B] dark:text-[#B0B0B0]"}`, children: "Light" })
            ] }),
            /* @__PURE__ */ jsxs("button", { onClick: () => handleThemeChange("dark"), disabled: themeSaving, className: `p-6 rounded-xl border-2 transition-all ${theme === "dark" ? "border-[#8B70F6] bg-[#8B70F6]/5" : "border-[#E0E0E0] dark:border-[#404040] hover:border-[#8B70F6]"}`, children: [
              /* @__PURE__ */ jsx(Moon, { size: 32, className: `mx-auto mb-2 ${theme === "dark" ? "text-[#8B70F6]" : "text-[#6F6E6B] dark:text-[#B0B0B0]"}` }),
              /* @__PURE__ */ jsx("p", { className: `text-sm font-medium ${theme === "dark" ? "text-[#8B70F6]" : "text-[#6F6E6B] dark:text-[#B0B0B0]"}`, children: "Dark" })
            ] }),
            /* @__PURE__ */ jsxs("button", { onClick: () => handleThemeChange("system"), disabled: themeSaving, className: `p-6 rounded-xl border-2 transition-all ${theme === "system" ? "border-[#8B70F6] bg-[#8B70F6]/5" : "border-[#E0E0E0] dark:border-[#404040] hover:border-[#8B70F6]"}`, children: [
              /* @__PURE__ */ jsx(Monitor, { size: 32, className: `mx-auto mb-2 ${theme === "system" ? "text-[#8B70F6]" : "text-[#6F6E6B] dark:text-[#B0B0B0]"}` }),
              /* @__PURE__ */ jsx("p", { className: `text-sm font-medium ${theme === "system" ? "text-[#8B70F6]" : "text-[#6F6E6B] dark:text-[#B0B0B0]"}`, children: "System" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-2xl p-6 border border-[#E0E0E0] dark:border-[#404040]", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-6", children: [
            /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-xl bg-[#FF6B6B]/10 flex items-center justify-center", children: /* @__PURE__ */ jsx(Shield, { size: 20, className: "text-[#FF6B6B]" }) }),
            /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white", children: "Account Management" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
            /* @__PURE__ */ jsxs("a", { href: "/account/logout", className: "flex items-center gap-3 px-6 py-3 bg-[#F5F4F0] dark:bg-[#262626] text-[#6F6E6B] dark:text-[#B0B0B0] rounded-xl font-medium hover:bg-[#E0E0E0] dark:hover:bg-[#404040] transition-all", children: [
              /* @__PURE__ */ jsx(LogOut, { size: 18 }),
              /* @__PURE__ */ jsx("span", { children: "Sign Out" })
            ] }),
            /* @__PURE__ */ jsxs("button", { onClick: () => setShowDeleteModal(true), className: "flex items-center gap-3 px-6 py-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl font-medium hover:bg-red-100 dark:hover:bg-red-900/30 transition-all", children: [
              /* @__PURE__ */ jsx(Trash2, { size: 18 }),
              /* @__PURE__ */ jsx("span", { children: "Delete Account" })
            ] })
          ] })
        ] })
      ] })
    ] }),
    showDeleteModal && /* @__PURE__ */ jsx("div", { className: "fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4", children: /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 max-w-md w-full border border-[#E0E0E0] dark:border-[#404040]", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
        /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center", children: /* @__PURE__ */ jsx(AlertTriangle, { size: 24, className: "text-red-600 dark:text-red-400" }) }),
        /* @__PURE__ */ jsx("h3", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white", children: "Delete Account?" })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0] mb-4", children: "This action cannot be undone. Your account will be permanently deleted, and you will lose access to all your data." }),
      /* @__PURE__ */ jsxs("p", { className: "text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: [
        "Type",
        " ",
        /* @__PURE__ */ jsx("span", { className: "text-red-600 dark:text-red-400 font-mono", children: "DELETE" }),
        " ",
        "to confirm:"
      ] }),
      /* @__PURE__ */ jsx("input", { type: "text", value: deleteConfirmation, onChange: (e) => setDeleteConfirmation(e.target.value), placeholder: "Type DELETE", className: "w-full px-4 py-3 rounded-xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500 mb-6 font-mono" }),
      /* @__PURE__ */ jsxs("div", { className: "flex gap-4", children: [
        /* @__PURE__ */ jsx("button", { onClick: handleDeleteAccount, disabled: isDeleting || deleteConfirmation !== "DELETE", className: "flex-1 px-6 py-3 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2", children: isDeleting ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Loader2, { size: 18, className: "animate-spin" }),
          /* @__PURE__ */ jsx("span", { children: "Deleting..." })
        ] }) : /* @__PURE__ */ jsx("span", { children: "Delete Account" }) }),
        /* @__PURE__ */ jsx("button", { onClick: () => {
          setShowDeleteModal(false);
          setDeleteConfirmation("");
        }, disabled: isDeleting, className: "flex-1 px-6 py-3 bg-[#F5F4F0] dark:bg-[#262626] text-[#6F6E6B] dark:text-[#B0B0B0] rounded-xl font-medium hover:bg-[#E0E0E0] dark:hover:bg-[#404040] transition-all disabled:opacity-50", children: "Cancel" })
      ] })
    ] }) })
  ] });
}
const page$2 = withComponentProps(function WrappedPage10(props) {
  return /* @__PURE__ */ jsx(RootLayout, {
    children: /* @__PURE__ */ jsx(SettingsPage, {
      ...props
    })
  });
});
const route10 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: page$2
}, Symbol.toStringTag, { value: "Module" }));
function SubjectsPage() {
  const queryClient2 = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [expandedSubject, setExpandedSubject] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const {
    data: subjectsData,
    isLoading
  } = useQuery({
    queryKey: ["subjects"],
    queryFn: async () => {
      const response = await fetch("/api/subjects");
      if (!response.ok) throw new Error("Failed to fetch subjects");
      return response.json();
    }
  });
  const subjects = (subjectsData == null ? void 0 : subjectsData.subjects) || [];
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`/api/subjects?id=${id}`, {
        method: "DELETE"
      });
      if (!response.ok) throw new Error("Failed to delete subject");
    },
    onMutate: async (id) => {
      await queryClient2.cancelQueries({
        queryKey: ["subjects"]
      });
      const previousSubjects = queryClient2.getQueryData(["subjects"]);
      queryClient2.setQueryData(["subjects"], (old) => {
        if (!(old == null ? void 0 : old.subjects)) return old;
        return {
          ...old,
          subjects: old.subjects.filter((s) => s.id !== id)
        };
      });
      return {
        previousSubjects
      };
    },
    onError: (err, variables, context) => {
      queryClient2.setQueryData(["subjects"], context.previousSubjects);
      toast.error("Failed to delete subject");
      console.error("Delete error:", err);
    },
    onSuccess: () => {
      toast.success("Subject deleted successfully");
      setDeleteConfirm(null);
    },
    onSettled: () => {
      queryClient2.invalidateQueries({
        queryKey: ["subjects"]
      });
      queryClient2.invalidateQueries({
        queryKey: ["tasks"]
      });
    }
  });
  const handleDelete = (id) => {
    deleteMutation.mutate(id);
  };
  const handleEdit = (subject) => {
    setEditingSubject(subject);
  };
  return /* @__PURE__ */ jsx(DashboardLayout, { children: /* @__PURE__ */ jsxs("div", { className: "max-w-7xl mx-auto", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-8", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h1", { className: "text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-libre-caslon", children: "Subjects" }),
        /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0]", children: "Manage your study subjects and topics" })
      ] }),
      /* @__PURE__ */ jsxs("button", { onClick: () => setIsCreating(true), className: "px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors flex items-center gap-2", children: [
        /* @__PURE__ */ jsx(Plus, { size: 20 }),
        "Add Subject"
      ] })
    ] }),
    isLoading ? /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: [1, 2, 3].map((i) => /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] animate-pulse", children: [
      /* @__PURE__ */ jsx("div", { className: "h-6 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl w-3/4 mb-4" }),
      /* @__PURE__ */ jsx("div", { className: "h-4 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl w-1/2 mb-2" }),
      /* @__PURE__ */ jsx("div", { className: "h-4 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl w-2/3" })
    ] }, i)) }) : subjects.length === 0 ? (
      /* Empty State */
      /* @__PURE__ */ jsxs("div", { className: "text-center py-20", children: [
        /* @__PURE__ */ jsx("div", { className: "w-24 h-24 bg-[#8B70F6]/10 rounded-full flex items-center justify-center mx-auto mb-6", children: /* @__PURE__ */ jsx(Book, { size: 48, className: "text-[#8B70F6]" }) }),
        /* @__PURE__ */ jsx("h3", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white mb-2", children: "No subjects yet" }),
        /* @__PURE__ */ jsx("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0] mb-8 max-w-md mx-auto", children: "Get started by adding your first subject. You can track topics, exam dates, and tasks for each subject." }),
        /* @__PURE__ */ jsxs("button", { onClick: () => setIsCreating(true), className: "px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors inline-flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(Plus, { size: 20 }),
          "Add Your First Subject"
        ] })
      ] })
    ) : (
      /* Subjects Grid */
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-8", children: subjects.map((subject) => /* @__PURE__ */ jsx(SubjectCard, { subject, isExpanded: expandedSubject === subject.id, onToggleExpand: () => setExpandedSubject(expandedSubject === subject.id ? null : subject.id), onEdit: () => handleEdit(subject), onDelete: () => setDeleteConfirm(subject) }, subject.id)) })
    ),
    (isCreating || editingSubject) && /* @__PURE__ */ jsx(SubjectModal, { subject: editingSubject, onClose: () => {
      setIsCreating(false);
      setEditingSubject(null);
    }, onSuccess: () => {
      queryClient2.invalidateQueries({
        queryKey: ["subjects"]
      });
      setIsCreating(false);
      setEditingSubject(null);
    } }),
    deleteConfirm && /* @__PURE__ */ jsx(DeleteConfirmModal, { subject: deleteConfirm, onConfirm: () => handleDelete(deleteConfirm.id), onCancel: () => setDeleteConfirm(null), isDeleting: deleteMutation.isPending })
  ] }) });
}
function SubjectCard({
  subject,
  isExpanded,
  onToggleExpand,
  onEdit,
  onDelete
}) {
  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };
  const topics = (() => {
    try {
      return subject.weak_areas ? JSON.parse(subject.weak_areas) : [];
    } catch {
      return subject.weak_areas ? subject.weak_areas.split(",").map((t) => t.trim()) : [];
    }
  })();
  const topicCount = Array.isArray(topics) ? topics.length : 0;
  const isExamSoon = subject.exam_date && new Date(subject.exam_date) <= new Date(Date.now() + 14 * 24 * 60 * 60 * 1e3);
  return /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E0E0E0] dark:border-[#404040] overflow-hidden group transition-all hover:shadow-lg", children: [
    /* @__PURE__ */ jsx("div", { className: "h-2", style: {
      backgroundColor: subject.color || "#8B70F6"
    } }),
    /* @__PURE__ */ jsxs("div", { className: "p-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between mb-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
          /* @__PURE__ */ jsx("h3", { className: "text-xl font-bold text-[#0D0D0D] dark:text-white mb-2 truncate", children: subject.name }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2 mb-3", children: [
            subject.is_weak && /* @__PURE__ */ jsxs("span", { className: "px-2 py-1 rounded-lg text-xs font-medium bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 flex items-center gap-1", children: [
              /* @__PURE__ */ jsx(AlertTriangle, { size: 12 }),
              "Needs Focus"
            ] }),
            topicCount > 0 && /* @__PURE__ */ jsxs("span", { className: "px-2 py-1 rounded-lg text-xs font-medium bg-[#8B70F6]/10 text-[#8B70F6]", children: [
              topicCount,
              " ",
              topicCount === 1 ? "topic" : "topics"
            ] }),
            subject.pending_tasks_count > 0 && /* @__PURE__ */ jsxs("span", { className: "px-2 py-1 rounded-lg text-xs font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400", children: [
              subject.pending_tasks_count,
              " pending"
            ] })
          ] }),
          subject.exam_date && /* @__PURE__ */ jsxs("div", { className: `flex items-center gap-2 text-sm ${isExamSoon ? "text-red-600 dark:text-red-400 font-medium" : "text-[#6F6E6B] dark:text-[#B0B0B0]"}`, children: [
            /* @__PURE__ */ jsx(Calendar, { size: 14 }),
            "Exam: ",
            formatDate(subject.exam_date),
            isExamSoon && " (Soon!)"
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2", children: [
          /* @__PURE__ */ jsx("button", { onClick: onEdit, className: "p-2 rounded-xl hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-colors", children: /* @__PURE__ */ jsx(Edit, { size: 16, className: "text-[#6F6E6B] dark:text-[#B0B0B0]" }) }),
          /* @__PURE__ */ jsx("button", { onClick: onDelete, className: "p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors", children: /* @__PURE__ */ jsx(Trash2, { size: 16, className: "text-red-600 dark:text-red-400" }) })
        ] })
      ] }),
      topicCount > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("button", { onClick: onToggleExpand, className: "w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-colors", children: [
          /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-[#0D0D0D] dark:text-white", children: "View Topics" }),
          isExpanded ? /* @__PURE__ */ jsx(ChevronUp, { size: 16, className: "text-[#6F6E6B] dark:text-[#B0B0B0]" }) : /* @__PURE__ */ jsx(ChevronDown, { size: 16, className: "text-[#6F6E6B] dark:text-[#B0B0B0]" })
        ] }),
        isExpanded && /* @__PURE__ */ jsx("div", { className: "mt-3 space-y-2 bg-[#F5F4F0] dark:bg-[#262626] rounded-xl p-3", children: topics.map((topic, index) => /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-sm text-[#0D0D0D] dark:text-white", children: [
          /* @__PURE__ */ jsx(CheckCircle2, { size: 14, className: "text-[#8B70F6] flex-shrink-0" }),
          /* @__PURE__ */ jsx("span", { children: topic })
        ] }, index)) })
      ] })
    ] })
  ] });
}
function SubjectModal({
  subject,
  onClose,
  onSuccess
}) {
  const isEditing = !!subject;
  const [formData, setFormData] = useState({
    name: (subject == null ? void 0 : subject.name) || "",
    exam_date: (subject == null ? void 0 : subject.exam_date) || "",
    color: (subject == null ? void 0 : subject.color) || "#8B70F6",
    is_weak: (subject == null ? void 0 : subject.is_weak) || false,
    topics: (() => {
      try {
        return (subject == null ? void 0 : subject.weak_areas) ? JSON.parse(subject.weak_areas) : [];
      } catch {
        return (subject == null ? void 0 : subject.weak_areas) ? subject.weak_areas.split(",").map((t) => t.trim()) : [];
      }
    })()
  });
  const [newTopic, setNewTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const handleAddTopic = () => {
    if (newTopic.trim() && !formData.topics.includes(newTopic.trim())) {
      setFormData({
        ...formData,
        topics: [...formData.topics, newTopic.trim()]
      });
      setNewTopic("");
    }
  };
  const handleRemoveTopic = (index) => {
    setFormData({
      ...formData,
      topics: formData.topics.filter((_, i) => i !== index)
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const url = "/api/subjects";
      const method = isEditing ? "PUT" : "POST";
      const body = isEditing ? {
        id: subject.id,
        ...formData
      } : formData;
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to save subject");
      }
      toast.success(isEditing ? "Subject updated!" : "Subject created!");
      onSuccess();
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
      setLoading(false);
    }
  };
  const colorPresets = ["#8B70F6", "#FF6B6B", "#4ECDC4", "#FFA07A", "#98D8C8", "#F7B731", "#5F27CD", "#00D2D3"];
  return /* @__PURE__ */ jsx("div", { className: "fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50", children: /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-6", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white", children: isEditing ? "Edit Subject" : "Add Subject" }),
      /* @__PURE__ */ jsx("button", { onClick: onClose, className: "p-2 rounded-2xl hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-colors", children: /* @__PURE__ */ jsx(X, { size: 24, className: "text-[#6F6E6B] dark:text-[#B0B0B0]" }) })
    ] }),
    /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Subject Name *" }),
        /* @__PURE__ */ jsx("input", { type: "text", required: true, value: formData.name, onChange: (e) => setFormData({
          ...formData,
          name: e.target.value
        }), placeholder: "e.g., Advanced Mathematics", className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]" })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Exam Date" }),
        /* @__PURE__ */ jsx("input", { type: "date", value: formData.exam_date, onChange: (e) => setFormData({
          ...formData,
          exam_date: e.target.value
        }), className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]" })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Color Theme" }),
        /* @__PURE__ */ jsx("div", { className: "flex items-center gap-3", children: colorPresets.map((color) => /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setFormData({
          ...formData,
          color
        }), className: `w-10 h-10 rounded-full transition-all ${formData.color === color ? "ring-4 ring-offset-2 ring-[#8B70F6] scale-110" : "hover:scale-105"}`, style: {
          backgroundColor: color
        } }, color)) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-4 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626]", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsx(AlertTriangle, { size: 20, className: "text-yellow-600 dark:text-yellow-400" }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "font-medium text-[#0D0D0D] dark:text-white", children: "Mark as Weak Subject" }),
            /* @__PURE__ */ jsx("div", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0]", children: "This subject needs extra focus" })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("label", { className: "relative inline-flex items-center cursor-pointer", children: [
          /* @__PURE__ */ jsx("input", { type: "checkbox", checked: formData.is_weak, onChange: (e) => setFormData({
            ...formData,
            is_weak: e.target.checked
          }), className: "sr-only peer" }),
          /* @__PURE__ */ jsx("div", { className: "w-11 h-6 bg-[#E0E0E0] dark:bg-[#404040] peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#8B70F6]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#8B70F6]" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Topics" }),
        /* @__PURE__ */ jsxs("div", { className: "flex gap-2 mb-3", children: [
          /* @__PURE__ */ jsx("input", { type: "text", value: newTopic, onChange: (e) => setNewTopic(e.target.value), onKeyPress: (e) => e.key === "Enter" && (e.preventDefault(), handleAddTopic()), placeholder: "Add a topic...", className: "flex-1 px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]" }),
          /* @__PURE__ */ jsx("button", { type: "button", onClick: handleAddTopic, className: "px-4 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors", children: /* @__PURE__ */ jsx(Plus, { size: 20 }) })
        ] }),
        formData.topics.length > 0 && /* @__PURE__ */ jsx("div", { className: "space-y-2 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl p-3", children: formData.topics.map((topic, index) => /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between bg-white dark:bg-[#1E1E1E] rounded-xl px-3 py-2", children: [
          /* @__PURE__ */ jsx("span", { className: "text-sm text-[#0D0D0D] dark:text-white", children: topic }),
          /* @__PURE__ */ jsx("button", { type: "button", onClick: () => handleRemoveTopic(index), className: "p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors", children: /* @__PURE__ */ jsx(X, { size: 14, className: "text-red-600 dark:text-red-400" }) })
        ] }, index)) })
      ] }),
      error && /* @__PURE__ */ jsx("div", { className: "rounded-2xl bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-600 dark:text-red-400", children: error }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 pt-4", children: [
        /* @__PURE__ */ jsx("button", { type: "button", onClick: onClose, className: "flex-1 px-6 py-3 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white font-medium hover:bg-[#ECEAE7] dark:hover:bg-[#333333] transition-colors", children: "Cancel" }),
        /* @__PURE__ */ jsx("button", { type: "submit", disabled: loading, className: "flex-1 px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors disabled:opacity-50", children: loading ? "Saving..." : isEditing ? "Save Changes" : "Create Subject" })
      ] })
    ] })
  ] }) });
}
function DeleteConfirmModal({
  subject,
  onConfirm,
  onCancel,
  isDeleting
}) {
  return /* @__PURE__ */ jsx("div", { className: "fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50", children: /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 max-w-md w-full", children: [
    /* @__PURE__ */ jsx("div", { className: "w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4", children: /* @__PURE__ */ jsx(AlertTriangle, { size: 32, className: "text-red-600 dark:text-red-400" }) }),
    /* @__PURE__ */ jsx("h3", { className: "text-xl font-bold text-[#0D0D0D] dark:text-white text-center mb-2", children: "Delete Subject?" }),
    /* @__PURE__ */ jsxs("p", { className: "text-[#6F6E6B] dark:text-[#B0B0B0] text-center mb-6", children: [
      "Are you sure you want to delete ",
      /* @__PURE__ */ jsx("strong", { children: subject.name }),
      "? This will also delete all related tasks. This action cannot be undone."
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsx("button", { onClick: onCancel, disabled: isDeleting, className: "flex-1 px-6 py-3 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white font-medium hover:bg-[#ECEAE7] dark:hover:bg-[#333333] transition-colors disabled:opacity-50", children: "Cancel" }),
      /* @__PURE__ */ jsx("button", { onClick: onConfirm, disabled: isDeleting, className: "flex-1 px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-medium transition-colors disabled:opacity-50", children: isDeleting ? "Deleting..." : "Delete" })
    ] })
  ] }) });
}
const page$1 = withComponentProps(function WrappedPage11(props) {
  return /* @__PURE__ */ jsx(RootLayout, {
    children: /* @__PURE__ */ jsx(SubjectsPage, {
      ...props
    })
  });
});
const route11 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: page$1
}, Symbol.toStringTag, { value: "Module" }));
function TasksPage() {
  const queryClient2 = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [draggedTask, setDraggedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const {
    data: tasksData,
    isLoading
  } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const response = await fetch("/api/tasks");
      if (!response.ok) throw new Error("Failed to fetch tasks");
      return response.json();
    }
  });
  const {
    data: subjectsData
  } = useQuery({
    queryKey: ["subjects"],
    queryFn: async () => {
      const response = await fetch("/api/subjects");
      if (!response.ok) throw new Error("Failed to fetch subjects");
      return response.json();
    }
  });
  const tasks = (tasksData == null ? void 0 : tasksData.tasks) || [];
  const subjects = (subjectsData == null ? void 0 : subjectsData.subjects) || [];
  const groupedTasks = {
    todo: tasks.filter((t) => t.status === "todo"),
    in_progress: tasks.filter((t) => t.status === "in_progress"),
    completed: tasks.filter((t) => t.status === "completed")
  };
  const updateTaskMutation = useMutation({
    mutationFn: async ({
      id,
      updates
    }) => {
      const response = await fetch("/api/tasks", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id,
          ...updates
        })
      });
      if (!response.ok) throw new Error("Failed to update task");
      return response.json();
    },
    onMutate: async ({
      id,
      updates
    }) => {
      await queryClient2.cancelQueries({
        queryKey: ["tasks"]
      });
      const previousTasks = queryClient2.getQueryData(["tasks"]);
      queryClient2.setQueryData(["tasks"], (old) => {
        if (!(old == null ? void 0 : old.tasks)) return old;
        return {
          ...old,
          tasks: old.tasks.map((task) => task.id === id ? {
            ...task,
            ...updates
          } : task)
        };
      });
      if (updates.status === "completed") {
        fetch("/api/analytics", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            event_type: "task_completed",
            event_data: {
              task_id: id
            }
          })
        }).catch(console.error);
      }
      return {
        previousTasks
      };
    },
    onError: (err, variables, context) => {
      queryClient2.setQueryData(["tasks"], context.previousTasks);
      console.error("Failed to update task:", err);
    },
    onSettled: () => {
      queryClient2.invalidateQueries({
        queryKey: ["tasks"]
      });
      queryClient2.invalidateQueries({
        queryKey: ["analytics"]
      });
    }
  });
  const deleteTaskMutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`/api/tasks?id=${id}`, {
        method: "DELETE"
      });
      if (!response.ok) throw new Error("Failed to delete task");
    },
    onSuccess: () => {
      queryClient2.invalidateQueries({
        queryKey: ["tasks"]
      });
    }
  });
  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = "move";
  };
  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };
  const handleDrop = (e, newStatus) => {
    e.preventDefault();
    if (draggedTask && draggedTask.status !== newStatus) {
      updateTaskMutation.mutate({
        id: draggedTask.id,
        updates: {
          status: newStatus
        }
      });
    }
    setDraggedTask(null);
  };
  const handleDeleteTask = (id) => {
    if (confirm("Are you sure you want to delete this task?")) {
      deleteTaskMutation.mutate(id);
    }
  };
  const columns = [{
    id: "todo",
    title: "Pending",
    color: "#8B70F6",
    tasks: groupedTasks.todo
  }, {
    id: "in_progress",
    title: "In Progress",
    color: "#FFA07A",
    tasks: groupedTasks.in_progress
  }, {
    id: "completed",
    title: "Completed",
    color: "#4ECDC4",
    tasks: groupedTasks.completed
  }];
  return /* @__PURE__ */ jsxs(DashboardLayout, { children: [
    /* @__PURE__ */ jsxs("div", { className: "jsx-440560300 max-w-7xl mx-auto", children: [
      /* @__PURE__ */ jsxs("div", { className: "jsx-440560300 flex items-center justify-between mb-8", children: [
        /* @__PURE__ */ jsxs("div", { className: "jsx-440560300", children: [
          /* @__PURE__ */ jsx("h1", { className: "jsx-440560300 text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-libre-caslon", children: "Tasks" }),
          /* @__PURE__ */ jsxs("p", { className: "jsx-440560300 text-[#6F6E6B] dark:text-[#B0B0B0]", children: [
            tasks.length,
            " total tasks"
          ] })
        ] }),
        /* @__PURE__ */ jsxs("button", { onClick: () => setIsCreating(true), className: "jsx-440560300 px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(Plus, { size: 20 }),
          "New Task"
        ] })
      ] }),
      isLoading ? /* @__PURE__ */ jsx("div", { className: "jsx-440560300 flex items-center justify-center py-20", children: /* @__PURE__ */ jsx("div", { style: {
        animation: "spin 1s linear infinite"
      }, className: "jsx-440560300 w-16 h-16 border-4 border-[#8B70F6] border-t-transparent rounded-full" }) }) : /* @__PURE__ */ jsx("div", { className: "jsx-440560300 grid grid-cols-1 lg:grid-cols-3 gap-6 pb-8 overflow-x-auto", children: columns.map((column) => /* @__PURE__ */ jsxs("div", { onDragOver: handleDragOver, onDrop: (e) => handleDrop(e, column.id), className: "jsx-440560300 bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] min-w-[300px]", children: [
        /* @__PURE__ */ jsxs("div", { className: "jsx-440560300 flex items-center justify-between mb-4", children: [
          /* @__PURE__ */ jsxs("div", { className: "jsx-440560300 flex items-center gap-3", children: [
            /* @__PURE__ */ jsx("div", { style: {
              backgroundColor: column.color
            }, className: "jsx-440560300 w-3 h-3 rounded-full" }),
            /* @__PURE__ */ jsx("h2", { className: "jsx-440560300 text-xl font-bold text-[#0D0D0D] dark:text-white", children: column.title })
          ] }),
          /* @__PURE__ */ jsx("span", { className: "jsx-440560300 px-3 py-1 rounded-full bg-[#F5F4F0] dark:bg-[#262626] text-sm font-medium text-[#6F6E6B] dark:text-[#B0B0B0]", children: column.tasks.length })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "jsx-440560300 space-y-3 min-h-[400px]", children: column.tasks.length === 0 ? /* @__PURE__ */ jsx("div", { className: "jsx-440560300 text-center py-12", children: /* @__PURE__ */ jsx("p", { className: "jsx-440560300 text-[#6F6E6B] dark:text-[#B0B0B0] text-sm", children: "No tasks yet" }) }) : column.tasks.map((task) => /* @__PURE__ */ jsx(TaskCard, { task, onDragStart: handleDragStart, onEdit: setEditingTask, onDelete: handleDeleteTask }, task.id)) })
      ] }, column.id)) }),
      (isCreating || editingTask) && /* @__PURE__ */ jsx(TaskModal, { task: editingTask, subjects, onClose: () => {
        setIsCreating(false);
        setEditingTask(null);
      }, onSuccess: () => {
        queryClient2.invalidateQueries({
          queryKey: ["tasks"]
        });
        setIsCreating(false);
        setEditingTask(null);
      } })
    ] }),
    /* @__PURE__ */ jsx(_JSXStyle, { id: "440560300", children: ["@-webkit-keyframes spin{from{-webkit-transform:rotate(0deg);-ms-transform:rotate(0deg);transform:rotate(0deg);}to{-webkit-transform:rotate(360deg);-ms-transform:rotate(360deg);transform:rotate(360deg);}}", "@keyframes spin{from{-webkit-transform:rotate(0deg);-ms-transform:rotate(0deg);transform:rotate(0deg);}to{-webkit-transform:rotate(360deg);-ms-transform:rotate(360deg);transform:rotate(360deg);}}"] })
  ] });
}
function TaskCard({
  task,
  onDragStart,
  onEdit,
  onDelete
}) {
  const priorityColors = {
    low: "#4ECDC4",
    medium: "#FFA07A",
    high: "#FF6B6B"
  };
  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const today = /* @__PURE__ */ new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric"
      });
    }
  };
  const isOverdue = task.due_date && new Date(task.due_date) < /* @__PURE__ */ new Date() && task.status !== "completed";
  return /* @__PURE__ */ jsxs("div", { draggable: true, onDragStart: (e) => onDragStart(e, task), className: "bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl p-4 cursor-move hover:bg-[#ECEAE7] dark:hover:bg-[#333333] transition-all group", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between mb-3", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
        /* @__PURE__ */ jsx("h3", { className: "font-semibold text-[#0D0D0D] dark:text-white mb-1 truncate", children: task.title }),
        task.description && /* @__PURE__ */ jsx("p", { className: "text-sm text-[#6F6E6B] dark:text-[#B0B0B0] line-clamp-2", children: task.description })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2", children: [
        /* @__PURE__ */ jsx("button", { onClick: () => onEdit(task), className: "p-1.5 rounded-lg hover:bg-[#E0E0E0] dark:hover:bg-[#404040] transition-colors", children: /* @__PURE__ */ jsx(Edit, { size: 14, className: "text-[#6F6E6B] dark:text-[#B0B0B0]" }) }),
        /* @__PURE__ */ jsx("button", { onClick: () => onDelete(task.id), className: "p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors", children: /* @__PURE__ */ jsx(Trash2, { size: 14, className: "text-red-600 dark:text-red-400" }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
      task.subject_name && /* @__PURE__ */ jsx("span", { className: "px-2 py-1 rounded-lg text-xs font-medium text-white", style: {
        backgroundColor: task.subject_color || "#8B70F6"
      }, children: task.subject_name }),
      /* @__PURE__ */ jsxs("span", { className: "px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1", style: {
        backgroundColor: priorityColors[task.priority] + "20",
        color: priorityColors[task.priority]
      }, children: [
        /* @__PURE__ */ jsx(Flag, { size: 12 }),
        task.priority
      ] }),
      task.is_revision && /* @__PURE__ */ jsxs("span", { className: "px-2 py-1 rounded-lg text-xs font-medium bg-[#8B70F6]/20 text-[#8B70F6] flex items-center gap-1", children: [
        /* @__PURE__ */ jsx(RotateCcw, { size: 12 }),
        "Rev ",
        task.revision_number
      ] }),
      task.due_date && /* @__PURE__ */ jsxs("span", { className: `px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1 ${isOverdue ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400" : "bg-[#E0E0E0] dark:bg-[#404040] text-[#6F6E6B] dark:text-[#B0B0B0]"}`, children: [
        /* @__PURE__ */ jsx(Calendar, { size: 12 }),
        formatDate(task.due_date)
      ] })
    ] })
  ] });
}
function TaskModal({
  task,
  subjects,
  onClose,
  onSuccess
}) {
  const isEditing = !!task;
  const [formData, setFormData] = useState({
    title: (task == null ? void 0 : task.title) || "",
    description: (task == null ? void 0 : task.description) || "",
    subject_id: (task == null ? void 0 : task.subject_id) || "",
    due_date: (task == null ? void 0 : task.due_date) || "",
    priority: (task == null ? void 0 : task.priority) || "medium",
    status: (task == null ? void 0 : task.status) || "todo"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const url = isEditing ? "/api/tasks" : "/api/tasks";
      const method = isEditing ? "PUT" : "POST";
      const body = isEditing ? {
        id: task.id,
        ...formData
      } : formData;
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });
      if (!response.ok) throw new Error("Failed to save task");
      onSuccess();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };
  return /* @__PURE__ */ jsx("div", { className: "fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50", children: /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-6", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold text-[#0D0D0D] dark:text-white", children: isEditing ? "Edit Task" : "New Task" }),
      /* @__PURE__ */ jsx("button", { onClick: onClose, className: "p-2 rounded-2xl hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-colors", children: /* @__PURE__ */ jsx(X, { size: 24, className: "text-[#6F6E6B] dark:text-[#B0B0B0]" }) })
    ] }),
    /* @__PURE__ */ jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Task Title *" }),
        /* @__PURE__ */ jsx("input", { type: "text", required: true, value: formData.title, onChange: (e) => setFormData({
          ...formData,
          title: e.target.value
        }), placeholder: "e.g., Study Chapter 5 - Calculus", className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]" })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Description" }),
        /* @__PURE__ */ jsx("textarea", { value: formData.description, onChange: (e) => setFormData({
          ...formData,
          description: e.target.value
        }), placeholder: "Add task details...", rows: "3", className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6] resize-none" })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-5", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Subject" }),
          /* @__PURE__ */ jsxs("select", { value: formData.subject_id, onChange: (e) => setFormData({
            ...formData,
            subject_id: e.target.value
          }), className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]", children: [
            /* @__PURE__ */ jsx("option", { value: "", children: "No subject" }),
            subjects.map((subject) => /* @__PURE__ */ jsx("option", { value: subject.id, children: subject.name }, subject.id))
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Due Date" }),
          /* @__PURE__ */ jsx("input", { type: "date", value: formData.due_date, onChange: (e) => setFormData({
            ...formData,
            due_date: e.target.value
          }), className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-5", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Priority" }),
          /* @__PURE__ */ jsxs("select", { value: formData.priority, onChange: (e) => setFormData({
            ...formData,
            priority: e.target.value
          }), className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]", children: [
            /* @__PURE__ */ jsx("option", { value: "low", children: "Low" }),
            /* @__PURE__ */ jsx("option", { value: "medium", children: "Medium" }),
            /* @__PURE__ */ jsx("option", { value: "high", children: "High" })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2", children: "Status" }),
          /* @__PURE__ */ jsxs("select", { value: formData.status, onChange: (e) => setFormData({
            ...formData,
            status: e.target.value
          }), className: "w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]", children: [
            /* @__PURE__ */ jsx("option", { value: "todo", children: "Pending" }),
            /* @__PURE__ */ jsx("option", { value: "in_progress", children: "In Progress" }),
            /* @__PURE__ */ jsx("option", { value: "completed", children: "Completed" })
          ] })
        ] })
      ] }),
      error && /* @__PURE__ */ jsx("div", { className: "rounded-2xl bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-600 dark:text-red-400", children: error }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 pt-4", children: [
        /* @__PURE__ */ jsx("button", { type: "button", onClick: onClose, className: "flex-1 px-6 py-3 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white font-medium hover:bg-[#ECEAE7] dark:hover:bg-[#333333] transition-colors", children: "Cancel" }),
        /* @__PURE__ */ jsx("button", { type: "submit", disabled: loading, className: "flex-1 px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors disabled:opacity-50", children: loading ? "Saving..." : isEditing ? "Save Changes" : "Create Task" })
      ] })
    ] })
  ] }) });
}
const page = withComponentProps(function WrappedPage12(props) {
  return /* @__PURE__ */ jsx(RootLayout, {
    children: /* @__PURE__ */ jsx(TasksPage, {
      ...props
    })
  });
});
const route12 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: page
}, Symbol.toStringTag, { value: "Module" }));
async function loader({
  params
}) {
  const matches = await fg("src/**/page.{js,jsx,ts,tsx}");
  return {
    path: `/${params["*"]}`,
    pages: matches.sort((a, b) => a.length - b.length).map((match) => {
      const url = match.replace("src/app", "").replace(/\/page\.(js|jsx|ts|tsx)$/, "") || "/";
      const path = url.replaceAll("[", "").replaceAll("]", "");
      const displayPath = path === "/" ? "Homepage" : path;
      return {
        url,
        path: displayPath
      };
    })
  };
}
const notFound = withComponentProps(function CreateDefaultNotFoundPage({
  loaderData
}) {
  var _a;
  const [siteMap, setSitemap] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    if (typeof window !== "undefined" && window.parent && window.parent !== window) {
      const handler = (event) => {
        if (event.data.type === "sandbox:sitemap") {
          window.removeEventListener("message", handler);
          setSitemap(event.data.sitemap);
        }
      };
      window.parent.postMessage({
        type: "sandbox:sitemap"
      }, "*");
      window.addEventListener("message", handler);
      return () => {
        window.removeEventListener("message", handler);
      };
    }
  }, []);
  const missingPath = loaderData.path.replace(/^\//, "");
  const existingRoutes = loaderData.pages.map((page2) => ({
    path: page2.path,
    url: page2.url
  }));
  const handleBack = () => {
    navigate("/");
  };
  const handleSearch = (value) => {
    if (!siteMap) {
      const path = `/${value}`;
      navigate(path);
    } else {
      navigate(value);
    }
  };
  const handleCreatePage = useCallback(() => {
    window.parent.postMessage({
      type: "sandbox:web:create",
      path: missingPath,
      view: "web"
    }, "*");
  }, [missingPath]);
  return /* @__PURE__ */ jsxs("div", {
    className: "flex sm:w-full w-screen sm:min-w-[850px] flex-col",
    children: [/* @__PURE__ */ jsxs("div", {
      className: "flex w-full items-center gap-2 p-5",
      children: [/* @__PURE__ */ jsx("button", {
        type: "button",
        onClick: handleBack,
        className: "flex items-center justify-center w-10 h-10 rounded-md",
        children: /* @__PURE__ */ jsxs("svg", {
          width: "18",
          height: "18",
          viewBox: "0 0 18 18",
          fill: "none",
          xmlns: "http://www.w3.org/2000/svg",
          "aria-label": "Back",
          role: "img",
          children: [/* @__PURE__ */ jsx("path", {
            d: "M8.5957 2.65435L2.25005 9L8.5957 15.3457",
            stroke: "currentColor",
            strokeWidth: "1.5",
            strokeLinecap: "round",
            strokeLinejoin: "round"
          }), /* @__PURE__ */ jsx("path", {
            d: "M2.25007 9L15.75 9",
            stroke: "currentColor",
            strokeWidth: "1.5",
            strokeLinecap: "round",
            strokeLinejoin: "round"
          })]
        })
      }), /* @__PURE__ */ jsxs("div", {
        className: "flex flex-row divide-x divide-gray-200 rounded-[8px] h-8 w-[300px] border border-gray-200 bg-gray-50 text-gray-500",
        children: [/* @__PURE__ */ jsx("div", {
          className: "flex items-center px-[14px] py-[5px]",
          children: /* @__PURE__ */ jsx("span", {
            children: "/"
          })
        }), /* @__PURE__ */ jsx("div", {
          className: "flex items-center min-w-0",
          children: /* @__PURE__ */ jsx("p", {
            className: "border-0 bg-transparent px-3 py-2 focus:outline-none truncate max-w-[300px]",
            style: {
              minWidth: 0
            },
            title: missingPath,
            children: missingPath
          })
        })]
      })]
    }), /* @__PURE__ */ jsxs("div", {
      className: "flex flex-grow flex-col items-center justify-center pt-[100px] text-center gap-[20px]",
      children: [/* @__PURE__ */ jsx("h1", {
        className: "text-4xl font-medium text-gray-900 px-2",
        children: "Uh-oh! This page doesn't exist (yet)."
      }), /* @__PURE__ */ jsxs("p", {
        className: "pt-4 pb-12 px-2 text-gray-500",
        children: ['Looks like "', /* @__PURE__ */ jsxs("span", {
          className: "font-bold",
          children: ["/", missingPath]
        }), `" isn't part of your project. But no worries, you've got options!`]
      }), /* @__PURE__ */ jsx("div", {
        className: "px-[20px] w-full",
        children: /* @__PURE__ */ jsxs("div", {
          className: "flex flex-row justify-center items-center w-full max-w-[800px] mx-auto border border-gray-200 rounded-lg p-[20px] mb-[40px] gap-[20px]",
          children: [/* @__PURE__ */ jsxs("div", {
            className: "flex flex-col gap-[5px] items-start self-start w-1/2",
            children: [/* @__PURE__ */ jsx("p", {
              className: "text-sm text-black text-left",
              children: "Build it from scratch"
            }), /* @__PURE__ */ jsxs("p", {
              className: "text-sm text-gray-500 text-left",
              children: ['Create a new page to live at "', /* @__PURE__ */ jsxs("span", {
                children: ["/", missingPath]
              }), '"']
            })]
          }), /* @__PURE__ */ jsx("div", {
            className: "flex flex-row items-center justify-end w-1/2",
            children: /* @__PURE__ */ jsx("button", {
              type: "button",
              className: "bg-black text-white px-[10px] py-[5px] rounded-md",
              onClick: () => handleCreatePage(),
              children: "Create Page"
            })
          })]
        })
      }), /* @__PURE__ */ jsx("div", {
        className: "pb-20 lg:pb-[80px]",
        children: /* @__PURE__ */ jsx("p", {
          className: "flex items-center text-gray-500",
          children: "Check out all your project's routes here ↓"
        })
      }), siteMap ? /* @__PURE__ */ jsx("div", {
        className: "flex flex-col justify-center items-center w-full px-[50px]",
        children: /* @__PURE__ */ jsxs("div", {
          className: "flex flex-col justify-between items-center w-full max-w-[600px] gap-[10px]",
          children: [/* @__PURE__ */ jsx("p", {
            className: "text-sm text-gray-300 pb-[10px] self-start p-4",
            children: "PAGES"
          }), (_a = siteMap.webPages) == null ? void 0 : _a.map((route) => /* @__PURE__ */ jsxs("button", {
            type: "button",
            onClick: () => handleSearch(route.cleanRoute || ""),
            className: "flex flex-row justify-between text-center items-center p-4 rounded-lg bg-white shadow-sm w-full hover:bg-gray-50",
            children: [/* @__PURE__ */ jsx("h3", {
              className: "font-medium text-gray-900",
              children: route.name
            }), /* @__PURE__ */ jsx("p", {
              className: "text-sm text-gray-400",
              children: route.cleanRoute
            })]
          }, route.id))]
        })
      }) : /* @__PURE__ */ jsx("div", {
        className: "flex flex-wrap gap-3 w-full max-w-[80rem] mx-auto pb-5 px-2",
        children: existingRoutes.map((route) => /* @__PURE__ */ jsx("div", {
          className: "flex flex-col flex-grow basis-full sm:basis-[calc(50%-0.375rem)] xl:basis-[calc(33.333%-0.5rem)]",
          children: /* @__PURE__ */ jsxs("div", {
            className: "w-full flex-1 flex flex-col items-center ",
            children: [/* @__PURE__ */ jsx("div", {
              className: "relative w-full max-w-[350px] h-48 sm:h-56 lg:h-64 overflow-hidden rounded-[8px] border border-comeback-gray-75 transition-all group-hover:shadow-md",
              children: /* @__PURE__ */ jsx("button", {
                type: "button",
                onClick: () => handleSearch(route.url.replace(/^\//, "")),
                className: "h-full w-full rounded-[8px] bg-gray-50 bg-cover"
              })
            }), /* @__PURE__ */ jsx("p", {
              className: "pt-3 text-left text-gray-500 w-full max-w-[350px]",
              children: route.path
            })]
          })
        }, route.path))
      })]
    })]
  });
});
const route13 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: notFound,
  loader
}, Symbol.toStringTag, { value: "Module" }));
const serverManifest = { "entry": { "module": "/assets/entry.client-ClNsWR8o.js", "imports": ["/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/index-B_ASdtTA.js"], "css": [] }, "routes": { "root": { "id": "root", "parentId": void 0, "path": "", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/root-Bq0BY4P5.js", "imports": ["/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/index-B_ASdtTA.js", "/assets/with-props-Bv2Lk-dl.js", "/assets/react-DetUJAxz.js", "/assets/index-B9yPKh1x.js", "/assets/clsx-Ch53Fq7O.js"], "css": ["/assets/root-CtOW5JtG.css"], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "page": { "id": "page", "parentId": "root", "path": void 0, "index": true, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/page-Bo2mQKMm.js", "imports": ["/assets/with-props-Bv2Lk-dl.js", "/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/layout-CCPoIyuF.js", "/assets/useUser-BTHA4e_k.js", "/assets/react-DetUJAxz.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "account/logout/page": { "id": "account/logout/page", "parentId": "root", "path": "account/logout", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/page-SIQ7Ti9P.js", "imports": ["/assets/with-props-Bv2Lk-dl.js", "/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/layout-CCPoIyuF.js", "/assets/useAuth-Pwk3DtAJ.js", "/assets/react-DetUJAxz.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "account/signin/page": { "id": "account/signin/page", "parentId": "root", "path": "account/signin", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/page-Bt_Qt4NI.js", "imports": ["/assets/with-props-Bv2Lk-dl.js", "/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/layout-CCPoIyuF.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "account/signup/page": { "id": "account/signup/page", "parentId": "root", "path": "account/signup", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/page-DAvkNRwK.js", "imports": ["/assets/with-props-Bv2Lk-dl.js", "/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/layout-CCPoIyuF.js", "/assets/useAuth-Pwk3DtAJ.js", "/assets/react-DetUJAxz.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "analytics/page": { "id": "analytics/page", "parentId": "root", "path": "analytics", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/page-DhqXF178.js", "imports": ["/assets/with-props-Bv2Lk-dl.js", "/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/layout-CCPoIyuF.js", "/assets/DashboardLayout-DgNNqS2n.js", "/assets/index-B9yPKh1x.js", "/assets/useQuery-F8ZCwXM7.js", "/assets/clock-C-UyDDiI.js", "/assets/target-BoPawRSZ.js", "/assets/createLucideIcon-C_LRiAJ_.js", "/assets/BarChart-CIBLKspx.js", "/assets/clsx-Ch53Fq7O.js", "/assets/calendar-CzwfBbLJ.js", "/assets/trending-up-DH6DOcta.js", "/assets/useUser-BTHA4e_k.js", "/assets/react-DetUJAxz.js", "/assets/index-B_ASdtTA.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "chat/page": { "id": "chat/page", "parentId": "root", "path": "chat", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/page-D0ZcyRJ0.js", "imports": ["/assets/with-props-Bv2Lk-dl.js", "/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/layout-CCPoIyuF.js", "/assets/DashboardLayout-DgNNqS2n.js", "/assets/index-B9yPKh1x.js", "/assets/createLucideIcon-C_LRiAJ_.js", "/assets/trash-2-PM7bvDtl.js", "/assets/user-JVCXTV6h.js", "/assets/useUser-BTHA4e_k.js", "/assets/react-DetUJAxz.js", "/assets/index-B_ASdtTA.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "dashboard/page": { "id": "dashboard/page", "parentId": "root", "path": "dashboard", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/page-7rBzKX2u.js", "imports": ["/assets/with-props-Bv2Lk-dl.js", "/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/layout-CCPoIyuF.js", "/assets/DashboardLayout-DgNNqS2n.js", "/assets/useUser-BTHA4e_k.js", "/assets/target-BoPawRSZ.js", "/assets/clock-C-UyDDiI.js", "/assets/trending-up-DH6DOcta.js", "/assets/plus-Dq8nfITc.js", "/assets/calendar-CzwfBbLJ.js", "/assets/createLucideIcon-C_LRiAJ_.js", "/assets/react-DetUJAxz.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "onboarding/page": { "id": "onboarding/page", "parentId": "root", "path": "onboarding", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/page-DdDCH2rO.js", "imports": ["/assets/with-props-Bv2Lk-dl.js", "/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/layout-CCPoIyuF.js", "/assets/useUser-BTHA4e_k.js", "/assets/createLucideIcon-C_LRiAJ_.js", "/assets/react-DetUJAxz.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "pomodoro/page": { "id": "pomodoro/page", "parentId": "root", "path": "pomodoro", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/page-CbjUo8Uc.js", "imports": ["/assets/with-props-Bv2Lk-dl.js", "/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/layout-CCPoIyuF.js", "/assets/DashboardLayout-DgNNqS2n.js", "/assets/index-B9yPKh1x.js", "/assets/useQuery-F8ZCwXM7.js", "/assets/useMutation-BZNpEAqc.js", "/assets/BarChart-CIBLKspx.js", "/assets/createLucideIcon-C_LRiAJ_.js", "/assets/rotate-ccw-mxII0VkB.js", "/assets/clock-C-UyDDiI.js", "/assets/trending-up-DH6DOcta.js", "/assets/useUser-BTHA4e_k.js", "/assets/react-DetUJAxz.js", "/assets/index-B_ASdtTA.js", "/assets/clsx-Ch53Fq7O.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "settings/page": { "id": "settings/page", "parentId": "root", "path": "settings", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/page-DH1INbIP.js", "imports": ["/assets/with-props-Bv2Lk-dl.js", "/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/layout-CCPoIyuF.js", "/assets/DashboardLayout-DgNNqS2n.js", "/assets/index-B9yPKh1x.js", "/assets/useQuery-F8ZCwXM7.js", "/assets/user-JVCXTV6h.js", "/assets/createLucideIcon-C_LRiAJ_.js", "/assets/clock-C-UyDDiI.js", "/assets/trash-2-PM7bvDtl.js", "/assets/triangle-alert-_OGNA8D3.js", "/assets/useUser-BTHA4e_k.js", "/assets/react-DetUJAxz.js", "/assets/index-B_ASdtTA.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "subjects/page": { "id": "subjects/page", "parentId": "root", "path": "subjects", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/page-CC2QVpKs.js", "imports": ["/assets/with-props-Bv2Lk-dl.js", "/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/layout-CCPoIyuF.js", "/assets/DashboardLayout-DgNNqS2n.js", "/assets/index-B9yPKh1x.js", "/assets/useQuery-F8ZCwXM7.js", "/assets/useMutation-BZNpEAqc.js", "/assets/plus-Dq8nfITc.js", "/assets/createLucideIcon-C_LRiAJ_.js", "/assets/triangle-alert-_OGNA8D3.js", "/assets/calendar-CzwfBbLJ.js", "/assets/square-pen-CN5u9ftN.js", "/assets/trash-2-PM7bvDtl.js", "/assets/useUser-BTHA4e_k.js", "/assets/react-DetUJAxz.js", "/assets/index-B_ASdtTA.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "tasks/page": { "id": "tasks/page", "parentId": "root", "path": "tasks", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/page-CqN2gXzo.js", "imports": ["/assets/with-props-Bv2Lk-dl.js", "/assets/chunk-D4RADZKF-CeDS5LYW.js", "/assets/layout-CCPoIyuF.js", "/assets/DashboardLayout-DgNNqS2n.js", "/assets/useQuery-F8ZCwXM7.js", "/assets/useMutation-BZNpEAqc.js", "/assets/plus-Dq8nfITc.js", "/assets/square-pen-CN5u9ftN.js", "/assets/trash-2-PM7bvDtl.js", "/assets/createLucideIcon-C_LRiAJ_.js", "/assets/rotate-ccw-mxII0VkB.js", "/assets/calendar-CzwfBbLJ.js", "/assets/useUser-BTHA4e_k.js", "/assets/react-DetUJAxz.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "__create/not-found": { "id": "__create/not-found", "parentId": "root", "path": "*?", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasErrorBoundary": false, "module": "/assets/not-found-GalVMdS9.js", "imports": ["/assets/with-props-Bv2Lk-dl.js", "/assets/chunk-D4RADZKF-CeDS5LYW.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 } }, "url": "/assets/manifest-e8dd4634.js", "version": "e8dd4634", "sri": void 0 };
const assetsBuildDirectory = "build\\client";
const basename = "/";
const future = { "unstable_middleware": false, "unstable_optimizeDeps": false, "unstable_splitRouteModules": false, "unstable_subResourceIntegrity": false, "unstable_viteEnvironmentApi": false };
const ssr = true;
const isSpaMode = false;
const prerender = [];
const routeDiscovery = { "mode": "lazy", "manifestPath": "/__manifest" };
const publicPath = "/";
const entry = { module: entryServer };
const routes = {
  "root": {
    id: "root",
    parentId: void 0,
    path: "",
    index: void 0,
    caseSensitive: void 0,
    module: route0
  },
  "page": {
    id: "page",
    parentId: "root",
    path: void 0,
    index: true,
    caseSensitive: void 0,
    module: route1
  },
  "account/logout/page": {
    id: "account/logout/page",
    parentId: "root",
    path: "account/logout",
    index: void 0,
    caseSensitive: void 0,
    module: route2
  },
  "account/signin/page": {
    id: "account/signin/page",
    parentId: "root",
    path: "account/signin",
    index: void 0,
    caseSensitive: void 0,
    module: route3
  },
  "account/signup/page": {
    id: "account/signup/page",
    parentId: "root",
    path: "account/signup",
    index: void 0,
    caseSensitive: void 0,
    module: route4
  },
  "analytics/page": {
    id: "analytics/page",
    parentId: "root",
    path: "analytics",
    index: void 0,
    caseSensitive: void 0,
    module: route5
  },
  "chat/page": {
    id: "chat/page",
    parentId: "root",
    path: "chat",
    index: void 0,
    caseSensitive: void 0,
    module: route6
  },
  "dashboard/page": {
    id: "dashboard/page",
    parentId: "root",
    path: "dashboard",
    index: void 0,
    caseSensitive: void 0,
    module: route7
  },
  "onboarding/page": {
    id: "onboarding/page",
    parentId: "root",
    path: "onboarding",
    index: void 0,
    caseSensitive: void 0,
    module: route8
  },
  "pomodoro/page": {
    id: "pomodoro/page",
    parentId: "root",
    path: "pomodoro",
    index: void 0,
    caseSensitive: void 0,
    module: route9
  },
  "settings/page": {
    id: "settings/page",
    parentId: "root",
    path: "settings",
    index: void 0,
    caseSensitive: void 0,
    module: route10
  },
  "subjects/page": {
    id: "subjects/page",
    parentId: "root",
    path: "subjects",
    index: void 0,
    caseSensitive: void 0,
    module: route11
  },
  "tasks/page": {
    id: "tasks/page",
    parentId: "root",
    path: "tasks",
    index: void 0,
    caseSensitive: void 0,
    module: route12
  },
  "__create/not-found": {
    id: "__create/not-found",
    parentId: "root",
    path: "*?",
    index: void 0,
    caseSensitive: void 0,
    module: route13
  }
};
export {
  serverManifest as assets,
  assetsBuildDirectory,
  basename,
  entry,
  future,
  isSpaMode,
  prerender,
  publicPath,
  routeDiscovery,
  routes,
  ssr
};
