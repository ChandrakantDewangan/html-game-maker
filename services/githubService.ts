
export interface GithubFile {
  path: string;
  content: string;
}

export const pushToGithub = async (token: string, repoName: string, files: GithubFile[]) => {
  const headers = {
    Authorization: `token ${token}`,
    Accept: "application/vnd.github.v3+json",
    "Content-Type": "application/json",
  };

  // 1. Get User info
  const userRes = await fetch("https://api.github.com/user", { headers });
  if (!userRes.ok) throw new Error("Invalid GitHub Token");
  const userData = await userRes.json();
  const username = userData.login;

  // 2. Create Repository (ignore if already exists)
  const createRepoRes = await fetch("https://api.github.com/user/repos", {
    method: "POST",
    headers,
    body: JSON.stringify({
      name: repoName,
      description: "Auto-generated Game project by Game Forge",
      auto_init: true,
      private: false,
    }),
  });

  // If 422, repo might already exist. We proceed to try and push.
  if (createRepoRes.status !== 201 && createRepoRes.status !== 422) {
    throw new Error("Failed to create repository");
  }

  // 3. Push all files
  for (const file of files) {
    const contentBase64 = btoa(unescape(encodeURIComponent(file.content)));
    const fileUrl = `https://api.github.com/repos/${username}/${repoName}/contents/${file.path}`;
    
    // Check if file exists to get SHA
    const getFileRes = await fetch(fileUrl, { headers });
    let sha;
    if (getFileRes.ok) {
      const fileData = await getFileRes.json();
      sha = fileData.sha;
    }

    const pushRes = await fetch(fileUrl, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        message: `Update ${file.path} from Game Forge`,
        content: contentBase64,
        sha: sha,
      }),
    });

    if (!pushRes.ok) {
      const errorData = await pushRes.json();
      throw new Error(errorData.message || `Failed to push ${file.path} to GitHub`);
    }
  }

  return `https://github.com/${username}/${repoName}`;
};
