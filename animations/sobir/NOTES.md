# Sobir bobo 2-qism — production notes
ElevenLabs flow 6tVywMOocuaFyysAnSwy
- B Bobo Farruh 9TwIsobDB8LwfbmaVTlt session 1u6tT4qoVlIA3ifgVKP4
- S Soya Abadjon b63rH61Ny1LpEnqZDAql session vTmvTCKBSnhII48TtW8n
- G Qorovul Abdullox YY4lM0ZOtdbkftmYYnIQ session BOYsJVW0TI7bAXpaV3a6
- W Jangchi Davronbek agoC45V78njTIxYzwmSb session 05D8hZ9jJWBGEFtkEi4G
- music session u7liGutklT2byL9bFkZi
- sfx sessions: rumble EVbzS7Dz26ebt5yFiIVa, impact RRBIDioJH1TqNqB7OkDj, whoosh aTbntCKaldEpGz0NX6JD, sweep 8Ybsl8MTqRLfLywlocqV, cup rattle 0s0YSV3fkG8ZUBNVI3R5
- vo/*.mp3 downloaded. Word timings: B b1 0.16-1.96 b2 2.88-4.6 b3 4.96-6.888 b4 6.96-7.6 b5 7.92-9.68; S s1 0.32-2.8 s2 4.512-6.48; G 0.16-1.84; W 0.16-2.0
- User then said "Qahramonni boshqa qil" — waiting for which hero / what change before building 3D.

## Natija (v1)
- User: "Sobir bobo qolsin, ko'rinishi boshqa" → new look: white salla with indigo top + gold pin, long grey beard, scar over left eye, indigo striped chopon with gold trim, red sash; teapot white with blue paxta motif.
- Render: `node tools/render.js 2 <frames>` (NODE_PATH=$(npm root -g), THREE_DIR=../gumbaz/tools/node_modules/three, server on :8123 from animations/sobir), then `python3 tools/prep.py <work>` + `python3 tools/mix.py <work> <frames> ../sobir_bobo_2.mp4`.
- Output animations/sobir_bobo_2.mp4: 1080x1920, 24 fps, 38.3 s, −15.7 LUFS. Not posted anywhere (ask user first; no vidIQ credits).

## Keyingi qism (3-qism) talablari — Yusufxon
- Davomiyligi aniq 45–50 s (oxirgi "KEYINGISI." kartasi bilan birga).
- Tiniq bo'lsin; kadrlarda xatolik bo'lmasin: qahramon to'silib qolmasin, kamera ichkariga kirib ketmasin, yorug'lik oqarib ketmasin. Har bir kadrni contact-sheet bilan tekshirish.
- 3-qism ssenariysi hali repoda yo'q (stories/sobir-bobo/3-qism.md).

## 3-qism ishlab chiqarish (boshlandi)
- Ssenariy: stories/sobir-bobo/3-qism.md (o'zim yozdim, user "Ssenariyni o'zing yoz" dedi).
- Ovoz B3 (Bobo, 8 qator) session bXmaIaeMl4bPV1RksN5P (178 kr) — poll qilib vo3/B.mp3 ga yuklash.
- G3 session RI7BDwtmr1oOCwfvYM2f (47 kr), S3 session V9CVZ3uHSbd2kfU2l5Rp (47 kr) → vo3/G.mp3, vo3/S.mp3.
- vo3 yuklandi (B 19.4 s, G 4.75 s, S 6.1 s). Musiqa 50 s session ZVmFs5v40GJRNWDtdIV8 (375 kr); sfx: pour FnTE8b8X1a6jQveEJMG3, vortex 3ZQ9esIzKLa9pa4vVPMB, shield ccunpF0XidEesjhYIaAi, lidpop FFCDd8N2irbIS2R7UDjP → sfx/ ga (music3.mp3, pour.mp3, vortex.mp3, shield.mp3, lidpop.mp3).
- Shot ids c01..c12 (B4 "big" subtitle faqat ep2 uchun). Fayllar: lines3.json → timeline3.js, index3.html, js/main3.js, tools/mix3.py.

## 3-qism natija
- animations/sobir_bobo_3.mp4 — 1080x1920, 48.0 s, −14.7 LUFS, 12 kadr (c01..c12).
- Dvigatel: index3.html + js/main3.js + timeline3.js; mix: tools/mix3.py; QA: tools/qa.js (kamera-obyekt ichida tekshiruvi: 0 xato).
- Render: `PAGE=index3.html RANGE=a:b ... node tools/render.js 3 <frames>` (3 parallel, ~8 daqiqa).
- Joylanmagan — Yusufxon "Ha" deyishi kerak.
