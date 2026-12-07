import React, { useEffect, useRef, useState } from "react";
import { FocusProvider, useFocus } from "./ui/FocusProvider";
import { NavBar, NavId } from "./ui/NavBar";
import { SettingsProvider, useSettings } from "./lib/settings";
import { Home } from "./screens/Home";
import { Live } from "./screens/Live";
import { Browse } from "./screens/Browse";
import { Category } from "./screens/Category";
import { Search } from "./screens/Search";
import { Channel } from "./screens/Channel";
import { Settings } from "./screens/Settings";

interface Route {
  name: string;
  params?: any;
}

const NAV_FOR: Record<string, NavId> = {
  home: "home",
  live: "live",
  browse: "browse",
  category: "browse",
  search: "search",
  settings: "settings",
  channel: "home",
};

function Shell() {
  const [route, setRoute] = useState<Route>({ name: "home" });
  const history = useRef<Route[]>([]);
  const { setOnBack } = useFocus();
  const { settings } = useSettings();

  const navigate = (name: string, params?: any) => {
    history.current.push(route);
    setRoute({ name, params });
    window.scrollTo({ top: 0 });
  };

  const goBack = () => {
    const prev = history.current.pop();
    setRoute(prev || { name: "home" });
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    setOnBack(goBack);
  }, [setOnBack]);

  let screen: React.ReactNode = null;
  switch (route.name) {
    case "home":
      screen = <Home navigate={navigate} />;
      break;
    case "live":
      screen = <Live navigate={navigate} />;
      break;
    case "browse":
      screen = <Browse navigate={navigate} />;
      break;
    case "category":
      screen = (
        <Category slug={route.params?.slug} name={route.params?.name} navigate={navigate} />
      );
      break;
    case "search":
      screen = <Search navigate={navigate} />;
      break;
    case "channel":
      screen = <Channel slug={route.params?.slug} navigate={navigate} goBack={goBack} />;
      break;
    case "settings":
      screen = <Settings />;
      break;
    default:
      screen = <Home navigate={navigate} />;
  }

  return (
    <div className="app">
      <NavBar
        active={NAV_FOR[route.name] || "home"}
        onNavigate={(id) => navigate(id)}
        adBlocker={settings.adBlocker}
        tvSafe={settings.tvSafe}
      />
      <main className="main">{screen}</main>
    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <FocusProvider>
        <Shell />
      </FocusProvider>
    </SettingsProvider>
  );
}
