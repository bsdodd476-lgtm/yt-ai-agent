# Video Edit Telegram Bot

Standalone Telegram video editor for @video_1edit_bot.

## Render deployment
Create a Docker web service from this repository (branch main). Set the secret environment variable TELEGRAM_TOKEN to the token issued by BotFather. Optional MAX_VIDEO_MB defaults to 20. Health endpoint: /health.

The bot uses long polling and should run as a single instance. FFmpeg is installed in the image. Do not commit tokens or API keys to GitHub. Free hosting may sleep or impose compute limits, so 24/7 availability is not guaranteed.

## ElevenLabs Uzbek AI voiceover

The bot can add an Uzbek AI narration to an uploaded video. In the Render service, add `ELEVENLABS_API_KEY` as a secret environment variable. The bot offers a female Dilzoda voice and a male Nusrat voice. The API key must never be committed to GitHub. ElevenLabs usage consumes account credits according to the selected plan.
