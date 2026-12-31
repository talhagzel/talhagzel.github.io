// Hesap baglantilarinin actigi sayfa: uygulama, web sohbeti (yalniz Turkce), site.
// TikTok App Store'a giden her baglantiyi engelliyor (31.12'de iPhone'da denendi):
// orada "Tarayicida ac" adimi gosterilir, web sohbeti one gecer.
(function () {
  var ua = navigator.userAgent;
  var el = function (id) { return document.getElementById(id); };
  var button = el("open");
  var chat = el("chat");
  var store = button.href;
  var steps = function () {
    el("steps").hidden = false;
    el("arrow").hidden = false;
  };
  var chatFirst = function () {
    button.hidden = true;
    if (chat) chat.className = "b";
  };
  if (/Android/i.test(ua)) {
    chatFirst();
    el("android").hidden = false;
    return;
  }
  if (!/iPhone|iPad|iPod/i.test(ua)) return;
  if (/TikTok|musical_ly|trill|Bytedance/i.test(ua)) {
    chatFirst();
    steps();
    return;
  }
  if (/Instagram|FBAN|FBAV|FB_IAB/i.test(ua)) {
    button.href = store.replace("https://", "x-safari-https://");
    button.addEventListener("click", function () {
      setTimeout(function () { if (!document.hidden) steps(); }, 1500);
    });
    return;
  }
  button.target = "_blank";
  location.replace(store);
})();
