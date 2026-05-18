export type Deployment = {
  id: string;
  git_url: string;
  status: 'pending' | 'building' | 'deploying' | 'running' | 'failed';
  image_tag: string | null;
  port: number | null;
  url: string | null;
  created_at: string;
  updated_at: string;
};
