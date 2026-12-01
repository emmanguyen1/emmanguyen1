# Putting Luna on your GitHub profile

Your profile README is the file `README.md` in the repository named exactly like your account:
`emmanguyen1/emmanguyen1`. It must be **public**.

## 1. Copy the files into the repo (about 3 minutes)

```bash
git clone https://github.com/emmanguyen1/emmanguyen1.git
cd emmanguyen1
# copy everything from the unzipped luna-profile folder into this folder, replacing what is there
git add -A
git commit -m "Add Luna, the pixel pet"
git push
```

If your default branch is `master` instead of `main`, nothing changes: the workflow uses whichever branch is default.
No computer handy? Open the repo on github.com, press **Add file > Upload files**, drag the
unzipped files in (keep the folder layout), and commit.

## 2. Three settings to switch on (one time)

1. **Actions may write to the repo**: repo **Settings > Actions > General > Workflow permissions** > choose **Read and write permissions** > Save.
2. **Issues must be on** (the play buttons use them): repo **Settings > General > Features** > tick **Issues**.
3. **Count private work**: open your profile page, find **Contribution settings** above the contribution graph and tick **Private contributions**. Without this Luna only sees public commits.

## 3. First run

Open the **Actions** tab > **Update Luna** > **Run workflow**. In under a minute `assets/` and `README.md`
are regenerated and committed, and your profile shows Luna. After that she refreshes every hour by herself.
(GitHub caches pictures for a few minutes, so a hard refresh may be needed.)

## 4. Try the interactive part

On your profile click **Pet Luna**, then **Submit new issue**. Within a minute or two the Action
records it, hearts float over Luna, the counters go up, and the issue gets a reply and closes itself.
Everyone with a GitHub account can do this, which is what makes the profile feel live.

## How the interaction works (and why it is safe)

- GitHub does not run JavaScript in READMEs, so buttons are links that open a pre-filled issue titled `luna:pet`, `luna:feed` or `luna:play`.
- The workflow only reacts to titles that start with `luna:`. The script accepts an exact command and nothing else; the title and username are passed in as environment variables, never pasted into a shell command.
- Usernames are checked against GitHub's login format before they are stored or drawn. Each visitor has a cooldown (10 minutes by default).
- Visitor commits are made by `luna-bot`, so they never count as your own contributions.
- If someone spams, set `interaction.enabled: false` in `config.js`, or lock the repo's issues temporarily.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Run fails with `Resource not accessible by integration` | Step 2.1 was missed (Read and write permissions). |
| Pictures are broken right after the first push | Run the workflow once (step 3); the pictures are created by the run. |
| Luna never changes | Actions disabled after 60 days without repo activity; open the Actions tab and re-enable it, then run it. |
| Issue opened but nothing happens | Check the Actions tab for a run named **Update Luna**; the title must be exactly `luna:pet`, `luna:feed` or `luna:play`. |
| Contribution counts look low | Step 2.3 (private contributions) or the timezone of your calendar; the numbers follow GitHub's profile calendar. |
