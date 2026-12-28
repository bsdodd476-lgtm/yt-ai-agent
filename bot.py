import asyncio, logging, os, subprocess, tempfile, uuid
import aiohttp
from pathlib import Path
from aiohttp import web
from aiogram import Bot, Dispatcher, F, types
from aiogram.client.session.aiohttp import AiohttpSession
from aiogram.client.telegram import TelegramAPIServer
from aiogram.filters import CommandStart
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import FSInputFile, InlineKeyboardButton, InlineKeyboardMarkup, KeyboardButton, ReplyKeyboardMarkup

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("video-edit")
TOKEN = os.getenv("TELEGRAM_TOKEN", "").strip()
PORT = int(os.getenv("PORT", "7860"))
BOT_API_BASE_URL = os.getenv("BOT_API_BASE_URL", "").strip().rstrip("/")
# Telegram's hosted Bot API only allows bot downloads up to 20 MB.
# Larger files require a separately hosted Local Bot API Server.
_requested_max_mb = int(os.getenv("MAX_VIDEO_MB", "1024" if BOT_API_BASE_URL else "20"))
MAX_VIDEO_MB = _requested_max_mb if BOT_API_BASE_URL else min(_requested_max_mb, 20)
MAX_BYTES = MAX_VIDEO_MB * 1024 * 1024
TMP = Path(tempfile.gettempdir()) / "video_edit_bot"
TMP.mkdir(parents=True, exist_ok=True)
dp = Dispatcher()

class Edit(StatesGroup):
    trim = State()
    watermark = State()
    audio = State()
    voiceover = State()

def keyboard():
    rows = [
      [InlineKeyboardButton(text="✂️ Kesish", callback_data="trim"), InlineKeyboardButton(text="📝 Matn qo‘shish", callback_data="watermark")],
      [InlineKeyboardButton(text="🐢 0.5x", callback_data="speed_0.5"), InlineKeyboardButton(text="⚡ 1.5x", callback_data="speed_1.5"), InlineKeyboardButton(text="🚀 2x", callback_data="speed_2")],
      [InlineKeyboardButton(text="📱 9:16", callback_data="ratio_9_16"), InlineKeyboardButton(text="🖥 16:9", callback_data="ratio_16_9"), InlineKeyboardButton(text="⬛ 1:1", callback_data="ratio_1_1")],
      [InlineKeyboardButton(text="🎵 MP3", callback_data="mp3"), InlineKeyboardButton(text="🔄 GIF", callback_data="gif")],
      [InlineKeyboardButton(text="🔇 Ovozsiz", callback_data="mute"), InlineKeyboardButton(text="🔊 Audio almashtirish", callback_data="audio")],
      [InlineKeyboardButton(text="🎙 AI ovoz qo‘shish", callback_data="voiceover")]
    ]
    return InlineKeyboardMarkup(inline_keyboard=rows)

def run(cmd, timeout=240):
    p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=timeout)
    if p.returncode:
        raise RuntimeError(p.stderr.decode("utf-8", "ignore")[-700:])

def has_audio(path):
    p = subprocess.run(["ffprobe","-v","error","-select_streams","a","-show_entries","stream=index","-of","csv=p=0",str(path)], capture_output=True)
    return bool(p.stdout.strip())

async def send_video(message, path, caption):
    await message.answer_video(FSInputFile(str(path)), caption=caption)

@dp.message(CommandStart())
async def start(m: types.Message, state: FSMContext):
    await state.clear()
    greeting = (
        "🎬 Video Edit Bot\n\n"
        "Assalomu alaykum! Video montaj botiga xush kelibsiz.\n\n"
        f"📹 Videongizni yuboring ({MAX_VIDEO_MB} MB gacha).\n\n"
        "🛠 Mavjud imkoniyatlar:\n"
        "✂️ Videoni kesish\n"
        "⚡ Tezlikni o‘zgartirish\n"
        "📐 Video formatini o‘zgartirish\n"
        "🎵 MP3 formatida audio ajratish\n"
        "🎞 GIF yaratish\n"
        "🔇 Ovozini o‘chirish\n"
        "🎧 Audio almashtirish\n"
        "📝 Videoga matn qo‘shish\n\n"
        "Videoni yuboring va kerakli montaj turini tanlang!"
    )
    await m.answer(greeting, reply_markup=ReplyKeyboardMarkup(keyboard=[[KeyboardButton(text="ℹ️ Qo‘llanma")]], resize_keyboard=True))

