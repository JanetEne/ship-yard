import type { Deployment } from '../interface/deployment';
import DeploymentCard from './DeploymentCard';

type Props = {
  deployments: Deployment[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export default function DeploymentList({
  deployments,
  selectedId,
  onSelect,
}: Props) {
  if (!deployments || deployments.length === 0) {
    return (
      <div className="border border-gray-700 rounded-lg p-8 text-center text-gray-400 text-sm">
        No deployments yet. Submit a git URL above to get started.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 mb-8">
      <h2 className="text-white text-lg font-semibold">Deployments</h2>
      {deployments.map((deployment) => (
        <DeploymentCard
          key={deployment.id}
          deployment={deployment}
          isSelected={selectedId === deployment.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
