
export interface UIContribution {
  title: string;
  description: string;
  category: string;
}

export interface GeneratedProject {
  idea: UIContribution;
  code: string;
  readme: string;
}

export enum Step {
  IDLE = 'IDLE',
  GENERATING_IDEA = 'GENERATING_IDEA',
  GENERATING_CODE = 'GENERATING_CODE',
  GENERATING_README = 'GENERATING_README',
  COMPLETED = 'COMPLETED',
  PUSHING_TO_GIT = 'PUSHING_TO_GIT'
}

export interface GithubConfig {
  token: string;
  repoName: string;
}