@dp.message(F.text == "ℹ️ Qo‘llanma")
async def help_(m):
    await m.answer("1) Video yuboring. 2) Kerakli tahrir tugmasini bosing. 3) Tayyor faylni oling.")

@dp.message(F.video)
async def video(m: types.Message, state: FSMContext, bot: Bot):
    v=m.video
    if v.file_size and v.file_size > MAX_BYTES:
        await m.answer(f"Video hajmi {MAX_BYTES//(1024*1024)} MB dan oshmasin.")
        return
    msg=await m.answer("⏳ Video yuklanmoqda…")
    path=TMP/f"{m.from_user.id}_{uuid.uuid4().hex}.mp4"
    try:
        f=await bot.get_file(v.file_id)
        await bot.download_file(f.file_path, destination=path)
        old=(await state.get_data()).get("video")
        if old:
            Path(old).unlink(missing_ok=True)
        await state.clear()
        await state.update_data(video=str(path))
        await msg.edit_text("✅ Video tayyor. Tahrir turini tanlang:", reply_markup=None)
        await m.answer("Tahrirni tanlang:", reply_markup=keyboard())
    except Exception as e:
        log.exception("download failed")
        await msg.edit_text("❌ Videoni yuklab bo‘lmadi. Qayta urinib ko‘ring.")

@dp.callback_query(F.data == "voiceover")
async def choose_voice(c, state):
    await c.answer()
    kb = InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text="👩 Ayol ovozi — Dilzoda", callback_data="voice_female")],
        [InlineKeyboardButton(text="👨 Erkak ovozi — Nusrat", callback_data="voice_male")]
    ])
    await c.message.answer("Qaysi o‘zbekcha AI ovozini tanlaysiz?", reply_markup=kb)

@dp.callback_query(F.data.in_({"voice_female", "voice_male"}))
async def set_voice(c, state):
    await c.answer()
    voice_id = "dQR1p9Ft6NUixxE7xn1l" if c.data == "voice_female" else "SH7UDtqTNoER2PkENSQ6"
    await state.set_state(Edit.voiceover)
    await state.update_data(voice_id=voice_id)
    await c.message.answer("Ovozga aylantiriladigan matnni yuboring. Men uni videoga qo‘shaman.")

