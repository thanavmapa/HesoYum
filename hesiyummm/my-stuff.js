// ============================================================
//  THIS IS THE ONLY FILE YOU NEED TO EDIT.
//  Change the words between the "quotes", save, refresh the page.
// ============================================================
const ME = {
  name: "thanavmapa",

  // The line under your name.
  shout: "Manav Thapa sabka papa",

  // The button under your name. It starts the camera, so visitors can grow the flower with their hands.
  handButton: "Grow it with your hands",

  // The picture made of letters: which words it is written with, and its button.
  letterText: "manav thapa sabka papa",
  letterButton: "Blow it up",

  // The colours. main = the red. deep = background. tint = background pattern. text = letters.
  colours: { main: "#c4183a", deep: "#13060a", tint: "#7a1029", text: "#f4e3d8" },

  // Your links. They run along the bottom in a small strip. The words open the first link.
  clickMe: "CLICK ME",
  links: [
    { label: "Youtube",    url: "https://www.youtube.com/@HESOyum/videos" },
    { label: "Instagram",  url: "https://www.instagram.com/manavthapa0622/" },
    { label: "Github",     url: "https://github.com/thanavmapa" },
    { label: "Spotify",    url: "https://open.spotify.com/user/31cgigjawngcchx75gn2mzoqh54i" },
  ],

  // Your music. Put mp3 files in the "music" folder and list them here,
  // or paste a full web address. They play in a new random order every visit.
  // Keep the credit lines: those songs are free to use only with the credit on the page.
  songs: [
    { title: "Hawa Hawa", artist: "Hasan Jehangir", file: "music/hawa-hawa.mp3" },

    // Songs from Spotify. The code is the part after "/track/" in the address of the song.
    { title: "Lollypop Lageli", artist: "Pawan Singh", spotify: "3rcueOOgxOiHWCfNDEYLwd" },
    { title: "Raja Ji Ke Dilwa", artist: "Pawan Singh, Shivani Singh", spotify: "2HqzqWCuokoewQ08pozR0L" },
    { title: "Aayi Nai", artist: "Pawan Singh, Simran Choudhary", spotify: "1mQUEvGR7Sbt2OCz2gFrdx" },
    { title: "Lal Ghaghra", artist: "Pawan Singh, Shilpi Raj", spotify: "1dDaKniWY8SMhCI06jzkba" },
    { title: "Dhani Ho Sab Dhan", artist: "Pawan Singh, Shivani Singh", spotify: "32Shs2iHwSaLbdp3ZcUiVA" },
    { title: "Aaho Raja", artist: "Pawan Singh", spotify: "1D5uEslA1uV5IGpkEU4qur" },
    { title: "Nathuniya", artist: "Khesari Lal Yadav, Priyanka Singh", spotify: "4RAeoEC6PcOoPrTrwo26c3" },
    { title: "Nachaniya Karan", artist: "Khesari Lal Yadav", spotify: "0duh1tfUpZl9CPJtTy4qDC" },
    { title: "Nadi Biche Naiya Dole", artist: "Shilpi Raj", spotify: "4K58o4VXpjFEWH2nstxOnx" },
    { title: "52 Gaj Ka Daman", artist: "Renuka Panwar", spotify: "60Yqyrbna0z4hrvvJpHpFH" },
    { title: "Gajban Pani Ne Chali", artist: "Vishvajeet Choudhary", spotify: "6bBnhINyh5fkvII4YK3lUh" },
    { title: "Chatak Matak", artist: "Renuka Panwar, Sapna Choudhary", spotify: "5keQQFXysbPqXGz38pN5Ci" },
    { title: "Teri Aakhya Ka Yo Kajal", artist: "Sapna Choudhary", spotify: "267rNrCKT5GemSNaiJOV0Z" },
    { title: "2 Khatole", artist: "Masoom Sharma", spotify: "4UJ48AH0P1RedAP1NXie9v" },

    // Free songs.
    { title: "Dark Corners", artist: "Purrple Cat",
      file: "https://upload.wikimedia.org/wikipedia/commons/transcoded/1/1d/Purrple_Cat_-_Dark_Corners.ogg/Purrple_Cat_-_Dark_Corners.ogg.mp3",
      credit: { text: "Purrple Cat, CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Purrple_Cat_-_Dark_Corners.ogg" } },
    { title: "Dancing Shadows", artist: "Purrple Cat",
      file: "https://upload.wikimedia.org/wikipedia/commons/transcoded/6/62/Purrple_Cat_-_Dancing_Shadows.ogg/Purrple_Cat_-_Dancing_Shadows.ogg.mp3",
      credit: { text: "Purrple Cat, CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Purrple_Cat_-_Dancing_Shadows.ogg" } },
    { title: "Flickering Light in the Dark", artist: "Purrple Cat",
      file: "https://upload.wikimedia.org/wikipedia/commons/transcoded/e/e0/Purrple_Cat_-_Flickering_Light_in_the_Dark.ogg/Purrple_Cat_-_Flickering_Light_in_the_Dark.ogg.mp3",
      credit: { text: "Purrple Cat, CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Purrple_Cat_-_Flickering_Light_in_the_Dark.ogg" } },
    { title: "Current", artist: "WhiteWhyne",
      file: "https://upload.wikimedia.org/wikipedia/commons/transcoded/f/f5/WhiteWhyne_-_current_%28Phonk_x_Synthwave_Instrumental%2C_Dark_%26_Atmospheric_Beats%29.opus/WhiteWhyne_-_current_%28Phonk_x_Synthwave_Instrumental%2C_Dark_%26_Atmospheric_Beats%29.opus.mp3",
      credit: { text: "WhiteWhyne, CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:WhiteWhyne_-_current_(Phonk_x_Synthwave_Instrumental,_Dark_%26_Atmospheric_Beats).opus" } },
    { title: "I Am a Robot", artist: "Alexi Action",
      file: "https://upload.wikimedia.org/wikipedia/commons/transcoded/1/17/Alexi_Action_-_I_Am_a_Robot_%28Dark_Synthwave%29.ogg/Alexi_Action_-_I_Am_a_Robot_%28Dark_Synthwave%29.ogg.mp3",
      credit: { text: "Alexi Action, CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Alexi_Action_-_I_Am_a_Robot_(Dark_Synthwave).ogg" } },
    { title: "Driving to the Night", artist: "Frank Schroeter",
      file: "https://upload.wikimedia.org/wikipedia/commons/transcoded/0/0d/Driving_to_the_Night_by_Frank_Schroeter.ogg/Driving_to_the_Night_by_Frank_Schroeter.ogg.mp3",
      credit: { text: "Frank Schroeter, CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Driving_to_the_Night_by_Frank_Schroeter.ogg" } },
    { title: "Retrowave", artist: "raspberrymusic",
      file: "https://upload.wikimedia.org/wikipedia/commons/transcoded/f/fc/Raspberrymusic_-_Retrowave.ogg/Raspberrymusic_-_Retrowave.ogg.mp3",
      credit: { text: "raspberrymusic, CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Raspberrymusic_-_Retrowave.ogg" } },
    { title: "Perspective", artist: "Sappheiros",
      file: "https://upload.wikimedia.org/wikipedia/commons/transcoded/0/09/Sappheiros_-_Perspective_%28Lofi_Hip_Hop%29.ogg/Sappheiros_-_Perspective_%28Lofi_Hip_Hop%29.ogg.mp3",
      credit: { text: "Sappheiros, CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Sappheiros_-_Perspective_(Lofi_Hip_Hop).ogg" } },
    { title: "The Shining", artist: "mezhdunami.",
      file: "https://upload.wikimedia.org/wikipedia/commons/transcoded/a/a4/Mezhdunami_-_The_Shining.oga/Mezhdunami_-_The_Shining.oga.mp3",
      credit: { text: "mezhdunami., CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Mezhdunami_-_The_Shining.oga" } },
  ],

  playlistName: "Songs",

  // Pictures that slide past. Put yours in the "img" folder.
  likesTitle: "Things I like",
  middleText: "i hate marquees",          // press it: the pictures fall down
  middleTextBroken: "ok put them back",
  covers: [
    "img/genius.jpg",
    "img/pilot.jpg",
    "img/cover1.jpg",
    "img/cover2.jpg",
    "img/cover4.jpg",
    "img/cover5.jpg",
    "img/cover6.jpg",
    "img/cover7.jpg",
    "img/cover8.jpg",
    "img/cover9.jpg",
    "img/cover10.jpg",
    "img/cover11.jpg",
    "img/cover12.jpg",
    "img/cover13.jpg",
    "img/cover14.jpg",
    "https://upload.wikimedia.org/wikipedia/en/thumb/2/2b/Scaring_the_Hoes.webp/316px-Scaring_the_Hoes.webp",
  ],
  posters: [
    "img/film-rocky.jpg",
    "img/film-godfather.jpg",
    "img/film-scarface.jpg",
    "img/film-predator.jpg",
    "img/film-taxi-driver.jpg",
    "img/film-300.jpg",
    "img/film-good-bad-ugly.jpg",
    "img/film-bhavesh-joshi.jpg",
    "img/poster1.jpg",
    "img/poster2.jpg",
    "img/poster3.jpg",
    "img/poster6.jpg",
    "https://static.tvtropes.org/pmwiki/pub/images/hqdefault_6916.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/0/06/Danganronpa-animation.png?20240308185045",
  ],

  // The big video.
  bigVideo: { title: "Flowers from my hands", video: "video/flowers.mp4", poster: "video/flowers.jpg" },

  // The video in the skyline.
  city: { title: "Top of the city", line: "Do not look down", button: "Watch it", video: "video/crane.mp4", poster: "video/crane.jpg" },
};
