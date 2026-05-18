import type { Deployment } from '../interface/deployment';

type Props = {
  deployment: Deployment;
  isSelected: boolean;
  onSelect: (id: string) => void;
};

const statusColors: Record<Deployment['status'], string> = {
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  building: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  deploying: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  running: 'bg-green-500/20 text-green-400 border-green-500/30',
  failed: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export default function DeploymentCard({
  deployment,
  isSelected,
  onSelect,
}: Props) {
  return (
    <div
      onClick={() => onSelect(deployment.id)}
      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
        isSelected
          ? 'border-blue-500 bg-blue-500/10'
          : 'border-gray-700 bg-gray-900 hover:border-gray-500'
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-white text-sm font-medium truncate">
            {deployment.git_url}
          </p>
          <p className="text-gray-400 text-xs mt-1">
            {new Date(deployment.created_at).toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {deployment.image_tag && (
            <span className="text-gray-400 text-xs font-mono">
              {deployment.image_tag}
            </span>
          )}
          <span
            className={`text-xs px-2 py-1 rounded border font-medium ${statusColors[deployment.status]}`}
          >
            {deployment.status}
          </span>
          {deployment.url && (
            <a
              href={deployment.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-blue-400 hover:text-blue-300 text-xs underline"
            >
              Visit →
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
