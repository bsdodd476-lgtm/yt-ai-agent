# Video Edit Telegram Bot

Standalone Telegram video editor for @video_1edit_bot.

## Render deployment
Create a Docker web service from this repository (branch main). Set the secret environment variable TELEGRAM_TOKEN to the token issued by BotFather. Optional MAX_VIDEO_MB defaults to 20. Health endpoint: /health.

The bot uses long polling and should run as a single instance. FFmpeg is installed in the image. Do not commit tokens or API keys to GitHub. Free hosting may sleep or impose compute limits, so 24/7 availability is not guaranteed.
