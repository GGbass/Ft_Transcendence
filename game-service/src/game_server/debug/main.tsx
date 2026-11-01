import React, { useEffect, useRef } from "react";
import ReactDOM from "react-dom/client";
import { DebugRender } from "./Render";


function DebugApp() {

    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {

      if (!containerRef.current)
          return;

      let debug: DebugRender | undefined;

      (async () => {
          debug = await DebugRender.create(containerRef.current!);
      })();

      return () => {
          debug?.destroy();
      };

    }, []);

    return <div ref={containerRef} />;
}

ReactDOM.createRoot(
    document.getElementById("root")!
).render(
        <DebugApp />
);
