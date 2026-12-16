import { useState } from "react";
import { FortuneFlow } from "./FortuneFlow";
import { AdvancedMap } from "./AdvancedMap";

export default function App() {
  const [mode, setMode] = useState<"fortune" | "advanced">("fortune");
  return (
    <div className="app-shell">
      <main className="app-main" style={{ maxWidth: 680 }}>
        {mode === "fortune" ? (
          <FortuneFlow onOpenAdvanced={() => setMode("advanced")} />
        ) : (
          <AdvancedMap onBack={() => setMode("fortune")} />
        )}
      </main>
    </div>
  );
}
