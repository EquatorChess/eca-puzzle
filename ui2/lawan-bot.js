/* UI v2 — halaman LAWAN BOT: perubahan DOM kecil di atas halaman lama (lawan-bot.html). Dimuat defer hanya dengan bendera ?ui=2.
   Logika permainan TIDAK disentuh: id elemen dan handler lama tetap dipakai (memindahkan elemen tidak melepas handler).
   Isi: logo desktop di header; label BANTUAN/WARNAMU; label "sisa"/"LANGKAH" (variabel CSS, dua bahasa);
   ikon SVG untuk kontrol putar ulang, tombol hasil, tombol baris riwayat; bar evaluasi tegak di kiri papan;
   kelas hasil (m/k/s) pada #hasil; pil rating di baris lawan; catatan "tidak mengubah ratingmu" di hasil. */
(function(){
"use strict";
if(!window.ECA_UI2)return;
var D=document,H=D.documentElement;
function $(i){return D.getElementById(i)}
function en(){return H.lang==='en'}
function t(id,e){return en()?e:id}
function svg(d,fill){return '<svg viewBox="0 0 24 24" aria-hidden="true" '+(fill?'fill="currentColor"':'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"')+'>'+d+'</svg>'}
/* ikon (currentColor). Kontrol putar ulang berisi (fill) atau garis. */
var IK={
 awal:svg('<path d="M6 5v14h2V5zM19 5.5v13L10 12z"/>',1),
 mundur:svg('<path d="M17 5.5v13L8 12z"/>',1),
 maju:svg('<path d="M7 5.5v13L16 12z"/>',1),
 akhir:svg('<path d="M16 5v14h2V5zM5 5.5v13L14 12z"/>',1),
 putar:svg('<path d="M7 4v14M3 14l4 4 4-4M17 20V6M13 10l4-4 4 4"/>'),
 cari:svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
 tukar:svg('<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>'),
 jam:svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
 main:svg('<path d="M8 5v14l11-7z"/>',1)
};
function ikonDi(el,ik,ganti){if(!el)return;var s=el.querySelector('svg');var tmp=D.createElement('div');tmp.innerHTML=ik;var baru=tmp.firstChild;
 if(s){if(ganti)el.replaceChild(baru,s)}else el.insertBefore(baru,el.firstChild)}

function pasangSekali(){
 /* logo resmi di header (hanya tampil di desktop lewat CSS) */
 var bar=D.querySelector('.hd .bar');
 if(bar&&!bar.querySelector('.u2-logo')){var a=D.createElement('a');a.className='u2-logo';a.href='index.html';a.setAttribute('aria-label','Equator Chess Academy');
  a.innerHTML='<img src="logo.svg" alt="">';bar.insertBefore(a,bar.firstChild)}
 /* label di lembar pilih bot */
 var mp=$('modePil'),wp=$('warnaPil');
 if(mp&&!mp.previousElementSibling.classList.contains('u2-lbl')){var l1=D.createElement('div');l1.className='u2-lbl u2-lbl-bantuan';mp.parentNode.insertBefore(l1,mp);
  var l2=D.createElement('div');l2.className='u2-lbl u2-lbl-warna';wp.parentNode.insertBefore(l2,wp)}
 /* kontrol putar ulang: ganti karakter teks dengan ikon SVG */
 var m={s0:IK.awal,s1:IK.mundur,s2:IK.maju,s3:IK.akhir,sFlip:IK.putar};
 for(var k in m){var b=$(k);if(b)b.innerHTML=m[k]}
 /* tombol hasil: Analisis partai = kaca pembesar, Main lagi = panah tukar, Riwayat saya = jam */
 ikonDi($('hasilLihat'),IK.cari,true);ikonDi($('hasilLagi'),IK.tukar,true);ikonDi($('hasilRiw'),IK.jam,true);
 var hl=$('hasilLihat');if(hl)hl.classList.add('krem');
 /* bar evaluasi tegak di kiri papan */
 var bw=$('bw'),ev=$('evb');
 if(bw&&ev&&!bw.parentNode.classList.contains('u2-papan')){var w=D.createElement('div');w.className='u2-papan';bw.parentNode.insertBefore(w,bw);w.appendChild(ev);w.appendChild(bw);
  var an=$('an'),f=$('evF');
  function sinkron(){ev.hidden=an.hidden;ev.style.setProperty('--u2-ev',f.style.width||'50%')}
  new MutationObserver(sinkron).observe(an,{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(sinkron).observe(f,{attributes:true,attributeFilter:['style']});sinkron()}
 /* catatan di bawah tombol hasil */
 var h=$('hasil');if(h&&!h.querySelector('.u2-catatan-hasil')){var p=D.createElement('p');p.className='u2-catatan-hasil';h.appendChild(p)}
}

/* teks dua bahasa lewat variabel CSS dan elemen sisipan; dipanggil lagi saat bahasa berganti */
function teks(){
 H.style.setProperty('--u2-sisa','"'+t('sisa ','')+'"');H.style.setProperty('--u2-sisa-akhir','"'+t('',' left')+'"');
 H.style.setProperty('--u2-lbl-langkah','"'+t('LANGKAH','MOVES')+'"');
 var a=D.querySelector('.u2-lbl-bantuan'),b=D.querySelector('.u2-lbl-warna');
 if(a)a.textContent=t('Bantuan','Help');if(b)b.textContent=t('Warnamu','Your color');
 var c=D.querySelector('.u2-catatan-hasil');if(c)c.textContent=t('Partai bot tidak mengubah ratingmu.','Bot games do not change your rating.');
}
function kelasHasil(){var h=$('hasil');if(!h||typeof cur==='undefined'||!cur)return;var r=cur.hasil;h.classList.remove('m','k','s');h.classList.add(r==='menang'?'m':r==='kalah'?'k':'s')}
/* pil rating di baris lawan: "Gordon · 1100" -> "Gordon [1100]" */
function pilRating(){var n=$('lwN');if(!n)return;var tx=n.textContent,m=tx.match(/^(.*) · (\d+)$/);if(!m)return;
 n.textContent=m[1];var s=D.createElement('span');s.className='u2-rt';s.textContent=m[2];n.appendChild(s)}
/* tombol baris riwayat: teks jadi ikon main (teks tetap untuk pembaca layar) */
function riwayat(){var d=$('riwDaftar');if(!d)return;
 d.querySelectorAll('.riwb .chip:not(.tunggu)').forEach(function(c){if(c.dataset.u2)return;c.dataset.u2='1';var k=c.textContent;c.setAttribute('aria-label',k);c.textContent=k.charAt(0).toUpperCase()});
 d.querySelectorAll('.riwb .btn').forEach(function(b){if(b.dataset.u2)return;b.dataset.u2='1';
 var s=b.querySelector('span');var nama=s?s.textContent:'';b.setAttribute('aria-label',nama);b.innerHTML=IK.cari+'<span hidden></span>'})}

/* lembar pilih bot (HP): tertutup = bar kecil (bot + Mulai main); terbuka = kartu penuh dengan scrim, tombol X, ketuk luar, geser ke bawah, Esc */
function lembar(){
 var pn=$('panel'),pl=$('pilih'),sel=pn&&pn.querySelector('.sel');if(!pn||!pl||!sel||pn.dataset.u2)return;pn.dataset.u2='1';
 var sc=D.createElement('div');sc.className='u2-scrim';sc.hidden=true;pl.insertBefore(sc,pn);
 var x=D.createElement('button');x.type='button';x.className='u2-x';x.setAttribute('aria-label',t('Tutup','Close'));
 x.innerHTML=svg('<path d="M6 6l12 12M18 6L6 18"/>');sel.appendChild(x);
 function buka(b){pn.classList.toggle('u2-buka',b);sc.hidden=!b}
 x.onclick=function(e){e.stopPropagation();buka(false)};
 sc.onclick=function(){buka(false)};
 sel.addEventListener('click',function(e){if(!pn.classList.contains('u2-buka')&&!e.target.closest('.rw'))buka(true)});
 var dft=$('daftar');if(dft)dft.addEventListener('click',function(e){if(e.target.closest('.bt'))buka(true)});
 D.addEventListener('keydown',function(e){if(e.key==='Escape')buka(false)});
 var y0=null;
 pn.addEventListener('touchstart',function(e){y0=pn.classList.contains('u2-buka')&&e.target.closest('.sel')?e.touches[0].clientY:null},{passive:true});
 pn.addEventListener('touchmove',function(e){if(y0!==null&&e.touches[0].clientY-y0>48){y0=null;buka(false)}},{passive:true});
 /* layar lain (main/hasil) menyembunyikan #pilih; pastikan tertutup saat kembali */
 new MutationObserver(function(){if(pl.hidden)buka(false)}).observe(pl,{attributes:true,attributeFilter:['hidden']});
}

function mulai(){
 pasangSekali();teks();lembar();
 new MutationObserver(function(){teks();kelasHasil()}).observe(H,{attributes:true,attributeFilter:['lang']});
 var h=$('hasil');if(h)new MutationObserver(kelasHasil).observe(h,{attributes:true,attributeFilter:['hidden']});
 var ht=$('hasilT');if(ht)new MutationObserver(kelasHasil).observe(ht,{childList:true,characterData:true,subtree:true});
 var lw=$('lwN');if(lw)new MutationObserver(function(){if(!lw.querySelector('.u2-rt'))pilRating()}).observe(lw,{childList:true});pilRating();
 var rd=$('riwDaftar');if(rd)new MutationObserver(riwayat).observe(rd,{childList:true});
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',mulai);else mulai();
})();
