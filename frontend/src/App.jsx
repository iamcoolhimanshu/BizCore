import React from "react";
import AppRoutes from "./routes/AppRoutes";
import { NavigationProvider } from "./context/NavigationContext";
import { MenuAccessProvider } from "./context/MenuAccessContext";

function App() {
  return (
    <NavigationProvider>
      <MenuAccessProvider>
        <AppRoutes />
      </MenuAccessProvider>
    </NavigationProvider>
  );
}

export default App;