@dp.message(Edit.voiceover, F.text)
async def do_voiceover(m, state):
    api_key = os.getenv("ELEVENLABS_API_KEY", "").strip()
    if not api_key:
        await m.answer("❌ ElevenLabs hali sozlanmagan. Serverda ELEVENLABS_API_KEY maxfiy kalitini qo‘shish kerak.")
        return
    try:
        src = await current(state)
        data = await state.get_data()
        voice_id = data.get("voice_id")
        if not voice_id:
            raise RuntimeError("Ovoz tanlanmagan. AI ovoz qo‘shish tugmasini qayta bosing.")
        text = m.text.strip()
        if not text or len(text) > 10000:
            raise ValueError("Matn 1–10 000 belgi oralig‘ida bo‘lishi kerak.")
        status = await m.answer("🎙 ElevenLabs ovoz yaratmoqda…")
        audio_path = TMP / f"voice_{uuid.uuid4().hex}.mp3"
        out = TMP / f"voice_video_{uuid.uuid4().hex}.mp4"
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128"
        timeout = aiohttp.ClientTimeout(total=180)
        async with aiohttp.ClientSession(timeout=timeout) as session:
            async with session.post(url, headers={"xi-api-key": api_key, "Content-Type": "application/json", "Accept": "audio/mpeg"}, json={"text": text, "model_id": "eleven_v4", "voice_settings": {"stability": 0.45, "similarity_boost": 0.8}}) as response:
                if response.status != 200:
                    detail = (await response.text())[:500]
                    raise RuntimeError(f"ElevenLabs API ({response.status}): {detail}")
                audio_path.write_bytes(await response.read())
        status_text = "🔊 Ovoz videoga birlashtirilmoqda…"
        await status.edit_text(status_text)
        if has_audio(src):
            cmd = ["ffmpeg", "-y", "-i", str(src), "-i", str(audio_path), "-filter_complex", "[0:a]volume=0.18[bg];[1:a]volume=1.0[voice];[bg][voice]amix=inputs=2:duration=shortest:dropout_transition=2[a]", "-map", "0:v:0", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(out)]
        else:
            cmd = ["ffmpeg", "-y", "-i", str(src), "-i", str(audio_path), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(out)]
        await asyncio.to_thread(run, cmd, 300)
        await send_video(m, out, "✅ ElevenLabs AI ovozi videoga qo‘shildi!")
        audio_path.unlink(missing_ok=True)
        out.unlink(missing_ok=True)
        await status.delete()
        await state.clear()
        await state.update_data(video=str(src))
    except Exception as e:
        log.exception("ElevenLabs voiceover failed")
        await m.answer(f"❌ AI ovoz yaratishda xatolik: {str(e)[:500]}")

@dp.callback_query(F.data == "trim")
async def trim(c, state):
    await c.answer()
    await state.set_state(Edit.trim)
    await c.message.answer("Boshlanish va tugash vaqtini yuboring. Masalan: 5 15 yoki 00:05 00:15")

@dp.callback_query(F.data == "watermark")
async def watermark(c,state):
    await c.answer()
    await state.set_state(Edit.watermark)
    await c.message.answer("Videoga qo‘shiladigan matnni yuboring (40 belgigacha).")

@dp.callback_query(F.data == "audio")
async def audio(c,state):
    await c.answer()
    await state.set_state(Edit.audio)
    await c.message.answer("MP3 yoki audio fayl yuboring.")

async def current(state):
    d=await state.get_data()
    p=d.get("video")
    if not p or not Path(p).exists():
        raise RuntimeError("Video topilmadi. Videoni qayta yuboring.")
    return Path(p)

@dp.callback_query(F.data.startswith(("speed_","ratio_")) | F.data.in_({"mp3","gif","mute"}))
async def simple(c,state):
    await c.answer()
    try:
        src=await current(state)
        act=c.data
        ext="mp3" if act=="mp3" else "gif" if act=="gif" else "mp4"
        out=TMP/f"out_{uuid.uuid4().hex}.{ext}"
        status=await c.message.answer("⚙️ Video qayta ishlanmoqda…")
        if act.startswith("speed_"):
            speed=float(act.split("_")[1]); pts=1/speed
            cmd=["ffmpeg","-y","-i",str(src),"-filter:v",f"setpts={pts}*PTS","-c:v","libx264","-preset","veryfast"]
            if has_audio(src):
                cmd += ["-filter:a",f"atempo={speed}","-c:a","aac"]
            cmd += [str(out)]
        elif act.startswith("ratio_"):
            vf={"ratio_9_16":"scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2","ratio_16_9":"scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2","ratio_1_1":"scale=720:720:force_original_aspect_ratio=decrease,pad=720:720:(ow-iw)/2:(oh-ih)/2"}[act]
            cmd=["ffmpeg","-y","-i",str(src),"-vf",vf,"-c:v","libx264","-preset","veryfast","-c:a","aac","-b:a","128k",str(out)]
        elif act=="mute":
            cmd=["ffmpeg","-y","-i",str(src),"-an","-c:v","libx264","-preset","veryfast",str(out)]
        elif act=="mp3":
            if not has_audio(src): raise RuntimeError("Videoda audio trek yo‘q.")
            cmd=["ffmpeg","-y","-i",str(src),"-vn","-b:a","192k",str(out)]
        else:
            cmd=["ffmpeg","-y","-i",str(src),"-t","10","-vf","fps=12,scale=480:-1:flags=lanczos",str(out)]
        await asyncio.to_thread(run,cmd)
        if ext=="mp3": await c.message.answer_audio(FSInputFile(str(out)),caption="🎵 MP3 tayyor")
        elif ext=="gif": await c.message.answer_animation(FSInputFile(str(out)),caption="GIF tayyor (10 soniyagacha)")
        else: await send_video(c.message,out,"✅ Tahrir tayyor")
        await status.delete()
        out.unlink(missing_ok=True)
    except Exception as e:
        log.exception("edit failed")
        await c.message.answer(f"❌ Tahrirlashda xatolik: {str(e)[:500]}")

