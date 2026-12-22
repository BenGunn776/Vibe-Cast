import fs from 'fs';
import { execSync } from 'child_process';

const chosen = JSON.parse(fs.readFileSync('/tmp/b16_chosen.json', 'utf8'));
const fix = JSON.parse(fs.readFileSync('/tmp/b16_fix22.json', 'utf8'));

// Map station name -> { outFile, srcFile, bg, mode }
// mode: 'fit' (pad to 256x256 with bg), 'cover' (fill 256x256), 'crop_center' (crop square center), 'auto'
const specs = {
  "Radio Mitology": { out: "radio_mitology.png", src: chosen["Radio Mitology"].file, bg: "#ffffff", mode: "fit" },
  "Radio Moscatel 107.1 FM Axarquía - España": { out: "radio_moscatel.png", src: chosen["Radio Moscatel 107.1 FM Axarquía - España"].file, bg: "#ffffff", mode: "fit" },
  "Free FM Chill New York": { out: "free_fm_chill_ny.jpg", src: chosen["Free FM Chill New York"].file, bg: "#111827", mode: "cover" },
  "Babboleo Suono": { out: "babboleo_suono.png", src: chosen["Babboleo Suono"].file, bg: "#006db6", mode: "cover" },
  "Choice Classic Rock": { out: "choice_classic_rock.jpg", src: chosen["Choice Classic Rock"].file, bg: "#000000", mode: "cover" },
  "181.FM - Awesome 80's": { out: "181fm_awesome_80s.png", src: chosen["181.FM - Awesome 80's"].file, bg: "#191233", mode: "pad20" },
  "Radio Seefunk": { out: "radio_seefunk.png", src: chosen["Radio Seefunk"].file, bg: "#121324", mode: "pad16" },
  "Skate.fm": { out: "skate_fm.jpg", src: chosen["Skate.fm"].file, bg: "#070a18", mode: "fit" },
  "0nlineradio LATIN": { out: "0nlineradio_latin.jpg", src: chosen["0nlineradio LATIN"].file, bg: "#ffffff", mode: "cover" },
  "Haze Pub Radio": { out: "haze_pub_radio.png", src: fix["Haze Pub Radio"][1].file, bg: "#181715", mode: "pad12" },
  "Générations 90": { out: "generations_90.jpg", src: fix["Générations 90"][4].file, bg: "#000000", mode: "cover" },
  "Blazin' 101": { out: "blazin_101.png", src: chosen["Blazin' 101"].file, bg: "#000000", mode: "cover" },
  "__TOP40__ by rautemusik (rm.fm)": { out: "rautemusik_top40.jpg", src: "/tmp/b16_fix/top40_rn.jpg", bg: "#0f172a", mode: "cover" },
  "Technolovers TRAP": { out: "technolovers_trap.jpg", src: chosen["Technolovers TRAP"].file, bg: "#000000", mode: "cover" },
  "0nlineradio URBAN": { out: "0nlineradio_urban.jpg", src: chosen["0nlineradio URBAN"].file, bg: "#ffffff", mode: "cover" },
  "Chérie FM Rap 2000": { out: "cherie_fm_rap_2000.jpg", src: chosen["Chérie FM Rap 2000"].file, bg: "#000000", mode: "cover" },
  "Radio is a Foreign Country": { out: "radio_foreign_country.jpg", src: chosen["Radio is a Foreign Country"].file, bg: "#02e1d5", mode: "cover" },
  "0nlineradio GREATEST HITS": { out: "0nlineradio_greatest_hits.jpg", src: chosen["0nlineradio GREATEST HITS"].file, bg: "#ffffff", mode: "cover" },
  ".977 Jamz": { out: "977_jamz.png", src: "assets/stations/977_smooth_jazz.png", bg: "#ffffff", mode: "fit" },
  "Smooth Sailing Radio": { out: "smooth_sailing_radio.png", src: chosen["Smooth Sailing Radio"].file, bg: "#ffffff", mode: "fit" },
  "Sankofa Radio Toronto": { out: "sankofa_radio_toronto.png", src: chosen["Sankofa Radio Toronto"].file, bg: "#ffffff", mode: "pad12" },
  "Live504Radio": { out: "live504radio.jpg", src: chosen["Live504Radio"].file, bg: "#000000", mode: "cover" },
  "181.fm The Beat": { out: "181fm_the_beat.png", src: chosen["181.fm The Beat"].file, bg: "#0b1224", mode: "pad20" },
  "Ta Radio": { out: "ta_radio.png", src: chosen["Ta Radio"].file, bg: "#ffffff", mode: "fit" },
  "Southside Stereo": { out: "southside_stereo.jpg", src: chosen["Southside Stereo"].file, bg: "#000000", mode: "cover" },
  "PowerHitz Power1": { out: "powerhitz_power1.png", src: chosen["PowerHitz Power1"].file, bg: "#ffffff", mode: "fit" },
  "MicXchange Radio": { out: "micxchange_radio.png", src: chosen["MicXchange Radio"].file, bg: "#000000", mode: "cover" },
  "soundz": { out: "soundz_ch.png", src: chosen["soundz"].file, bg: "#000000", mode: "cover" },
  "melyh radio": { out: "melyh_radio.jpg", src: "src/assets/images/melyh_radio_1796214965438.jpg", bg: "#0b0914", mode: "crop80" },
  "0nlineradio DEUTSCHRAP": { out: "0nlineradio_deutschrap.jpg", src: chosen["0nlineradio DEUTSCHRAP"].file, bg: "#ffffff", mode: "cover" },
  "0nlineradio LOVEHITS": { out: "0nlineradio_lovehits.jpg", src: chosen["0nlineradio LOVEHITS"].file, bg: "#ffffff", mode: "cover" },
  "Mai FM": { out: "mai_fm.jpg", src: chosen["Mai FM"].file, bg: "#1c1917", mode: "crop_center" },
  "The Implosion FM - The Blast": { out: "the_implosion_fm.png", src: chosen["The Implosion FM - The Blast"].file, bg: "#0b0f17", mode: "pad12" },
  "Rock Angels": { out: "rock_angels.jpg", src: chosen["Rock Angels"].file, bg: "#0b1224", mode: "cover" },
  "MetalON - The Heavy": { out: "metalon_the_heavy.png", src: chosen["MetalON - The Heavy"].file, bg: "#0a0a0c", mode: "cover" },
  "Long Tracks Radio": { out: "long_tracks_radio.png", src: chosen["Long Tracks Radio"].file, bg: "#11161f", mode: "cover" },
  "HardRadio [MP3]": { out: "hardradio_mp3.png", src: chosen["HardRadio [MP3]"].file, bg: "#000000", mode: "cover" },
  "AI Metal Radio": { out: "ai_metal_radio.png", src: chosen["AI Metal Radio"].file, bg: "#000000", mode: "cover" },
  "0nlineradio METAL": { out: "0nlineradio_metal.jpg", src: chosen["0nlineradio METAL"].file, bg: "#ffffff", mode: "cover" },
  "IAradio Metal": { out: "iaradio_metal.png", src: chosen["IAradio Metal"].file, bg: "#ffffff", mode: "fit" },
  "Heavy Haulage": { out: "heavy_haulage.jpg", src: chosen["Heavy Haulage"].file, bg: "#000000", mode: "cover" },
  "El Fin del Silencio": { out: "el_fin_del_silencio.png", src: chosen["El Fin del Silencio"].file, bg: "#ffffff", mode: "pad10" },
  "Rock Space Radio": { out: "rock_space_radio.png", src: chosen["Rock Space Radio"].file, bg: "#05070e", mode: "cover" },
  "Radio X Metal": { out: "radio_x_metal.png", src: "/tmp/b16_fix/radiox_spin.bin", bg: "#ffffff", mode: "fit" },
  "METAL BROTHERS": { out: "metal_brothers.png", src: chosen["METAL BROTHERS"].file, bg: "#ea580c", mode: "cover" },
  "MyHits Rock": { out: "myhits_rock.png", src: chosen["MyHits Rock"].file, bg: "#ffffff", mode: "fit" },
  "- 0 N - Heavy Metal on Radio": { out: "0n_heavy_metal.jpg", src: fix["- 0 N - Heavy Metal on Radio"][4].file, bg: "#ffffff", mode: "fit" },
  "radiodellaconcia-rock": { out: "radiodellaconcia_rock.png", src: chosen["radiodellaconcia-rock"].file, bg: "#ffffff", mode: "fit" },
  "SomBR": { out: "sombr_radio.png", src: fix["SomBR"][1].file, bg: "#070b14", mode: "pad12" },
  "La Grosse Radio Métal": { out: "la_grosse_radio_metal.png", src: "assets/stations/la_grosse_radio_metal.png", bg: "#000000", mode: "keep" },
  "__12PUNKS.FM__ by rautemusik (rm.fm)": { out: "rautemusik_12punks.jpg", src: "/tmp/b16_fix/12punks_rn.jpg", bg: "#000000", mode: "cover" },
  "Saravadio": { out: "saravadio.png", src: chosen["Saravadio"].file, bg: "#0f2e3a", mode: "cover" },
  "KWTS \"The One\" 91.1 FM": { out: "kwts_the_one_911.png", src: fix["KWTS \"The One\" 91.1 FM"][4].file, bg: "#ffffff", mode: "fit" },
  "Trión Ciudad de México - 103.3 HD4 - XERFR-FM - Grupo Fórmula - Ciudad de México": { out: "trion_cdmx_1033.png", src: chosen["Trión Ciudad de México - 103.3 HD4 - XERFR-FM - Grupo Fórmula - Ciudad de México"].file, bg: "#042636", mode: "cover" },
  "Spiderwebradio": { out: "spiderwebradio.png", src: chosen["Spiderwebradio"].file, bg: "#000000", mode: "cover" },
  "The Point 91 Fm": { out: "the_point_91_fm.png", src: chosen["The Point 91 Fm"].file, bg: "#14171c", mode: "pad8" },
  "Radio Dzwiek": { out: "radio_dzwiek.png", src: chosen["Radio Dzwiek"].file, bg: "#000000", mode: "cover" },
  "BEVEIK RADIJAS": { out: "beveik_radijas.jpg", src: chosen["BEVEIK RADIJAS"].file, bg: "#000000", mode: "cover" },
  "Radio Dreisam": { out: "radio_dreisam.jpg", src: chosen["Radio Dreisam"].file, bg: "#0f172a", mode: "cover" },
  "La Bestia Radio": { out: "la_bestia_radio.png", src: chosen["La Bestia Radio"].file, bg: "#0b0f17", mode: "cover" },
  "Indie Pop en Español": { out: "indie_pop_espanol.png", src: fix["Indie Pop en Español"][0].file, bg: "#ffffff", mode: "pad12" },
  "European Indie Music Network": { out: "european_indie_network.png", src: chosen["European Indie Music Network"].file, bg: "#00237a", mode: "cover" },
  "Mo's Place Radio": { out: "mos_place_radio.png", src: chosen["Mo's Place Radio"].file, bg: "#06111e", mode: "cover" },
  "Radio Moderna 407": { out: "radio_moderna_407.png", src: chosen["Radio Moderna 407"].file, bg: "#009ee2", mode: "cover" },
  "crv radio Vida urbana": { out: "crv_radio_vida_urbana.png", src: chosen["crv radio Vida urbana"].file, bg: "#ffffff", mode: "pad14" },
  "Radio Génération": { out: "radio_generation_ci.png", src: chosen["Radio Génération"].file, bg: "#ffffff", mode: "fit" },
  "Moagi Sharp FM": { out: "moagi_sharp_fm.png", src: chosen["Moagi Sharp FM"].file, bg: "#ffffff", mode: "fit" },
  "Magia Latina Radio": { out: "magia_latina_radio.png", src: chosen["Magia Latina Radio"].file, bg: "#ffffff", mode: "fit" },
  "ROOTS RADIO": { out: "roots_radio_cm.png", src: "/tmp/b16_fix/roots_cm.png", bg: "#ffffff", mode: "pad12" },
  "Radio Urbana (Caraz - Ancash Peru)": { out: "radio_urbana_caraz.png", src: chosen["Radio Urbana (Caraz - Ancash Peru)"].file, bg: "#0f172a", mode: "pad8" },
  "radio nahya": { out: "radio_nahya.png", src: fix["radio nahya"][1].file, bg: "#fef08a", mode: "pad12" },
  "BMor Medellín En Vivo 91.9": { out: "bmor_medellin_919.png", src: chosen["BMor Medellín En Vivo 91.9"].file, bg: "#ffffff", mode: "fit" },
  "Alpha Boys School Radio": { out: "alpha_boys_school_radio.png", src: chosen["Alpha Boys School Radio"].file, bg: "#f4eed8", mode: "fit" },
  "Alpha Blondy FM": { out: "alpha_blondy_fm.png", src: fix["Alpha Blondy FM"][4].file, bg: "#ffffff", mode: "fit" },
  "Colombia Crossover": { out: "colombia_crossover.png", src: chosen["Colombia Crossover"].file, bg: "#ffffff", mode: "fit" },
  "181.FM - Reggae Roots": { out: "181fm_reggae_roots.png", src: chosen["181.FM - Reggae Roots"].file, bg: "#0d2219", mode: "pad20" },
  "REV-UP SLU": { out: "rev_up_slu.jpg", src: chosen["REV-UP SLU"].file, bg: "#000000", mode: "cover" },
  "La Z 98.5 Ciudad Obregón": { out: "la_z_985_obregon.jpg", src: chosen["La Z 98.5 Ciudad Obregón"].file, bg: "#1c3c72", mode: "crop_center" },
  "La Nueva 106.9 FM": { out: "la_nueva_1069.png", src: chosen["La Nueva 106.9 FM"].file, bg: "#000000", mode: "cover" },
  "Aloha Web Rádio": { out: "aloha_web_radio.png", src: chosen["Aloha Web Rádio"].file, bg: "#ffffff", mode: "fit" },
  "La Mega (Medellín) 92.9 FM": { out: "la_mega_medellin.jpg", src: fix["La Mega (Medellín) 92.9 FM"][0].file, bg: "#a21caf", mode: "cover" },
  "Bob's Ska Radio": { out: "bobs_ska_radio.png", src: fix["Bob's Ska Radio"][4].file, bg: "#ffffff", mode: "fit" },
  "HOTT 95.3FM": { out: "hott_953_fm.png", src: "/tmp/b16_fix/hott_netp.bin", bg: "#ffffff", mode: "pad14" },
  "Stylz FM": { out: "stylz_fm.jpg", src: chosen["Stylz FM"].file, bg: "#7f1d1d", mode: "cover" },
  "Reggaeton 92.3 FM": { out: "reggaeton_923_fm.png", src: chosen["Reggaeton 92.3 FM"].file, bg: "#ffffff", mode: "fit" },
  "FIP Reggae": { out: "fip_reggae.jpg", src: chosen["FIP Reggae"].file, bg: "#0b2e35", mode: "cover" },
  "King Dub Radio": { out: "king_dub_radio.png", src: chosen["King Dub Radio"].file, bg: "#ffffff", mode: "fit" },
  "La Grosse Radio Reggae": { out: "la_grosse_radio_reggae.png", src: chosen["La Grosse Radio Reggae"].file, bg: "#111827", mode: "cover" },
};

