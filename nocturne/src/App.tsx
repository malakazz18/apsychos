import Library from "./components/Library";

import { useInterfaceSounds } from "./systems/useInterfaceSounds";

function App() {
  const soundRoot = useInterfaceSounds();
  return (
    <main ref={soundRoot} className="app">
      <Library />
    </main>
  );
}

export default App;
