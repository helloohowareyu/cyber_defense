ASET CYBER DEFENSE
==================

1_concept_art_ludo_2D/
   Gambar konsep 2D menara dan malware buatan Ludo.ai. Dipakai sebagai
   acuan bentuk saat membuat model 3D di dalam game.

2_model_3D_glb/
   Model 3D (.glb) buatan Ludo.ai yang dipakai langsung di game:
   Bit-Crawler, Zero-Day Worm, Packet Phantom, Firewall Breaker, dan
   kepala menara Quantum Farm. Sudah dikompres (meshopt + tekstur WebP).
   Salinan yang dimuat game ada di src/models/.

3_render_model_dalam_game/
   Render semua menara dan malware seperti tampil di game (PNG
   transparan). Lima menara (Laser Prism, Plasma Cannon, Cryo Emitter,
   Railgun Sniper, Tesla Arc Relay), Trojan Juggernaut, OMEGA-0 Rootkit,
   dan arena tidak memiliki file model terpisah karena dibangun secara
   prosedural lewat kode Three.js di src/engine/proceduralMeshes.ts,
   dengan konsep art di folder 1 sebagai acuan.

4_musik/
   Musik latar buatan Gemini: calculated-ascent.mp3 (menu utama) dan
   override-pulse.mp3 (saat wave). Salinan yang dimuat game ada di
   src/audio/. Efek suara dibuat prosedural (src/game/audioSynth.ts).

5_logo_ikon/
   Ikon game Cyber Defense.