@dp.message(Edit.trim, F.text)
async def do_trim(m,state):
    try:
        src=await current(state); parts=m.text.split()
        if len(parts)!=2: raise ValueError("Masalan: 5 15")
        out=TMP/f"trim_{uuid.uuid4().hex}.mp4"
        status=await m.answer("✂️ Kesilmoqda…")
        await asyncio.to_thread(run,["ffmpeg","-y","-ss",parts[0],"-i",str(src),"-to",parts[1],"-c:v","libx264","-preset","veryfast","-c:a","aac",str(out)])
        await send_video(m,out,f"Kesildi: {parts[0]} → {parts[1]}")
        out.unlink(missing_ok=True); await status.delete()
        await state.clear(); await state.update_data(video=str(src))
    except Exception as e: await m.answer(f"Xato: {str(e)[:400]}")

@dp.message(Edit.watermark, F.text)
async def do_watermark(m,state):
    try:
        src=await current(state); txt=m.text[:40].replace("\\","").replace(":","\\:")
        out=TMP/f"wm_{uuid.uuid4().hex}.mp4"
        status=await m.answer("📝 Matn qo‘shilmoqda…")
        vf=f"drawtext=text='{txt}':fontcolor=white:fontsize=30:box=1:boxcolor=black@0.5:x=(w-text_w)/2:y=h-text_h-35"
        await asyncio.to_thread(run,["ffmpeg","-y","-i",str(src),"-vf",vf,"-c:v","libx264","-preset","veryfast","-c:a","aac",str(out)])
        await send_video(m,out,"✅ Matn qo‘shildi")
        out.unlink(missing_ok=True); await status.delete()
        await state.clear(); await state.update_data(video=str(src))
    except Exception as e: await m.answer(f"Xato: {str(e)[:400]}")

@dp.message(Edit.audio, F.audio | F.voice)
async def do_audio(m,state,bot):
    try:
        src=await current(state); obj=m.audio or m.voice
        f=await bot.get_file(obj.file_id); ap=TMP/f"aud_{uuid.uuid4().hex}.mp3"; out=TMP/f"audio_{uuid.uuid4().hex}.mp4"
        await bot.download_file(f.file_path,destination=ap)
        status=await m.answer("🔊 Audio almashtirilmoqda…")
        await asyncio.to_thread(run,["ffmpeg","-y","-i",str(src),"-i",str(ap),"-map","0:v:0","-map","1:a:0","-c:v","copy","-c:a","aac","-shortest",str(out)])
        await send_video(m,out,"✅ Audio almashtirildi")
        ap.unlink(missing_ok=True); out.unlink(missing_ok=True); await status.delete()
        await state.clear(); await state.update_data(video=str(src))
    except Exception as e: await m.answer(f"Xato: {str(e)[:400]}")


