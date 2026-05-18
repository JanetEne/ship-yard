import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createDeployment, getDeployments } from '../api/deployments';

export const useGetDeployments = () => {
  return useQuery({
    queryKey: ['deployments'],
    queryFn: getDeployments,
    refetchInterval: 3000,
  });
};

export const useCreateDeployments = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDeployment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deployments'] });
    },
  });
};
