# Security

This is an archived reference scaffold and is not covered by an active security support policy.

Do not commit secrets. The app reads `OPENAI_API_KEY` from the environment or, for local experimentation only, from `openaikey.txt`. The latter is ignored by `.gitignore`.
