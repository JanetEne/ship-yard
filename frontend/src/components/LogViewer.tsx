import { useEffect, useRef, useState } from 'react';

type Props = {
  deploymentId: string;
};

type LogLine = {
  message: string;
};

export default function LogViewer({ deploymentId }: Props) {
  const [logs, setLogs] = useState<string[]>([]);
  const [connected, setConnected] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLogs([]);
    const eventSource = new EventSource(
      `http://localhost:3000/deployments/${deploymentId}/logs`,
    );

    setConnected(true);

    eventSource.onmessage = (event) => {
      const data: LogLine = JSON.parse(event.data);
      setLogs((prev) => [...prev, data.message]);
    };

    eventSource.onerror = () => {
      setConnected(false);
      eventSource.close();
    };

    return () => {
      eventSource.close();
      setConnected(false);
    };
  }, [deploymentId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="border border-gray-700 rounded-lg overflow-hidden">
      <div className="bg-gray-900 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
        <h2 className="text-white text-sm font-semibold">Build Logs</h2>
        <span
          className={`text-xs px-2 py-1 rounded-full ${
            connected
              ? 'bg-green-500/20 text-green-400'
              : 'bg-gray-500/20 text-gray-400'
          }`}
        >
          {connected ? 'live' : 'disconnected'}
        </span>
      </div>
      <div className="bg-black p-4 h-80 overflow-y-auto font-mono text-xs">
        {logs.length === 0 ? (
          <p className="text-gray-500">Waiting for logs...</p>
        ) : (
          logs.map((line, i) => (
            <div key={i} className="text-green-400 leading-5">
              {line}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