def detect_intent(text):
    s = (text or "").lower().replace("ё", "е")
    if any(w in s for w in ["mp3", "audio ajrat", "ovozni ajrat", "musiqani ajrat"]): return "mp3"
    if any(w in s for w in ["gif", "giff"]): return "gif"
    if any(w in s for w in ["ovozsiz", "ovozini ochir", "ovozni ochir", "mute", "tovushsiz"]): return "mute"
    if any(w in s for w in ["9:16", "tik video", "vertikal"]): return "ratio_9_16"
    if any(w in s for w in ["16:9", "gorizontal", "landshaft"]): return "ratio_16_9"
    if any(w in s for w in ["1:1", "kvadrat"]): return "ratio_1_1"
    if any(w in s for w in ["0.5x", "yarim tez", "sekinlashtir", "sekinroq"]): return "speed_0.5"
    if any(w in s for w in ["1.5x", "tezlashtir", "tezroq", "tezligini oshir"]): return "speed_1.5"
    if any(w in s for w in ["2x", "ikki baravar"]): return "speed_2"
    if any(w in s for w in ["kes", "qirq", "trim", "bo'lak"]): return "trim"
    if any(w in s for w in ["matn qo'sh", "yozuv qo'sh", "text qo'sh", "sarlavha"]): return "watermark"
    if any(w in s for w in ["audio almashtir", "ovoz almashtir", "boshqa musiqa", "yangi audio"]): return "audio"
    return None

@dp.message(F.text)
async def understand_text_request(m: types.Message, state: FSMContext):
    # Text requests are interpreted only after a video has been uploaded.
    data = await state.get_data()
    video_path = data.get("video")
    if not video_path or not Path(video_path).exists():
        return
    action = detect_intent(m.text)
    if not action:
        await m.answer(
            "So‘rovingizni tushunmadim. Videoga quyidagicha topshiriq bering: "
            "“MP3 qil”, “GIF qil”, “ovozini o‘chir”, “2x tezlashtir”, "
            "“9:16 formatga o‘tkaz”, “kes” yoki “videoga matn qo‘sh”."
        )
        return
    if action == "trim":
        await state.set_state(Edit.trim)
        await m.answer("Qaysi qismni kesay? Boshlanish va tugash vaqtini yuboring. Masalan: 5 15")
        return
    if action == "watermark":
        await state.set_state(Edit.watermark)
        await m.answer("Videoga qo‘shiladigan matnni yuboring (40 belgigacha).")
        return
    if action == "audio":
        await state.set_state(Edit.audio)
        await m.answer("Almashtirish uchun MP3 yoki audio fayl yuboring.")
        return
    await m.answer("Tushundim. So‘rovingiz bo‘yicha videoni tayyorlayapman…")
    class RequestShim:
        data = action
        message = m
        async def answer(self): pass
    await simple(RequestShim(), state)

async def health(request):
    return web.json_response({"ok":True,"service":"video-edit-bot","telegram_configured":bool(TOKEN)})

async def main():
    app=web.Application(); app.router.add_get("/",health); app.router.add_get("/health",health)
    runner=web.AppRunner(app); await runner.setup(); site=web.TCPSite(runner,"0.0.0.0",PORT); await site.start()
    if not TOKEN:
        log.error("TELEGRAM_TOKEN yo‘q. Health server ishlaydi, Telegram polling boshlanmaydi.")
        await asyncio.Event().wait()
    if BOT_API_BASE_URL:
        local_api = TelegramAPIServer.from_base(BOT_API_BASE_URL, is_local=True)
        bot = Bot(TOKEN, session=AiohttpSession(api=local_api))
        log.info("Local Bot API Server ulandi: %s; limit=%s MB", BOT_API_BASE_URL, MAX_VIDEO_MB)
    else:
        bot = Bot(TOKEN)
        log.warning("Local Bot API Server sozlanmagan; Telegram yuklab olish limiti 20 MB bilan cheklangan.")
    try:
        await bot.delete_webhook(drop_pending_updates=True)
        log.info("Telegram polling boshlandi.")
        await dp.start_polling(bot)
    finally:
        await bot.session.close(); await runner.cleanup()

if __name__=="__main__":
    asyncio.run(main())
