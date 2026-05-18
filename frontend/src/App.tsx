import { useState } from 'react';
import DeploymentForm from './components/DeploymentForm';
import DeploymentList from './components/DeploymentList';
import LogViewer from './components/LogViewer';
import { useCreateDeployments, useGetDeployments } from './hooks/deployments';

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: deployments } = useGetDeployments();
  const { mutate: deploy, isPending } = useCreateDeployments();

  return (
    <>
      <div className="max-w-225 p-8 mx-0 my-auto">
        <h1>Brimble Deployments</h1>
        <DeploymentForm onDeploy={deploy} isPending={isPending} />
        <DeploymentList
          deployments={deployments}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
        {selectedId && <LogViewer deploymentId={selectedId} />}
      </div>
    </>
  );
}
