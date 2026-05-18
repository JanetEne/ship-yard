import { useState } from 'react';
import type { UseMutateFunction } from '@tanstack/react-query';

type Props = {
  onDeploy: UseMutateFunction<any, Error, string>;
  isPending: boolean;
};

export default function DeploymentForm({ onDeploy, isPending }: Props) {
  const [gitUrl, setGitUrl] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!gitUrl.trim()) return;
    onDeploy(gitUrl);
    setGitUrl('');
  }

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-lg p-6 mb-8">
      <h2 className="text-white text-lg font-semibold mb-4">New Deployment</h2>
      <div className="flex gap-3">
        <input
          type="text"
          value={gitUrl}
          onChange={(e) => setGitUrl(e.target.value)}
          placeholder="https://github.com/username/repo"
          className="flex-1 bg-gray-800 border border-gray-600 text-white rounded-md px-4 py-2 text-sm placeholder-gray-400 focus:outline-none focus:border-blue-500"
        />
        <button
          onClick={handleSubmit}
          disabled={isPending || !gitUrl.trim()}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-md text-sm font-medium transition-colors"
        >
          {isPending ? 'Deploying...' : 'Deploy'}
        </button>
      </div>
    </div>
  );
}