const names = Object.keys(specs);
console.log('Total specs:', names.length);

for (const name of names) {
  const s = specs[name];
  const dest = `assets/stations/${s.out}`;
  if (s.mode === 'keep') {
    console.log('KEEP:', dest);
    continue;
  }
  const src = `${s.src}[0]`;
  let cmd = '';
  if (s.mode === 'cover') {
    cmd = `convert "${src}" -auto-orient -background "${s.bg}" -alpha remove -alpha off -resize 256x256^ -gravity center -extent 256x256 -quality 90 "${dest}"`;
  } else if (s.mode === 'fit') {
    cmd = `convert "${src}" -auto-orient -background "${s.bg}" -alpha remove -alpha off -resize 256x256 -gravity center -extent 256x256 -quality 90 "${dest}"`;
  } else if (s.mode === 'pad8') {
    cmd = `convert "${src}" -auto-orient -background "${s.bg}" -alpha remove -alpha off -resize 240x240 -gravity center -extent 256x256 -quality 90 "${dest}"`;
  } else if (s.mode === 'pad10') {
    cmd = `convert "${src}" -auto-orient -background "${s.bg}" -alpha remove -alpha off -resize 236x236 -gravity center -extent 256x256 -quality 90 "${dest}"`;
  } else if (s.mode === 'pad12') {
    cmd = `convert "${src}" -auto-orient -background "${s.bg}" -alpha remove -alpha off -resize 232x232 -gravity center -extent 256x256 -quality 90 "${dest}"`;
  } else if (s.mode === 'pad14') {
    cmd = `convert "${src}" -auto-orient -background "${s.bg}" -alpha remove -alpha off -resize 228x228 -gravity center -extent 256x256 -quality 90 "${dest}"`;
  } else if (s.mode === 'pad16') {
    cmd = `convert "${src}" -auto-orient -background "${s.bg}" -alpha remove -alpha off -resize 224x224 -gravity center -extent 256x256 -quality 90 "${dest}"`;
  } else if (s.mode === 'pad20') {
    cmd = `convert "${src}" -auto-orient -background "${s.bg}" -alpha remove -alpha off -resize 216x216 -gravity center -extent 256x256 -quality 90 "${dest}"`;
  } else if (s.mode === 'crop_center') {
    cmd = `convert "${src}" -auto-orient -background "${s.bg}" -alpha remove -alpha off -gravity center -crop 1:1 +repage -resize 256x256 -quality 90 "${dest}"`;
  } else if (s.mode === 'crop80') {
    cmd = `convert "${src}" -auto-orient -gravity center -crop 78%x78%+0+0 +repage -resize 256x256! -quality 90 "${dest}"`;
  }
  execSync(cmd);
}

// Build final visual sheets
const font = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf';
fs.mkdirSync('/tmp/b16_finaltiles', { recursive: true });
names.forEach((name, idx) => {
  const s = specs[name];
  const dest = `assets/stations/${s.out}`;
  const lbl = `${idx}: ${name.slice(0, 21)}`.replace(/[\"'\\\\\`\$]/g, '');
  const tile = `/tmp/b16_finaltiles/${String(idx).padStart(2, '0')}.png`;
  execSync(`convert "${dest}" -resize 128x128 -gravity south -background '#0f172a' -font "${font}" -pointsize 10 -splice 0x18 -fill white -annotate +0+3 '${lbl}' "${tile}"`);
});

for (let k = 0; k < 4; k++) {
  const sl = [];
  for (let i = k * 22; i < Math.min((k + 1) * 22, names.length); i++) {
    sl.push(`/tmp/b16_finaltiles/${String(i).padStart(2, '0')}.png`);
  }
  execSync(`montage ${sl.map(x => `"${x}"`).join(' ')} -tile 5x5 -geometry +3+3 -background '#020617' _out_${k}.png`);
}
console.log('Processed all', names.length, 'covers and built _out_0..3.png!');
